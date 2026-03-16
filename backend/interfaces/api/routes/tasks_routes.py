"""
Task API Router

This module handles task management for users, including:
- Creating, updating, deleting, and listing tasks
- Triggering agent execution for a task
- Handling task cancellation and postponement
- Providing access to per-task chat threads

Tasks are stored in Firestore under the "tasks" collection, each tied to a user (ownerId).

@macitch (https://www.github.com/macitch) © 2025 All rights reserved.
Author: @macitch (https://www.github.com/macitch)
"""

from fastapi import APIRouter, HTTPException, Depends, status, BackgroundTasks, Body
from firebase_admin import firestore
from core.firebase.firebase_service import db
from core.auth.token_utils import get_current_user
from interfaces.api.schemas.task_schema import TaskCreate, TaskUpdate, TaskResponse
from interfaces.api.schemas.chat_schema import ChatMessageResponse
from interfaces.api.service.task_service import execute_task
from typing import List
from datetime import datetime

router = APIRouter(tags=["tasks"])

# -----------------------------
# GET: /tasks — List tasks owned by user
# -----------------------------
@router.get("/", response_model=List[TaskResponse])
async def list_tasks(user=Depends(get_current_user)):
    tasks_ref = db.collection("tasks").where("ownerId", "==", user["uid"])
    docs = tasks_ref.stream()
    return [TaskResponse(id=doc.id, **doc.to_dict()) for doc in docs]

# -----------------------------
# GET: /tasks/{task_id} — Get a single task
# -----------------------------
@router.get("/{task_id}", response_model=TaskResponse)
async def get_task_by_id(task_id: str, user=Depends(get_current_user)):
    doc = db.collection("tasks").document(task_id).get()
    if not doc.exists:
        raise HTTPException(status_code=404, detail="Task not found")

    task = doc.to_dict()
    if task.get("ownerId") != user["uid"]:
        raise HTTPException(status_code=403, detail="Not authorized")

    return TaskResponse(id=doc.id, **task)

# -----------------------------
# GET: /tasks/{task_id}/chat — Get task chat history
# -----------------------------
@router.get("/{task_id}/chat", response_model=List[ChatMessageResponse])
async def get_task_chat(task_id: str, user=Depends(get_current_user)):
    task_doc = db.collection("tasks").document(task_id).get()
    if not task_doc.exists or task_doc.to_dict().get("ownerId") != user["uid"]:
        raise HTTPException(status_code=404, detail="Task not found or unauthorized")

    chat_collection = db.collection("tasks").document(task_id).collection("messages")
    messages = chat_collection.order_by("createdAt").stream()

    return [
        {
            "sender": m.get("sender"),
            "message": m.get("message"),
            "createdAt": m.get("createdAt").isoformat() if m.get("createdAt") else None,
        }
        for m in messages
    ]

# -----------------------------
# POST: /tasks — Create a task
# -----------------------------
@router.post("/", response_model=TaskResponse)
async def create_task(data: TaskCreate, background_tasks: BackgroundTasks, user=Depends(get_current_user)):
    task_data = data.dict()
    task_data["ownerId"] = user["uid"]
    task_data["createdAt"] = firestore.SERVER_TIMESTAMP
    task_data["updatedAt"] = firestore.SERVER_TIMESTAMP

    # Set task status based on dueDate
    if not data.dueDate:
        task_data["status"] = "In Progress"
        run_now = True
    else:
        task_data["status"] = "Scheduled"
        run_now = False

    doc_ref = db.collection("tasks").document()
    doc_ref.set(task_data)

    if run_now:
        background_tasks.add_task(run_and_update_task, doc_ref.id)

    return TaskResponse(id=doc_ref.id, **task_data)

