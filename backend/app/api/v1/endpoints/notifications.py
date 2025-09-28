from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import Dict
import json

from app.core.database import get_db
from app.core.security import get_current_user
from app.models.user import User
from app.services.notification_service import notification_service

router = APIRouter()

@router.post("/push-subscription")
async def subscribe_to_push_notifications(
    subscription_data: Dict,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Subscribe user to push notifications."""
    try:
        # Validate subscription data
        required_fields = ["endpoint", "keys"]
        if not all(field in subscription_data for field in required_fields):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid subscription data. Missing required fields."
            )
        
        # Store subscription in user record
        current_user.push_subscription = json.dumps(subscription_data)
        db.commit()
        
        return {"message": "Successfully subscribed to push notifications"}
        
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to subscribe to push notifications: {str(e)}"
        )

@router.delete("/push-subscription")
async def unsubscribe_from_push_notifications(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Unsubscribe user from push notifications."""
    try:
        current_user.push_subscription = None
        db.commit()
        
        return {"message": "Successfully unsubscribed from push notifications"}
        
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to unsubscribe from push notifications: {str(e)}"
        )

@router.get("/push-subscription")
async def get_push_subscription_status(
    current_user: User = Depends(get_current_user)
):
    """Get user's push subscription status."""
    return {
        "subscribed": current_user.push_subscription is not None,
        "subscription": json.loads(current_user.push_subscription) if current_user.push_subscription else None
    }

@router.post("/test-notification")
async def send_test_notification(
    current_user: User = Depends(get_current_user)
):
    """Send a test push notification to the current user."""
    try:
        await notification_service.send_push_notification(
            user=current_user,
            title="Test Notification",
            message="This is a test notification from Smart Health!"
        )
        
        return {"message": "Test notification sent successfully"}
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to send test notification: {str(e)}"
        ) 