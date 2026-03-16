"""
Aioka Background - Task Scheduler 

This script acts as an entry point to execute a single task from the command line
by calling the `run_task` coroutine from the task_runner module. It expects one
argument: the task ID to execute.

Usage:
    python background/scheduler.py <task_id>

This script is typically invoked by the background scheduler when a task becomes due.

@macitch (https://www.github.com/macitch) © 2025 All rights reserved.
Author: @macitch (https://www.github.com/macitch)
"""

import asyncio
import sys
from task_runner import run_task  # Task execution logic

if __name__ == "__main__":
    # Ensure exactly one argument (task_id) is provided
    if len(sys.argv) != 2:
        print("Usage: python background/scheduler.py <task_id>")
        sys.exit(1)

    task_id = sys.argv[1]
    print(f"[*] Running task: {task_id}")

    # Run the task asynchronously
    asyncio.run(run_task(task_id))