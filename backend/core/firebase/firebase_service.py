"""
Firebase Initialization Module

This script initializes the Firebase Admin SDK using the provided service account
credentials and exposes a Firestore client instance for use across the backend.

It ensures that Firebase is initialized only once, even when imported in multiple places.

@macitch (https://www.github.com/macitch) © 2025 All rights reserved.
Author: @macitch (https://www.github.com/macitch)
"""

import os
import firebase_admin
from firebase_admin import credentials, firestore

# Resolve the path to the Firebase service account credentials
cred_path = os.path.join(os.path.dirname(__file__), "firebase_credentials.json")

# Initialize Firebase App if not already initialized
if not firebase_admin._apps:
    cred = credentials.Certificate(cred_path)
    firebase_admin.initialize_app(cred)

# Export Firestore client instance for querying and updates
db = firestore.client()