"""
Task Schema Definitions

These models define the structure for task creation, updates, and API responses.

@macitch (https://www.github.com/macitch) © 2025 All rights reserved.
Author: @macitch (https://www.github.com/macitch)
"""

from pydantic import BaseModel
from typing import Optional
from datetime import datetime

class TaskBase(BaseModel):
    title: str  # Task title
    description: Optional[str] = None  # Task description (optional)
    status: str  # Current task status (e.g., "Scheduled", "In Progress", "Done")
    dueDate: Optional[datetime] = None  # Optional execution timestamp
    agentId: Optional[str] = None  # Assigned agent ID
    projectId: Optional[str] = None  # Optional project ID
    output: Optional[str] = None  # Output/result from the agent

class TaskCreate(TaskBase):
    """Used for creating a new task."""
    pass

class TaskUpdate(TaskBase):
    """Used for updating an existing task."""
    pass

class TaskResponse(TaskBase):
    """Returned as a response to task queries."""
    id: str  # Firestore document ID