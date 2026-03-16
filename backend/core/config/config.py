"""
Configuration Loader

This module loads environment variables and application-level settings,
including CORS origins, Firebase credentials, JWT configuration, and
Anthropic (Claude) API model parameters.

It is used across the backend to standardize access to global config values.

@macitch (https://www.github.com/macitch) © 2025 All rights reserved.
Author: @macitch (https://www.github.com/macitch)
"""

import os
from dotenv import load_dotenv  # Loads .env file values into environment

# Load environment variables from .env file (if present)
load_dotenv()

# -------------------------------------------------------------
# CORS CONFIGURATION
# Used by FastAPI middleware to allow frontend access to backend
# -------------------------------------------------------------
FRONTEND_ORIGINS = list(filter(None, [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    os.getenv("PROD_FRONTEND_URL"),  # Production frontend URL (if set)
]))

# -------------------------------------------------------------
# FIREBASE / PROJECT SETTINGS
# Define Firebase project ID and service account credentials path
# -------------------------------------------------------------
FIREBASE_PROJECT_ID = os.getenv("FIREBASE_PROJECT_ID", "")
FIREBASE_CREDENTIAL_PATH = os.getenv("GOOGLE_APPLICATION_CREDENTIALS", "firebase.json")

# -------------------------------------------------------------
# JWT CONFIGURATION
# Used for secure authentication and access tokens
# -------------------------------------------------------------
JWT_SECRET_KEY = os.getenv("JWT_SECRET_KEY")
if JWT_SECRET_KEY is None:
    raise ValueError("❌ JWT_SECRET_KEY not found in environment!")

JWT_ALGORITHM = "HS256"
JWT_ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 24  # 24-hour expiration

# -------------------------------------------------------------
# ANTHROPIC (CLAUDE) CONFIGURATION
# Used to authenticate and configure Claude-based agent tasks
# -------------------------------------------------------------
ANTHROPIC_API_KEY = os.getenv("ANTHROPIC_API_KEY", "")
DEFAULT_CLAUDE_MODEL = os.getenv("DEFAULT_CLAUDE_MODEL", "claude-sonnet-4-20250514")

# -------------------------------------------------------------
# ENVIRONMENT FLAGS
# Used to enable debug mode and track deployment stage
# -------------------------------------------------------------
ENVIRONMENT = os.getenv("ENVIRONMENT", "development")
DEBUG = ENVIRONMENT == "development"