"""
Agent Description Generator

This module provides helpers to:
- Generate a natural language description for agents
- Refine freeform capabilities into structured bullet points using Claude

@macitch (https://www.github.com/macitch) © 2025 All rights reserved.
Author: @macitch (https://www.github.com/macitch)
"""

from core.llm.claude_service import call_claude

# Generates a descriptive summary for an agent
async def generate_agent_description(name: str, role: str, capabilities: list[str]) -> str:
    prompt = (
        f"Generate a concise and professional description for an AI agent named '{name}' "
        f"who works as a {role}. The agent is capable of: {', '.join(capabilities)}."
    )
    return await call_claude([{"role": "user", "content": prompt}])


# Enhances or reformats raw user-entered capabilities into clean bullet points
async def enhance_capabilities(raw_capabilities: list[str]) -> list[str]:
    prompt = (
        "Refine the following raw AI agent capabilities into a clean, professional bullet list. "
        "Each capability should describe a distinct skill or area of expertise.\n\n"
        f"{chr(10).join(f'- {cap}' for cap in raw_capabilities)}\n\n"
        "Return only the cleaned list, as bullet points."
    )

    response = await call_claude([{"role": "user", "content": prompt}])

    # Extract cleaned capabilities from Claude’s reply
    cleaned = [
        line.strip("- ").strip()
        for line in response.splitlines()
        if line.strip().startswith("-")
    ]

    return cleaned if cleaned else raw_capabilities