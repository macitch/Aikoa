"""
Authentication & JWT Utility Functions

This module provides functionality for:
- Password hashing and verification using PassLib (bcrypt)
- Creating and decoding JWT access tokens
- Authenticating and retrieving the current user from Firestore

Used as part of FastAPI's OAuth2 workflow.

@macitch (https://www.github.com/macitch) © 2025 All rights reserved.
Author: @macitch (https://www.github.com/macitch)
"""

from datetime import datetime, timedelta, timezone
from typing import Optional

from jose import JWTError, jwt
from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from passlib.context import CryptContext
from firebase_admin import firestore

from core.firebase.firebase_service import db
from core.config.config import JWT_SECRET_KEY, JWT_ALGORITHM
from utils.time import get_utc_now_iso, to_iso_format

# Password hashing context using bcrypt algorithm
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

# OAuth2 password bearer token for FastAPI dependency injection
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="token")

# JWT configuration
SECRET_KEY = JWT_SECRET_KEY
ALGORITHM = JWT_ALGORITHM
ACCESS_TOKEN_EXPIRE_MINUTES = 60

def hash_password(password: str) -> str:
    """
    Hash a plaintext password using bcrypt.
    """
    return pwd_context.hash(password)

def verify_password(plain: str, hashed: str) -> bool:
    """
    Verify that a plaintext password matches a hashed password.
    """
    return pwd_context.verify(plain, hashed)

def create_access_token(
    data: dict,
    expires_delta: timedelta = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
) -> str:
    """
    Generate a JWT access token with expiration and issued-at timestamps.

    Args:
        data: Dictionary of claims (e.g., {"uid": user_id})
        expires_delta: Optional timedelta for token validity

    Returns:
        Encoded JWT as a string
    """
    to_encode = data.copy()
    now = datetime.now(timezone.utc)
    expire = now + expires_delta

    to_encode.update({
        "exp": int(expire.timestamp()),  # Unix expiry time
        "iat": int(now.timestamp()),     # Unix issued-at time
    })

    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)

async def get_current_user(token: str = Depends(oauth2_scheme)) -> dict:
    """
    Decode JWT token and return the current authenticated user's Firestore data.

    Args:
        token: Automatically injected from the request via OAuth2PasswordBearer

    Returns:
        A dict containing user details such as uid, email, role, etc.

    Raises:
        HTTPException: If the token is invalid or user not found.
    """
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )

    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        uid: Optional[str] = payload.get("uid")
        if uid is None:
            raise credentials_exception
    except JWTError:
        raise credentials_exception

    # Retrieve user from Firestore
    user_ref = db.collection("users").document(uid)
    user_doc = user_ref.get()
    if not user_doc.exists:
        raise credentials_exception

    user = user_doc.to_dict()

    return {
        "uid": uid,
        "email": user["email"],
        "displayName": user["displayName"],
        "photoURL": user.get("photoURL"),
        "role": user.get("role", "user"),
        "fetchedAt": get_utc_now_iso(),  
    }