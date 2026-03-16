"""
ChatMessageResponse Schema

Represents a single message in the chat between a user and an agent.
"""

from pydantic import BaseModel
from typing import Literal

class ChatMessageResponse(BaseModel):
    sender: Literal["user", "agent"]
    message: str
    createdAt: str  # ISO 8601 format (e.g., "2025-06-23T10:00:00Z")