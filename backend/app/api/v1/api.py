from fastapi import APIRouter
from app.api.v1.endpoints import auth, users, health, medications, communication, analytics, education, notifications, websocket
from app.api.v1.endpoints.ml import router as ml_router

api_router = APIRouter()

# Include all endpoint routers
api_router.include_router(auth.router, prefix="/auth", tags=["authentication"])
api_router.include_router(users.router, prefix="/users", tags=["users"])
api_router.include_router(health.router, prefix="/health", tags=["health"])
api_router.include_router(medications.router, prefix="/medications", tags=["medications"])
api_router.include_router(communication.router, prefix="/communication", tags=["communication"])
api_router.include_router(analytics.router, prefix="/analytics", tags=["analytics"])
api_router.include_router(education.router, prefix="/education", tags=["education"])
api_router.include_router(notifications.router, prefix="/notifications", tags=["notifications"])
api_router.include_router(websocket.router, prefix="/websocket", tags=["websocket"])
api_router.include_router(ml_router, prefix="/ml", tags=["ML"])  # Correct prefix