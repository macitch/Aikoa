"""
Chat API for Agent-Task Interaction

This module enables real-time interaction between users and their agents
within a specific task context. It supports:
- Sending messages to an agent and receiving LLM-generated replies
- Saving chat message history
- Fetching historical conversation per task

Firestore subcollections are used to store chat messages under each task.

@macitch (https://www.github.com/macitch) © 2025 All rights reserved.
Author: @macitch (https://www.github.com/macitch)
"""

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from core.auth.token_utils import get_current_user
from firebase_admin import firestore
from core.firebase.firebase_service import db
from core.llm.claude_service import call_claude
from core.config.config import DEFAULT_CLAUDE_MODEL
from datetime import datetime
from utils.time import to_iso_format, get_utc_now_iso

router = APIRouter(tags=["chat"])

# Request schema for sending a message to an agent
class ChatRequest(BaseModel):
    taskId: str
    agentId: str
    message: str

# Request schema for saving messages (bulk)
class ChatSaveRequest(BaseModel):
    taskId: str
    messages: list[dict]  # Each message: {sender, message}

# -----------------------------
# POST /chat — Ask agent and get reply
# -----------------------------

@router.post("/chat")
async def chat_with_agent(data: ChatRequest, user=Depends(get_current_user)):
    """
    Sends a user message to the agent associated with a task.
    Stores both user input and agent reply in task message history.
    """

    # Validate task ownership
    task_ref = db.collection("tasks").document(data.taskId)
    task_doc = task_ref.get()
    if not task_doc.exists:
        raise HTTPException(status_code=404, detail="Task not found")
    
    task_data = task_doc.to_dict()
    if task_data.get("ownerId") != user["uid"]:
        raise HTTPException(status_code=403, detail="Not authorized to access this task")

    # Validate agent ownership
    agent_ref = db.collection("agents").document(data.agentId)
    agent_doc = agent_ref.get()
    if not agent_doc.exists:
        raise HTTPException(status_code=404, detail="Agent not found")

    agent = agent_doc.to_dict()
    messages_ref = task_ref.collection("messages")

    # Log user message to history
    messages_ref.add({
        "sender": "user",
        "message": data.message,
        "createdAt": firestore.SERVER_TIMESTAMP
    })

    # Construct dynamic prompt for the agent
    prompt = f"""You are {agent['name']}, a {agent['role']} with these capabilities:
{", ".join(agent.get("capabilities", []))}.

Here is your task:
Title: {task_data.get("title")}
Description: {task_data.get("description")}

User follow-up: {data.message}

Please respond based on your expertise."""

    try:
        # Call Claude directly with the constructed prompt
        model = agent.get("model", DEFAULT_CLAUDE_MODEL)
        reply = await call_claude([{"role": "user", "content": prompt}], model=model)

        # Store agent reply
        messages_ref.add({
            "sender": "agent",
            "message": reply,
            "createdAt": firestore.SERVER_TIMESTAMP
        })

        return {"reply": reply}

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Agent failed to respond: {str(e)}")


# -----------------------------
# POST /chat/save — Save arbitrary chat messages
# -----------------------------

@router.post("/chat/save")
async def save_chat_messages(data: ChatSaveRequest, user=Depends(get_current_user)):
    """
    Saves a batch of chat messages to a task (used for UI-driven messages).
    """
    task_ref = db.collection("tasks").document(data.taskId)
    task_doc = task_ref.get()

    if not task_doc.exists:
        raise HTTPException(status_code=404, detail="Task not found")

    task_data = task_doc.to_dict()
    if task_data.get("ownerId") != user["uid"]:
        raise HTTPException(status_code=403, detail="Not authorized")

    messages_ref = task_ref.collection("messages")

    # Store each message in Firestore
    for msg in data.messages:
        messages_ref.add({
            "sender": msg["sender"],
            "message": msg["message"],
            "createdAt": firestore.SERVER_TIMESTAMP  
        })

    return {"status": "saved", "count": len(data.messages)}
