from . import agent_routes, auth, chat_routes, tasks_routes
from fastapi import APIRouter

router = APIRouter()

router.include_router(auth.router, prefix="/auth", tags=["auth"])
router.include_router(agent_routes.router, prefix="/agents", tags=["agents"])
router.include_router(tasks_routes.router, prefix="/tasks", tags=["tasks"])
router.include_router(chat_routes.router,prefix="/tasks", tags=["chat"])