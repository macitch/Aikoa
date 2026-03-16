"""
Authentication API

This module handles:
- User registration
- Login and JWT token issuance
- Authenticated user info retrieval

Firestore is used as the user store.
Passwords are hashed with bcrypt via passlib.
JWT tokens follow HS256 scheme and include standard user metadata.

@macitch (https://www.github.com/macitch) © 2025 All rights reserved.
Author: @macitch (https://www.github.com/macitch)
"""

from fastapi import APIRouter, HTTPException, Depends, status
from pydantic import BaseModel, EmailStr, Field
from firebase_admin import firestore
from core.firebase.firebase_service import db
from core.auth.token_utils import (
    hash_password,
    verify_password,
    create_access_token,
    get_current_user,
)

router = APIRouter(tags=["auth"])

# -----------------------------
# Request/Response Schemas
# -----------------------------

class RegisterRequest(BaseModel):
    email: EmailStr
    password: str = Field(..., min_length=8, max_length=128)
    displayName: str

class LoginRequest(BaseModel):
    email: EmailStr
    password: str

class UserResponse(BaseModel):
    uid: str
    email: str
    displayName: str
    photoURL: str | None = None

# -----------------------------
# Authentication Routes
# -----------------------------

@router.post("/register", response_model=UserResponse)
async def register(data: RegisterRequest):
    """
    Registers a new user with email, hashed password, and avatar.
    Returns basic user profile on success.
    """
    users_ref = db.collection("users")
    existing = users_ref.where("email", "==", data.email).limit(1).get()
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")

    doc_ref = users_ref.document()
    hashed_pw = hash_password(data.password)

    user_data = {
        "uid": doc_ref.id,
        "email": data.email,
        "displayName": data.displayName,
        "photoURL": f"https://ui-avatars.com/api/?name={data.displayName}&background=random&rounded=true",
        "password": hashed_pw,
        "createdAt": firestore.SERVER_TIMESTAMP,
        "lastLogin": firestore.SERVER_TIMESTAMP,
    }

    doc_ref.set(user_data)

    return UserResponse(
        uid=doc_ref.id,
        email=data.email,
        displayName=data.displayName,
        photoURL=user_data["photoURL"]
    )


@router.post("/login")
async def login(data: LoginRequest):
    """
    Authenticates user via email/password, returns JWT token if successful.
    """
    users_ref = db.collection("users")
    snapshot = users_ref.where("email", "==", data.email).limit(1).get()

    if not snapshot:
        raise HTTPException(status_code=401, detail="Invalid email or password")

    user_doc = snapshot[0]
    user_data = user_doc.to_dict()

    if not verify_password(data.password, user_data["password"]):
        raise HTTPException(status_code=401, detail="Invalid email or password")

    # Optional name parsing
    display_name = user_data.get("displayName", "")
    name_parts = display_name.split()
    first_name = user_data.get("firstName") or name_parts[0]
    last_name = user_data.get("lastName") or " ".join(name_parts[1:]) if len(name_parts) > 1 else ""

    # JWT payload
    payload = {
        "uid": user_doc.id,
        "email": user_data.get("email"),
        "firstName": first_name,
        "lastName": last_name,
        "emailVerified": user_data.get("emailVerified", False),
        "photoURL": user_data.get("photoURL"),
        "phoneNumber": user_data.get("phoneNumber"),
        "createdAt": str(user_data.get("createdAt")) if user_data.get("createdAt") else None,
        "lastLogin": str(user_data.get("lastLogin")) if user_data.get("lastLogin") else None,
    }

    token = create_access_token(payload)

    # Update login timestamp
    user_doc.reference.update({
        "lastLogin": firestore.SERVER_TIMESTAMP
    })

    return {"access_token": token, "token_type": "bearer"}


@router.get("/me", response_model=UserResponse)
async def get_me(user=Depends(get_current_user)):
    """
    Returns the current authenticated user's info.
    """
    return user
