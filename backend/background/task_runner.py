"""
Aioka Background - Task Runner

This script continuously monitors scheduled tasks in Firestore
and executes them when their scheduled due time arrives.

It runs in a loop every 5 minutes and is designed to be deployed
as a background service using tools like PM2 or systemd.

@macitch (https://www.github.com/macitch) © 2025 All rights reserved.
Author: @macitch (https://www.github.com/macitch)
"""

import sys
import os
import asyncio
import subprocess
import traceback
from datetime import datetime, timezone

# Add project root to Python path for relative imports
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

# Import Firestore database client and time helpers
from core.firebase.firebase_service import db
from utils.time import to_iso_format, time_until_due

# Interval between checks for due tasks (in seconds)
CHECK_INTERVAL_SECONDS = 300


async def check_and_run_due_tasks():
    """
    Fetches all scheduled tasks that are due and triggers their execution.
    Each task is executed as a subprocess to isolate failure scope.
    """
    now = datetime.now(timezone.utc)
    print(f"[*] Checking for due tasks at {to_iso_format(now)}")

    try:
        # Query Firestore for tasks marked "Scheduled" with a dueDate <= now
        tasks_ref = db.collection("tasks").where("status", "==", "Scheduled").where("dueDate", "<=", now)
        docs = tasks_ref.stream()
    except Exception as query_error:
        print(f"[✗] Failed to query Firestore: {query_error}")
        traceback.print_exc()
        return

    due_tasks = []

    for doc in docs:
        task_id = doc.id
        task_data = doc.to_dict()
        due_date = task_data.get("dueDate")

        print(f"[→] Due Task Found: {task_id} — Due at: {to_iso_format(due_date)} ({time_until_due(due_date)})")

        try:
            # Spawn a separate Python process for task execution
            subprocess.Popen(["python", "background/task_runner.py", task_id])
        except Exception as sub_err:
            print(f"[✗] Failed to spawn subprocess for task {task_id}: {sub_err}")
            continue

        try:
            # Mark task as "In Progress" in Firestore
            db.collection("tasks").document(task_id).update({
                "status": "In Progress",
                "updatedAt": datetime.now(timezone.utc)
            })
        except Exception as update_err:
            print(f"[✗] Failed to update task status for {task_id}: {update_err}")
            continue

        due_tasks.append(task_id)

    if not due_tasks:
        print("[✓] No tasks due at this time.")


async def scheduler_loop():
    """
    Main loop that repeatedly checks for and executes due tasks.
    Designed to run indefinitely in a background process.
    """
    while True:
        try:
            await check_and_run_due_tasks()
        except Exception as e:
            print(f"[✗] Scheduler error: {e}")
            traceback.print_exc()

        await asyncio.sleep(CHECK_INTERVAL_SECONDS)


if __name__ == "__main__":
    # Entry point for the scheduler script
    asyncio.run(scheduler_loop())