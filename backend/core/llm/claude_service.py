"""
Claude Service (Anthropic API Wrapper)

This module provides a centralized async function to call Claude (Anthropic)
models using the official SDK. The client is initialized globally and reused.

Usage:
    response = await call_claude([...])

@macitch (https://www.github.com/macitch) © 2025 All rights reserved.
Author: @macitch (https://www.github.com/macitch)
"""

import os
from typing import List, Dict
from anthropic import AsyncAnthropic
from core.config.config import DEFAULT_CLAUDE_MODEL

# Create a global client instance (can be replaced by DI if needed)
client = AsyncAnthropic(api_key=os.getenv("ANTHROPIC_API_KEY"))

async def call_claude(
    messages: List[Dict[str, str]],
    model: str = DEFAULT_CLAUDE_MODEL,
    max_tokens: int = 1024,
) -> str:
    """
    Calls Claude with a list of message dictionaries.

    Args:
        messages (List[Dict[str, str]]): Chat messages with roles and content.
        model (str): Claude model to use.
        max_tokens (int): Max tokens to generate.

    Returns:
        str: The generated content from Claude's response.

    Raises:
        Exception: If the Claude API call fails.
    """
    try:
        response = await client.messages.create(
            model=model,
            max_tokens=max_tokens,
            messages=messages
        )
        return response.content[0].text

    except Exception as e:
        raise Exception(f"Claude SDK error: {str(e)}")