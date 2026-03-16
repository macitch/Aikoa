from datetime import datetime, timezone, timedelta
from typing import Union
from google.cloud.firestore_v1 import DocumentSnapshot

# Get current UTC time as ISO string
def get_utc_now_iso() -> str:
    return datetime.utcnow().replace(tzinfo=timezone.utc).isoformat()

# Safely parse ISO string that may include Z
def fromisoformat_z(iso_str: str) -> datetime:
    if iso_str.endswith('Z'):
        iso_str = iso_str[:-1] + '+00:00'
    return datetime.fromisoformat(iso_str)

# Convert datetime or string to ISO 8601 format with UTC
def to_iso_format(value: Union[str, datetime]) -> str:
    if isinstance(value, datetime):
        return value.astimezone(timezone.utc).isoformat()
    return fromisoformat_z(value).astimezone(timezone.utc).isoformat()

# Extract Firestore timestamp field from document
def extract_timestamp(doc: DocumentSnapshot, field: str) -> str:
    value = doc.get(field)
    if isinstance(value, datetime):
        return to_iso_format(value)
    return to_iso_format(str(value)) if value else ""

# Return human-readable difference like "2 days ago"
def time_since(past: Union[str, datetime]) -> str:
    now = datetime.utcnow().replace(tzinfo=timezone.utc)
    if isinstance(past, str):
        past = fromisoformat_z(past)
    past = past.astimezone(timezone.utc)

    diff = now - past
    seconds = diff.total_seconds()
    minutes = seconds // 60
    hours = minutes // 60
    days = diff.days

    if seconds < 60:
        return "just now"
    elif minutes < 60:
        return f"{int(minutes)} minute(s) ago"
    elif hours < 24:
        return f"{int(hours)} hour(s) ago"
    elif days < 30:
        return f"{int(days)} day(s) ago"
    else:
        return past.strftime("%d %b %Y")

# Return string like "in 3 hours" or "overdue by 2 days"
def time_until_due(due: Union[str, datetime]) -> str:
    now = datetime.utcnow().replace(tzinfo=timezone.utc)
    if isinstance(due, str):
        due = fromisoformat_z(due)
    due = due.astimezone(timezone.utc)

    diff = due - now
    seconds = diff.total_seconds()
    minutes = abs(seconds) // 60
    hours = minutes // 60
    days = abs(diff.days)

    if seconds > 0:
        if minutes < 60:
            return f"in {int(minutes)} minute(s)"
        elif hours < 24:
            return f"in {int(hours)} hour(s)"
        else:
            return f"in {int(days)} day(s)"
    else:
        if minutes < 60:
            return f"overdue by {int(minutes)} minute(s)"
        elif hours < 24:
            return f"overdue by {int(hours)} hour(s)"
        else:
            return f"overdue by {int(days)} day(s)"