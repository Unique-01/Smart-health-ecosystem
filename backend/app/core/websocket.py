from fastapi import WebSocket, WebSocketDisconnect
from typing import Dict, List, Optional
import json
import logging
from datetime import datetime

logger = logging.getLogger(__name__)

class ConnectionManager:
    """Manages WebSocket connections for real-time communication."""
    
    def __init__(self):
        # Store active connections by user ID
        self.active_connections: Dict[int, WebSocket] = {}
        # Store user roles for access control
        self.user_roles: Dict[int, str] = {}
        # Store user groups (patients assigned to doctors)
        self.user_groups: Dict[int, List[int]] = {}
    
    async def connect(self, websocket: WebSocket, user_id: int, user_role: str):
        """Connect a new user to the WebSocket."""
        await websocket.accept()
        self.active_connections[user_id] = websocket
        self.user_roles[user_id] = user_role
        logger.info(f"User {user_id} ({user_role}) connected to WebSocket")
        
        # Send connection confirmation
        await self.send_personal_message(
            {
                "type": "connection_status",
                "status": "connected",
                "timestamp": datetime.utcnow().isoformat()
            },
            user_id
        )
    
    def disconnect(self, user_id: int):
        """Disconnect a user from the WebSocket."""
        if user_id in self.active_connections:
            del self.active_connections[user_id]
        if user_id in self.user_roles:
            del self.user_roles[user_id]
        logger.info(f"User {user_id} disconnected from WebSocket")
    
    async def send_personal_message(self, message: dict, user_id: int):
        """Send a message to a specific user."""
        if user_id in self.active_connections:
            try:
                await self.active_connections[user_id].send_text(json.dumps(message))
            except Exception as e:
                logger.error(f"Error sending message to user {user_id}: {e}")
                self.disconnect(user_id)
    
    async def send_to_role(self, message: dict, role: str):
        """Send a message to all users with a specific role."""
        disconnected_users = []
        for user_id, user_role in self.user_roles.items():
            if user_role == role:
                try:
                    await self.active_connections[user_id].send_text(json.dumps(message))
                except Exception as e:
                    logger.error(f"Error sending message to user {user_id}: {e}")
                    disconnected_users.append(user_id)
        
        # Clean up disconnected users
        for user_id in disconnected_users:
            self.disconnect(user_id)
    
    async def send_to_group(self, message: dict, group_member_ids: List[int]):
        """Send a message to a group of users (e.g., doctor and their patients)."""
        disconnected_users = []
        for user_id in group_member_ids:
            if user_id in self.active_connections:
                try:
                    await self.active_connections[user_id].send_text(json.dumps(message))
                except Exception as e:
                    logger.error(f"Error sending message to user {user_id}: {e}")
                    disconnected_users.append(user_id)
        
        # Clean up disconnected users
        for user_id in disconnected_users:
            self.disconnect(user_id)
    
    async def broadcast(self, message: dict):
        """Broadcast a message to all connected users."""
        disconnected_users = []
        for user_id, websocket in self.active_connections.items():
            try:
                await websocket.send_text(json.dumps(message))
            except Exception as e:
                logger.error(f"Error broadcasting message to user {user_id}: {e}")
                disconnected_users.append(user_id)
        
        # Clean up disconnected users
        for user_id in disconnected_users:
            self.disconnect(user_id)
    
    def add_user_to_group(self, group_id: int, user_ids: List[int]):
        """Add users to a group for targeted messaging."""
        for user_id in user_ids:
            if user_id not in self.user_groups:
                self.user_groups[user_id] = []
            if group_id not in self.user_groups[user_id]:
                self.user_groups[user_id].append(group_id)
    
    def remove_user_from_group(self, group_id: int, user_id: int):
        """Remove a user from a group."""
        if user_id in self.user_groups and group_id in self.user_groups[user_id]:
            self.user_groups[user_id].remove(group_id)
    
    def get_connected_users(self) -> Dict[str, int]:
        """Get count of connected users by role."""
        role_counts = {}
        for role in self.user_roles.values():
            role_counts[role] = role_counts.get(role, 0) + 1
        return role_counts
    
    def is_user_connected(self, user_id: int) -> bool:
        """Check if a user is currently connected."""
        return user_id in self.active_connections

# Global WebSocket manager instance
websocket_manager = ConnectionManager()

class WebSocketMessage:
    """Helper class for creating standardized WebSocket messages."""
    
    @staticmethod
    def health_alert(user_id: int, alert_type: str, message: str, severity: str = "medium"):
        """Create a health alert message."""
        return {
            "type": "health_alert",
            "user_id": user_id,
            "alert_type": alert_type,
            "message": message,
            "severity": severity,
            "timestamp": datetime.utcnow().isoformat()
        }
    
    @staticmethod
    def medication_reminder(user_id: int, medication_name: str, dosage: str, time: str):
        """Create a medication reminder message."""
        return {
            "type": "medication_reminder",
            "user_id": user_id,
            "medication_name": medication_name,
            "dosage": dosage,
            "time": time,
            "timestamp": datetime.utcnow().isoformat()
        }
    
    @staticmethod
    def crisis_prediction(user_id: int, risk_level: str, probability: float, recommendation: str):
        """Create a crisis prediction alert."""
        return {
            "type": "crisis_prediction",
            "user_id": user_id,
            "risk_level": risk_level,
            "probability": probability,
            "recommendation": recommendation,
            "timestamp": datetime.utcnow().isoformat()
        }
    
    @staticmethod
    def appointment_update(user_id: int, appointment_id: int, status: str, details: str):
        """Create an appointment update message."""
        return {
            "type": "appointment_update",
            "user_id": user_id,
            "appointment_id": appointment_id,
            "status": status,
            "details": details,
            "timestamp": datetime.utcnow().isoformat()
        }
    
    @staticmethod
    def educational_content(user_id: int, content_id: int, title: str, content_type: str):
        """Create an educational content notification."""
        return {
            "type": "educational_content",
            "user_id": user_id,
            "content_id": content_id,
            "title": title,
            "content_type": content_type,
            "timestamp": datetime.utcnow().isoformat()
        }
