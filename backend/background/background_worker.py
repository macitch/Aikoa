"""
Aioka Background - Background Worker

This module runs a periodic background scheduler loop that checks for due tasks stored in Firestore,
executes them using assigned agents, and updates their status accordingly.

Features:
- Concurrency control via asyncio.Semaphore
- Timeout handling for long-running tasks
- Error handling and retry logic for transient failures
- Structured logging for monitoring and debugging

@macitch (https://www.github.com/macitch) © 2025 All rights reserved.
Author: @macitch (https://www.github.com/macitch)
"""

import sys
import os
import asyncio
import traceback
from datetime import datetime, timezone
from typing import List, Optional, Dict, Any
import logging
from firebase_admin import firestore
from core.firebase.firebase_service import db
from interfaces.api.service.task_service import execute_task
from utils.time import to_iso_format, time_until_due

# Ensure backend modules are importable from parent directory
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

# --- Configuration Constants ---
CHECK_INTERVAL_SECONDS = 60             # Time interval between task scans
MAX_CONCURRENT_TASKS = 5                # Max number of tasks to execute in parallel
TASK_TIMEOUT_SECONDS = 300              # Timeout per task (in seconds)

# --- Logging Setup ---
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)


class TaskScheduler:
    """
    Schedules and runs AI task executions from Firestore on a periodic basis.
    """

    def __init__(self):
        self.semaphore = asyncio.Semaphore(MAX_CONCURRENT_TASKS)
        self.running_tasks = set()

    async def run_task(self, task_id: str) -> bool:
        """
        Run a single task with concurrency and deduplication safeguards.
        Returns True if the task was processed successfully.
        """
        async with self.semaphore:
            if task_id in self.running_tasks:
                logger.warning(f"Task {task_id} is already running, skipping")
                return False

            self.running_tasks.add(task_id)
            try:
                return await self._execute_task(task_id)
            finally:
                self.running_tasks.discard(task_id)

    async def _execute_task(self, task_id: str) -> bool:
        """
        Wrapper to execute task with a timeout and catch any critical failure.
        """
        logger.info(f"Starting task {task_id}")

        try:
            return await asyncio.wait_for(
                self._run_task_logic(task_id),
                timeout=TASK_TIMEOUT_SECONDS
            )
        except asyncio.TimeoutError:
            logger.error(f"Task {task_id} timed out after {TASK_TIMEOUT_SECONDS} seconds")
            await self._update_task_status(task_id, "Failed", "Task execution timed out")
            return False
        except Exception as e:
            logger.error(f"Unexpected error in task {task_id}: {e}")
            traceback.print_exc()
            return False

    async def _run_task_logic(self, task_id: str) -> bool:
        """
        Fetches task and agent data, then delegates execution.
        Updates Firestore status based on outcome.
        """
        task_ref = db.collection("tasks").document(task_id)
        task_doc = await self._get_document_with_retry(task_ref)

        if not task_doc or not task_doc.exists:
            logger.error(f"Task {task_id} not found")
            return False

        task_data = task_doc.to_dict()

        if task_data.get("status") != "Scheduled":
            logger.info(f"Task {task_id} status is {task_data.get('status')} — skipping")
            return False

        # Transition to "In Progress"
        try:
            await self._update_task_status(task_id, "In Progress", None, {
                "startedAt": firestore.SERVER_TIMESTAMP
            })
        except Exception as e:
            logger.error(f"Failed to mark task {task_id} as In Progress: {e}")
            return False

        agent_id = task_data.get("agentId")
        if not agent_id:
            logger.error(f"Task {task_id} has no agent assigned")
            await self._update_task_status(task_id, "Failed", "No agent assigned")
            return False

        agent_data = await self._get_agent_data(agent_id)
        if not agent_data:
            logger.error(f"Agent {agent_id} not found for task {task_id}")
            await self._update_task_status(task_id, "Failed", "Agent not found")
            return False

        # Execute task with AI agent
        try:
            logger.info(f"Executing task {task_id} using Claude...")
            output = await execute_task(agent_data, task_data, task_id)

            await self._update_task_status(task_id, "Done", output)
            logger.info(f"Task {task_id} completed successfully")
            return True

        except Exception as e:
            logger.error(f"Task {task_id} failed: {str(e)}")
            traceback.print_exc()
            await self._update_task_status(task_id, "Failed", str(e))
            return False

    async def _get_document_with_retry(self, doc_ref, max_retries: int = 3) -> Optional[Any]:
        """
        Attempts to fetch a Firestore document with exponential backoff.
        Useful for handling transient network/database issues.
        """
        for attempt in range(max_retries):
            try:
                return doc_ref.get()
            except Exception as e:
                if attempt == max_retries - 1:
                    logger.error(f"Failed to fetch document after {max_retries} attempts: {e}")
                    return None
                logger.warning(f"Retrying document fetch (attempt {attempt + 1}): {e}")
                await asyncio.sleep(2 ** attempt)

    async def _get_agent_data(self, agent_id: str) -> Optional[Dict[str, Any]]:
        """
        Retrieves agent configuration from Firestore.
        """
        try:
            agent_ref = db.collection("agents").document(agent_id)
            agent_doc = await self._get_document_with_retry(agent_ref)
            return agent_doc.to_dict() if agent_doc and agent_doc.exists else None
        except Exception as e:
            logger.error(f"Failed to fetch agent {agent_id}: {e}")
            return None

    async def _update_task_status(self, task_id: str, status: str, output: Optional[str] = None,
                                   extra_fields: Optional[Dict[str, Any]] = None):
        """
        Updates a task's Firestore status with optional output and metadata.
        """
        try:
            task_ref = db.collection("tasks").document(task_id)
            update_data = {
                "status": status,
                "updatedAt": firestore.SERVER_TIMESTAMP
            }

            if output is not None:
                update_data["output"] = output
            if extra_fields:
                update_data.update(extra_fields)

            task_ref.update(update_data)

        except Exception as e:
            logger.error(f"Failed to update task {task_id} to {status}: {e}")
            raise

    async def check_and_run_due_tasks(self):
        """
        Scans Firestore for due tasks and dispatches them to the worker pool.
        """
        now = datetime.now(timezone.utc)
        logger.info(f"Checking for due tasks at {to_iso_format(now)}")

        try:
            tasks_ref = db.collection("tasks") \
                .where("status", "==", "Scheduled") \
                .where("dueDate", "<=", now) \
                .limit(50)

            docs = tasks_ref.stream()
            due_task_ids = []

            for doc in docs:
                due_date = doc.get("dueDate")
                readable_due = to_iso_format(due_date)
                time_left = time_until_due(due_date)
                logger.info(f"Task {doc.id} is scheduled for {readable_due} ({time_left})")
                due_task_ids.append(doc.id)

            if not due_task_ids:
                logger.info("No tasks due at this time")
                return

            logger.info(f"Found {len(due_task_ids)} due tasks. Executing...")

            tasks = [self.run_task(task_id) for task_id in due_task_ids]
            results = await asyncio.gather(*tasks, return_exceptions=True)

            successful = sum(1 for r in results if r is True)
            failed = len(results) - successful
            logger.info(f"Execution summary: {successful} successful, {failed} failed")

        except Exception as e:
            logger.error(f"Error during task lookup or execution: {e}")
            traceback.print_exc()

    async def scheduler_loop(self):
        """
        Continuously runs the task checking loop on a fixed interval.
        """
        logger.info("Starting task scheduler loop...")
        while True:
            try:
                await self.check_and_run_due_tasks()
            except Exception as e:
                logger.error(f"Critical scheduler loop error: {e}")
                traceback.print_exc()
                await asyncio.sleep(min(CHECK_INTERVAL_SECONDS * 2, 300))
                continue

            await asyncio.sleep(CHECK_INTERVAL_SECONDS)


async def main():
    """
    Entry point for the background worker process.
    """
    scheduler = TaskScheduler()

    try:
        await scheduler.scheduler_loop()
    except KeyboardInterrupt:
        logger.info("Graceful shutdown requested.")
    except Exception as e:
        logger.error(f"Scheduler crash: {e}")
        traceback.print_exc()
        raise


if __name__ == "__main__":
    asyncio.run(main())