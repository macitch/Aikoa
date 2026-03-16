"""
AgentCreateRequest Schema

Used when creating a new agent. Includes name, role, capabilities, and optional description.

@macitch (https://www.github.com/macitch) © 2025 All rights reserved.
Author: @macitch (https://www.github.com/macitch)
"""

from pydantic import BaseModel
from typing import List, Optional

class AgentCreateRequest(BaseModel):
    name: str
    role: str
    capabilities: List[str]
    description: Optional[str] = None