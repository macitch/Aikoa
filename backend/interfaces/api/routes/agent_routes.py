"""
Agent API Router

This module defines API endpoints to:
- Create an AI agent for a user
- List existing agents
- Delete agents
- Perform a task using a selected agent

Claude (Anthropic) is used as the backend LLM. Agents are stored in Firestore.

@macitch (https://www.github.com/macitch) © 2025 All rights reserved.
Author: @macitch (https://www.github.com/macitch)
"""

from fastapi import APIRouter, Depends, HTTPException
from firebase_admin import firestore
from typing import Any
from datetime import datetime

from interfaces.api.schemas.agent_schema import AgentCreateRequest
from interfaces.api.service.agent_service import generate_agent_description, enhance_capabilities
from core.auth.token_utils import get_current_user
from core.llm.claude_service import call_claude
from core.config.config import DEFAULT_CLAUDE_MODEL
from core.firebase.firebase_service import db
from utils.time import to_iso_format

router = APIRouter()


@router.post("/")
async def create_agent(data: AgentCreateRequest, user=Depends(get_current_user)):
    """
    Creates a new AI agent for the current user. If no description is provided,
    one will be generated using Claude based on the agent's name, role, and capabilities.
    Capabilities are enhanced using Claude to ensure clean formatting.
    """
    agent_id = f"{user['uid']}_{data.name.replace(' ', '_')}"

    # Step 1: Use Claude to format capabilities into a clean list
    capabilities = await enhance_capabilities(data.capabilities)

    # Step 2: Generate a description based on enhanced capabilities
    description = data.description or await generate_agent_description(
        name=data.name,
        role=data.role,
        capabilities=capabilities
    )

    # Step 3: Save to Firestore
    agent_data = {
        "uid": user["uid"],
        "name": data.name,
        "role": data.role,
        "description": description,
        "capabilities": capabilities,
        "created_at": firestore.SERVER_TIMESTAMP,
    }

    doc_ref = db.collection("agents").document(agent_id)
    doc_ref.set(agent_data)

    created_snapshot = doc_ref.get()
    created_data = created_snapshot.to_dict()
    created_at = created_data.get("created_at")

    return {
        "id": agent_id,
        "name": data.name,
        "role": data.role,
        "description": description,
        "capabilities": capabilities,
        "created_at": to_iso_format(created_at) if created_at else None
    }


@router.get("/")
async def list_agents(user=Depends(get_current_user)):
    """
    Returns a list of agents created by the current user.
    """
    agents_ref = db.collection("agents").where("uid", "==", user["uid"])
    docs = agents_ref.stream()

    agents = []
    for doc in docs:
        data = doc.to_dict()
        agents.append({
            "id": doc.id,
            "name": data.get("name"),
            "role": data.get("role"),
            "description": data.get("description"),
            "capabilities": data.get("capabilities"),
            "created_at": to_iso_format(data.get("created_at")) if data.get("created_at") else None
        })

    return agents


@router.delete("/{agent_id}")
async def delete_agent(agent_id: str, user=Depends(get_current_user)):
    """
    Deletes an agent by ID. Only the agent owner can delete it.
    """
    doc_ref = db.collection("agents").document(agent_id)
    doc = doc_ref.get()

    if not doc.exists:
        raise HTTPException(status_code=404, detail="Agent not found")

    data = doc.to_dict()
    if data["uid"] != user["uid"]:
        raise HTTPException(status_code=403, detail="Unauthorized")

    doc_ref.delete()
    return {"message": f"Agent '{agent_id}' deleted successfully"}


@router.post("/{agent_id}/perform/{task_id}")
async def perform_task(agent_id: str, task_id: str, user=Depends(get_current_user)) -> Any:
    """
    Executes a specific task using the selected agent via Claude.
    Updates the task document with the generated output and marks it as 'Done'.
    """
    # Fetch agent
    agent_ref = db.collection("agents").document(agent_id)
    agent_doc = agent_ref.get()
    if not agent_doc.exists:
        raise HTTPException(status_code=404, detail="Agent not found")
    agent = agent_doc.to_dict()

    # Check agent ownership
    if agent["uid"] != user["uid"]:
        raise HTTPException(status_code=403, detail="Unauthorized access to agent")

    # Fetch task
    task_ref = db.collection("tasks").document(task_id)
    task_doc = task_ref.get()
    if not task_doc.exists:
        raise HTTPException(status_code=404, detail="Task not found")
    task = task_doc.to_dict()

    # Construct prompt
    prompt = (
        f"You are an AI agent named {agent['name']} with the role of {agent['role']}.\n"
        f"Your capabilities include: {', '.join(agent.get('capabilities', []))}.\n\n"
        f"You have been assigned a task:\n"
        f"Title: {task['title']}\n"
        f"Description: {task['description']}\n\n"
        f"Please provide your solution or response below:"
    )

    messages = [{"role": "user", "content": prompt}]
    model = agent.get("model", DEFAULT_CLAUDE_MODEL)

    # Call Claude and update task
    try:
        result = await call_claude(messages, model=model)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Claude error: {str(e)}")

    task_ref.update({
        "output": result,
        "status": "Done",
        "completed_at": firestore.SERVER_TIMESTAMP,
    })

    return {"result": result}