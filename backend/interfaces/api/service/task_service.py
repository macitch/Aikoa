"""
Task Execution Logic

This module contains the core logic for executing a task using an assigned agent.
It sends the task prompt to Claude, saves the result to chat, and updates task status.

@macitch (https://www.github.com/macitch) © 2025 All rights reserved.
Author: @macitch (https://www.github.com/macitch)
"""

import traceback
from core.llm.claude_service import call_claude
from firebase_admin import firestore
from core.firebase.firebase_service import db
from core.config.config import DEFAULT_CLAUDE_MODEL

# Main task execution handler
async def execute_task(agent: dict, task: dict, task_id: str) -> str:
    """
    Executes a given task using an agent and logs the response from Claude.

    Args:
        agent (dict): Agent information from Firestore.
        task (dict): Task data.
        task_id (str): Firestore document ID of the task.

    Returns:
        str: Claude's generated output for the task.
    """

    # Format prompt for Claude based on agent capabilities and task description
    prompt = f"""You are {agent['name']}, an expert {agent['role']} with these capabilities:
{", ".join(agent.get("capabilities", []))}.

Here is your assigned task:
Title: {task.get('title')}
Description: {task.get('description')}

Respond with the output of this task."""

    messages = [{"role": "user", "content": prompt}]
    model = agent.get("model", DEFAULT_CLAUDE_MODEL)

    try:
        # Call Claude API and get the response
        response = await call_claude(messages, model=model)

        # Save Claude's response to chat collection
        chat_ref = db.collection("tasks").document(task_id).collection("messages")
        chat_ref.add({
            "sender": "agent",
            "message": response,
            "createdAt": firestore.SERVER_TIMESTAMP,
        })

        return response

    except Exception as e:

        # Log failure to chat
        db.collection("tasks").document(task_id).collection("messages").add({
            "sender": "agent",
            "message": f"❌ Agent failed to respond. Error: {str(e)}",
            "createdAt": firestore.SERVER_TIMESTAMP,
        })

        # Update task status and error output
        db.collection("tasks").document(task_id).update({
            "status": "Failed",
            "output": str(e),
            "updatedAt": firestore.SERVER_TIMESTAMP,
        })

        raise