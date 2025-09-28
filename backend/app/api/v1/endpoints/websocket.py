from fastapi import APIRouter, WebSocket, WebSocketDisconnect, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import Dict, List, Optional
import json
import logging

from app.core.database import get_db
from app.core.security import get_current_user
from app.core.websocket import websocket_manager, WebSocketMessage
from app.models.user import User
from app.models.health import HealthRecord, Alert
from app.models.communication import Message, Notification

router = APIRouter()
logger = logging.getLogger(__name__)

@router.websocket("/ws/{user_id}")
async def websocket_endpoint(
    websocket: WebSocket,
    user_id: int,
    token: str,
    db: Session = Depends(get_db)
):
    """WebSocket endpoint for real-time communication."""
    try:
        # Validate user token and get user info
        user = await get_current_user_ws(token, db)
        if not user or user.id != user_id:
            await websocket.close(code=4001, reason="Unauthorized")
            return
        
        # Connect to WebSocket manager
        await websocket_manager.connect(websocket, user.id, user.role)
        
        # Send initial connection message
        await websocket_manager.send_personal_message(
            WebSocketMessage.health_alert(
                user.id,
                "connection",
                f"Welcome {user.full_name}! You are now connected to real-time updates.",
                "info"
            ),
            user.id
        )
        
        # Handle incoming messages
        try:
            while True:
                data = await websocket.receive_text()
                message_data = json.loads(data)
                
                # Process different message types
                await process_websocket_message(message_data, user, db)
                
        except WebSocketDisconnect:
            websocket_manager.disconnect(user.id)
            logger.info(f"User {user.id} disconnected from WebSocket")
            
    except Exception as e:
        logger.error(f"WebSocket error: {e}")
        await websocket.close(code=4000, reason="Internal error")

async def get_current_user_ws(token: str, db: Session) -> Optional[User]:
    """Get the current authenticated user for WebSocket connections."""
    try:
        from app.core.security import verify_token
        token_data = verify_token(token)
        if token_data is None:
            return None
        
        user = db.query(User).filter(User.username == token_data.username).first()
        if user is None or not user.is_active:
            return None
        
        return user
    except Exception:
        return None

async def process_websocket_message(message_data: Dict, user: User, db: Session):
    """Process incoming WebSocket messages."""
    try:
        message_type = message_data.get("type")
        
        if message_type == "health_update":
            await handle_health_update(message_data, user, db)
        elif message_type == "medication_log":
            await handle_medication_log(message_data, user, db)
        elif message_type == "symptom_report":
            await handle_symptom_report(message_data, user, db)
        elif message_type == "crisis_alert":
            await handle_crisis_alert(message_data, user, db)
        elif message_type == "ping":
            # Respond to ping with pong
            await websocket_manager.send_personal_message(
                {"type": "pong", "timestamp": message_data.get("timestamp")},
                user.id
            )
        else:
            logger.warning(f"Unknown message type: {message_type}")
            
    except Exception as e:
        logger.error(f"Error processing WebSocket message: {e}")
        await websocket_manager.send_personal_message(
            {"type": "error", "message": "Failed to process message"},
            user.id
        )

async def handle_health_update(message_data: Dict, user: User, db: Session):
    """Handle health update messages from patients."""
    try:
        if user.role != "patient":
            return
        
        # Create health record
        health_record = HealthRecord(
            user_id=user.id,
            data=message_data.get("health_data", {}),
            record_type="patient_reported",
            recorded_at=message_data.get("timestamp")
        )
        db.add(health_record)
        db.commit()
        
        # Trigger AI analysis
        from app.services.health_monitoring import health_monitoring_service
        await health_monitoring_service._analyze_patient_health(user, db)
        
        # Send confirmation
        await websocket_manager.send_personal_message(
            {"type": "health_update_confirmed", "record_id": health_record.id},
            user.id
        )
        
    except Exception as e:
        logger.error(f"Error handling health update: {e}")

async def handle_medication_log(message_data: Dict, user: User, db: Session):
    """Handle medication logging messages."""
    try:
        if user.role != "patient":
            return
        
        # Log medication intake
        medication_data = message_data.get("medication_data", {})
        
        # Send confirmation
        await websocket_manager.send_personal_message(
            {"type": "medication_logged", "medication": medication_data.get("name")},
            user.id
        )
        
        # Check adherence and send reminders if needed
        # This would integrate with the medication service
        
    except Exception as e:
        logger.error(f"Error handling medication log: {e}")

async def handle_symptom_report(message_data: Dict, user: User, db: Session):
    """Handle symptom reporting messages."""
    try:
        if user.role != "patient":
            return
        
        symptoms = message_data.get("symptoms", {})
        
        # Create symptom record
        symptom_record = HealthRecord(
            user_id=user.id,
            data={"symptoms": symptoms},
            record_type="symptom_report",
            recorded_at=message_data.get("timestamp")
        )
        db.add(symptom_record)
        db.commit()
        
        # Send confirmation
        await websocket_manager.send_personal_message(
            {"type": "symptoms_recorded", "record_id": symptom_record.id},
            user.id
        )
        
        # Trigger AI analysis for crisis prediction
        from app.services.health_monitoring import health_monitoring_service
        await health_monitoring_service._analyze_patient_health(user, db)
        
    except Exception as e:
        logger.error(f"Error handling symptom report: {e}")

async def handle_crisis_alert(message_data: Dict, user: User, db: Session):
    """Handle crisis alert messages."""
    try:
        crisis_data = message_data.get("crisis_data", {})
        
        # Create crisis alert
        alert = Alert(
            user_id=user.id,
            alert_type="crisis",
            message=crisis_data.get("description", "Patient reported crisis"),
            severity=crisis_data.get("severity", "high"),
            is_active=True
        )
        db.add(alert)
        db.commit()
        
        # Notify healthcare providers
        if user.role == "patient":
            # Find assigned doctor and notify them
            # This would integrate with the doctor-patient relationship system
            await websocket_manager.send_to_role(
                WebSocketMessage.health_alert(
                    user.id,
                    "crisis_alert",
                    f"Patient {user.full_name} has reported a crisis",
                    "high"
                ),
                "doctor"
            )
        
        # Send confirmation
        await websocket_manager.send_personal_message(
            {"type": "crisis_alert_created", "alert_id": alert.id},
            user.id
        )
        
    except Exception as e:
        logger.error(f"Error handling crisis alert: {e}")

@router.get("/websocket/status")
async def get_websocket_status():
    """Get current WebSocket connection status."""
    return {
        "connected_users": websocket_manager.get_connected_users(),
        "total_connections": len(websocket_manager.active_connections)
    }

@router.post("/websocket/broadcast")
async def broadcast_message(
    message: Dict,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Broadcast a message to all connected users (admin only)."""
    if current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only admins can broadcast messages"
        )
    
    try:
        await websocket_manager.broadcast(message)
        return {"message": "Message broadcasted successfully"}
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error broadcasting message: {str(e)}"
        )

@router.post("/websocket/send-to-role")
async def send_to_role(
    role: str,
    message: Dict,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Send a message to all users with a specific role."""
    if current_user.role not in ["admin", "doctor"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Insufficient permissions"
        )
    
    try:
        await websocket_manager.send_to_role(message, role)
        return {"message": f"Message sent to {role} users successfully"}
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error sending message: {str(e)}"
        ) 