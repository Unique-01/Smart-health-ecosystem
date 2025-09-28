from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import datetime, timedelta

from app.core.database import get_db
from app.core.security import get_current_user, require_roles
from app.models.user import User
from app.models.communication import Message, Appointment, Notification
from app.services.notification_service import notification_service

router = APIRouter()

# Message endpoints
@router.post("/messages")
async def send_message(
    receiver_id: int,
    subject: str,
    content: str,
    message_type: str = "general",
    is_urgent: bool = False,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Send a message to another user."""
    # Verify receiver exists
    receiver = db.query(User).filter(User.id == receiver_id).first()
    if not receiver:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Receiver not found"
        )
    
    # Create message
    message = Message(
        sender_id=current_user.id,
        receiver_id=receiver_id,
        subject=subject,
        content=content,
        message_type=message_type,
        is_urgent=is_urgent
    )
    
    db.add(message)
    db.commit()
    db.refresh(message)
    
    # Send notification to receiver
    notification_data = {
        'type': 'in_app',
        'user': receiver,
        'title': f"New message from {current_user.full_name}",
        'message': f"Subject: {subject}"
    }
    await notification_service.notification_queue.put(notification_data)
    
    return {"message": "Message sent successfully", "message_id": message.id}

@router.get("/messages", response_model=List[dict])
async def get_messages(
    conversation_with: Optional[int] = None,
    message_type: Optional[str] = None,
    is_read: Optional[bool] = None,
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=100),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get messages for the current user."""
    # Get sent and received messages
    sent_query = db.query(Message).filter(Message.sender_id == current_user.id)
    received_query = db.query(Message).filter(Message.receiver_id == current_user.id)
    
    # Apply filters
    if conversation_with:
        sent_query = sent_query.filter(Message.receiver_id == conversation_with)
        received_query = received_query.filter(Message.sender_id == conversation_with)
    
    if message_type:
        sent_query = sent_query.filter(Message.message_type == message_type)
        received_query = received_query.filter(Message.message_type == message_type)
    
    if is_read is not None:
        sent_query = sent_query.filter(Message.is_read == is_read)
        received_query = received_query.filter(Message.is_read == is_read)
    
    # Combine and sort
    sent_messages = sent_query.all()
    received_messages = received_query.all()
    
    all_messages = []
    for msg in sent_messages:
        all_messages.append({
            'id': msg.id,
            'sender_id': msg.sender_id,
            'receiver_id': msg.receiver_id,
            'subject': msg.subject,
            'content': msg.content,
            'message_type': msg.message_type,
            'is_read': msg.is_read,
            'is_urgent': msg.is_urgent,
            'created_at': msg.created_at,
            'direction': 'sent'
        })
    
    for msg in received_messages:
        all_messages.append({
            'id': msg.id,
            'sender_id': msg.sender_id,
            'receiver_id': msg.receiver_id,
            'subject': msg.subject,
            'content': msg.content,
            'message_type': msg.message_type,
            'is_read': msg.is_read,
            'is_urgent': msg.is_urgent,
            'created_at': msg.created_at,
            'direction': 'received'
        })
    
    # Sort by creation time
    all_messages.sort(key=lambda x: x['created_at'], reverse=True)
    
    return all_messages[skip:skip + limit]

@router.put("/messages/{message_id}/read")
async def mark_message_read(
    message_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Mark a message as read."""
    message = db.query(Message).filter(
        Message.id == message_id,
        Message.receiver_id == current_user.id
    ).first()
    
    if not message:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Message not found"
        )
    
    message.is_read = True
    message.read_at = datetime.utcnow()
    db.commit()
    
    return {"message": "Message marked as read"}

@router.get("/conversations")
async def get_conversations(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get list of conversations for the current user."""
    # Get unique users the current user has messaged with
    sent_to = db.query(Message.receiver_id).filter(
        Message.sender_id == current_user.id
    ).distinct().all()
    
    received_from = db.query(Message.sender_id).filter(
        Message.receiver_id == current_user.id
    ).distinct().all()
    
    # Combine and get unique user IDs
    user_ids = set()
    for row in sent_to:
        user_ids.add(row[0])
    for row in received_from:
        user_ids.add(row[0])
    
    # Get user details and latest message for each conversation
    conversations = []
    for user_id in user_ids:
        user = db.query(User).filter(User.id == user_id).first()
        if user:
            # Get latest message in this conversation
            latest_message = db.query(Message).filter(
                ((Message.sender_id == current_user.id) & (Message.receiver_id == user_id)) |
                ((Message.sender_id == user_id) & (Message.receiver_id == current_user.id))
            ).order_by(Message.created_at.desc()).first()
            
            # Count unread messages
            unread_count = db.query(Message).filter(
                Message.sender_id == user_id,
                Message.receiver_id == current_user.id,
                Message.is_read == False
            ).count()
            
            conversations.append({
                'user_id': user_id,
                'user_name': user.full_name,
                'user_role': user.role,
                'latest_message': {
                    'subject': latest_message.subject,
                    'content': latest_message.content[:100] + "..." if len(latest_message.content) > 100 else latest_message.content,
                    'created_at': latest_message.created_at,
                    'is_read': latest_message.is_read
                } if latest_message else None,
                'unread_count': unread_count
            })
    
    # Sort by latest message time
    conversations.sort(key=lambda x: x['latest_message']['created_at'] if x['latest_message'] else datetime.min, reverse=True)
    
    return conversations

# Appointment endpoints
@router.post("/appointments")
async def create_appointment(
    doctor_id: int,
    appointment_type: str,
    scheduled_date: datetime,
    duration_minutes: int = 30,
    notes: Optional[str] = None,
    symptoms: Optional[str] = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Create a new appointment."""
    if current_user.role != "patient":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only patients can create appointments"
        )
    
    # Verify doctor exists
    doctor = db.query(User).filter(
        User.id == doctor_id,
        User.role == "doctor",
        User.is_active == True
    ).first()
    
    if not doctor:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Doctor not found"
        )
    
    # Check if appointment time is available
    existing_appointment = db.query(Appointment).filter(
        Appointment.doctor_id == doctor_id,
        Appointment.scheduled_date == scheduled_date,
        Appointment.status.in_(["scheduled", "confirmed"])
    ).first()
    
    if existing_appointment:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Appointment time not available"
        )
    
    # Create appointment
    appointment = Appointment(
        user_id=current_user.id,
        doctor_id=doctor_id,
        appointment_type=appointment_type,
        scheduled_date=scheduled_date,
        duration_minutes=duration_minutes,
        notes=notes,
        symptoms=symptoms
    )
    
    db.add(appointment)
    db.commit()
    db.refresh(appointment)
    
    # Send notification to doctor
    notification_data = {
        'type': 'in_app',
        'user': doctor,
        'title': 'New Appointment Request',
        'message': f"Patient {current_user.full_name} has requested an appointment for {scheduled_date.strftime('%B %d, %Y at %I:%M %p')}"
    }
    await notification_service.notification_queue.put(notification_data)
    
    return {"message": "Appointment created successfully", "appointment_id": appointment.id}

@router.get("/appointments", response_model=List[dict])
async def get_appointments(
    status: Optional[str] = None,
    start_date: Optional[datetime] = None,
    end_date: Optional[datetime] = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get appointments for the current user."""
    if current_user.role == "patient":
        query = db.query(Appointment).filter(Appointment.user_id == current_user.id)
    elif current_user.role == "doctor":
        query = db.query(Appointment).filter(Appointment.doctor_id == current_user.id)
    else:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to view appointments"
        )
    
    # Apply filters
    if status:
        query = query.filter(Appointment.status == status)
    if start_date:
        query = query.filter(Appointment.scheduled_date >= start_date)
    if end_date:
        query = query.filter(Appointment.scheduled_date <= end_date)
    
    appointments = query.order_by(Appointment.scheduled_date.asc()).all()
    
    # Get user details for each appointment
    result = []
    for appointment in appointments:
        if current_user.role == "patient":
            other_user = db.query(User).filter(User.id == appointment.doctor_id).first()
        else:
            other_user = db.query(User).filter(User.id == appointment.user_id).first()
        
        result.append({
            'id': appointment.id,
            'appointment_type': appointment.appointment_type,
            'scheduled_date': appointment.scheduled_date,
            'duration_minutes': appointment.duration_minutes,
            'status': appointment.status,
            'notes': appointment.notes,
            'symptoms': appointment.symptoms,
            'other_user_name': other_user.full_name if other_user else "Unknown",
            'other_user_role': other_user.role if other_user else "Unknown"
        })
    
    return result

@router.put("/appointments/{appointment_id}/status")
async def update_appointment_status(
    appointment_id: int,
    status: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Update appointment status."""
    appointment = db.query(Appointment).filter(Appointment.id == appointment_id).first()
    
    if not appointment:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Appointment not found"
        )
    
    # Check permissions
    if current_user.role == "doctor" and appointment.doctor_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to update this appointment"
        )
    
    if current_user.role == "patient" and appointment.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to update this appointment"
        )
    
    appointment.status = status
    db.commit()
    
    # Send notification to the other party
    if current_user.role == "doctor":
        patient = db.query(User).filter(User.id == appointment.user_id).first()
        notification_data = {
            'type': 'in_app',
            'user': patient,
            'title': 'Appointment Status Updated',
            'message': f"Your appointment with Dr. {current_user.full_name} has been {status}"
        }
    else:
        doctor = db.query(User).filter(User.id == appointment.doctor_id).first()
        notification_data = {
            'type': 'in_app',
            'user': doctor,
            'title': 'Appointment Status Updated',
            'message': f"Appointment with {current_user.full_name} has been {status}"
        }
    
    await notification_service.notification_queue.put(notification_data)
    
    return {"message": "Appointment status updated successfully"}

# Notification endpoints
@router.get("/notifications")
async def get_notifications(
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=100),
    is_read: Optional[bool] = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get notifications for the current user."""
    notifications = await notification_service.get_user_notifications(current_user.id, limit)
    
    # Apply read filter
    if is_read is not None:
        notifications = [n for n in notifications if n['is_read'] == is_read]
    
    return notifications[skip:skip + limit]

@router.put("/notifications/{notification_id}/read")
async def mark_notification_read(
    notification_id: int,
    current_user: User = Depends(get_current_user)
):
    """Mark a notification as read."""
    success = await notification_service.mark_notification_read(notification_id, current_user.id)
    
    if not success:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Notification not found"
        )
    
    return {"message": "Notification marked as read"}

@router.get("/notifications/unread-count")
async def get_unread_notification_count(
    current_user: User = Depends(get_current_user)
):
    """Get count of unread notifications."""
    count = await notification_service.get_unread_notification_count(current_user.id)
    return {"unread_count": count} 