# -----------------------------
# PUT: /tasks/{task_id} — Update a task
# -----------------------------
@router.put("/{task_id}", response_model=TaskResponse)
async def update_task(task_id: str, data: TaskUpdate, user=Depends(get_current_user)):
    doc_ref = db.collection("tasks").document(task_id)
    doc = doc_ref.get()

    if not doc.exists:
        raise HTTPException(status_code=404, detail="Task not found")
    if doc.to_dict().get("ownerId") != user["uid"]:
        raise HTTPException(status_code=403, detail="Not authorized")

    update_data = data.dict()
    update_data["updatedAt"] = firestore.SERVER_TIMESTAMP
    doc_ref.update(update_data)

    return TaskResponse(id=task_id, **{**doc.to_dict(), **update_data})

# -----------------------------
# DELETE: /tasks/{task_id} — Delete task
# -----------------------------
@router.delete("/{task_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_task(task_id: str, user=Depends(get_current_user)):
    doc_ref = db.collection("tasks").document(task_id)
    doc = doc_ref.get()

    if not doc.exists:
        raise HTTPException(status_code=404, detail="Task not found")
    if doc.to_dict().get("ownerId") != user["uid"]:
        raise HTTPException(status_code=403, detail="Not authorized")

    doc_ref.delete()

# -----------------------------
# POST: /tasks/{task_id}/cancel — Cancel a task
# -----------------------------
@router.post("/{task_id}/cancel")
async def cancel_task(task_id: str, user=Depends(get_current_user)):
    doc_ref = db.collection("tasks").document(task_id)
    doc = doc_ref.get()
    if not doc.exists:
        raise HTTPException(status_code=404, detail="Task not found")
    task = doc.to_dict()
    if task.get("ownerId") != user["uid"]:
        raise HTTPException(status_code=403, detail="Not authorized")

    if task.get("status") not in ["Scheduled", "Processing"]:
        raise HTTPException(status_code=400, detail="Only scheduled or processing tasks can be cancelled")

    doc_ref.update({
        "status": "Cancelled",
        "updatedAt": firestore.SERVER_TIMESTAMP,
        "output": "Task was cancelled by user."
    })
    return {"message": "Task cancelled successfully"}

# -----------------------------
# POST: /tasks/{task_id}/postpone — Postpone task by updating dueDate
# -----------------------------
@router.post("/{task_id}/postpone")
async def postpone_task(
    task_id: str,
    new_due_date: str = Body(..., embed=True),
    user=Depends(get_current_user)
):
    doc_ref = db.collection("tasks").document(task_id)
    doc = doc_ref.get()
    if not doc.exists:
        raise HTTPException(status_code=404, detail="Task not found")
    task = doc.to_dict()
    if task.get("ownerId") != user["uid"]:
        raise HTTPException(status_code=403, detail="Not authorized")

    if task.get("status") != "Scheduled":
        raise HTTPException(status_code=400, detail="Only scheduled tasks can be postponed")

    doc_ref.update({
        "dueDate": new_due_date,
        "status": "Postponed",
        "updatedAt": firestore.SERVER_TIMESTAMP
    })
    return {"message": "Task postponed successfully"}

# -----------------------------
# Background Task Execution
# -----------------------------
async def run_and_update_task(task_id: str):
    task_ref = db.collection("tasks").document(task_id)
    task_doc = task_ref.get()

    if not task_doc.exists:
        return

    task_data = task_doc.to_dict()
    agent_id = task_data.get("agentId")

    if not agent_id:
        task_ref.update({"status": "Failed", "output": "No agent assigned."})
        return

    agent_doc = db.collection("agents").document(agent_id).get()
    if not agent_doc.exists:
        task_ref.update({"status": "Failed", "output": "Agent not found."})
        return

    agent_data = agent_doc.to_dict()

    try:
        output = await execute_task(agent_data, task_data, task_id)
        task_ref.update({
            "status": "Done",
            "output": output,
            "updatedAt": firestore.SERVER_TIMESTAMP
        })
    except Exception as e:
        task_ref.update({
            "status": "Failed",
            "output": str(e),
            "updatedAt": firestore.SERVER_TIMESTAMP
        })