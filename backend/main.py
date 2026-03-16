from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from interfaces.api.routes import router
from core.config.config import FRONTEND_ORIGINS

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=FRONTEND_ORIGINS,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE"],
    allow_headers=["Authorization", "Content-Type"],
)

app.include_router(router)
