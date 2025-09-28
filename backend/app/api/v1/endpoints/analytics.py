from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from sqlalchemy import func, and_
from typing import Dict, List, Optional
from datetime import datetime, timedelta
import pandas as pd
import numpy as np

from app.core.database import get_db
from app.core.security import get_current_user, require_roles
from app.models.user import User
from app.models.health import HealthRecord, Medication, MedicationAdherence, Alert
from app.models.communication import Message, Appointment

router = APIRouter()

@router.get("/health-trends")
async def get_health_trends(
    days: int = Query(30, ge=1, le=365),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get health trends over time."""
    if current_user.role != "patient":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only patients can access health trends"
        )
    
    start_date = datetime.utcnow() - timedelta(days=days)
    
    # Get health records
    records = db.query(HealthRecord).filter(
        and_(
            HealthRecord.user_id == current_user.id,
            HealthRecord.recorded_at >= start_date
        )
    ).order_by(HealthRecord.recorded_at.asc()).all()
    
    if not records:
        return {"message": "No health data available for the specified period"}
    
    # Group by date and calculate daily averages
    daily_data = {}
    for record in records:
        date_key = record.recorded_at.date().isoformat()
        if date_key not in daily_data:
            daily_data[date_key] = {
                'blood_pressure_systolic': [],
                'blood_pressure_diastolic': [],
                'heart_rate': [],
                'temperature': [],
                'oxygen_saturation': [],
                'pain_level': [],
                'fatigue_level': [],
                'weight': []
            }
        
        if record.blood_pressure_systolic:
            daily_data[date_key]['blood_pressure_systolic'].append(record.blood_pressure_systolic)
        if record.blood_pressure_diastolic:
            daily_data[date_key]['blood_pressure_diastolic'].append(record.blood_pressure_diastolic)
        if record.heart_rate:
            daily_data[date_key]['heart_rate'].append(record.heart_rate)
        if record.temperature:
            daily_data[date_key]['temperature'].append(record.temperature)
        if record.oxygen_saturation:
            daily_data[date_key]['oxygen_saturation'].append(record.oxygen_saturation)
        if record.pain_level:
            daily_data[date_key]['pain_level'].append(record.pain_level)
        if record.fatigue_level:
            daily_data[date_key]['fatigue_level'].append(record.fatigue_level)
        if record.weight:
            daily_data[date_key]['weight'].append(record.weight)
    
    # Calculate averages
    trends = []
    for date, metrics in daily_data.items():
        day_trend = {'date': date}
        for metric, values in metrics.items():
            if values:
                day_trend[metric] = round(sum(values) / len(values), 2)
            else:
                day_trend[metric] = None
        trends.append(day_trend)
    
    # Sort by date
    trends.sort(key=lambda x: x['date'])
    
    return {
        'period_days': days,
        'total_records': len(records),
        'trends': trends
    }

@router.get("/medication-adherence-analytics")
async def get_medication_adherence_analytics(
    days: int = Query(30, ge=1, le=365),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get medication adherence analytics."""
    if current_user.role != "patient":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only patients can access medication analytics"
        )
    
    start_date = datetime.utcnow() - timedelta(days=days)
    
    # Get medications and adherence records
    medications = db.query(Medication).filter(
        and_(
            Medication.user_id == current_user.id,
            Medication.is_active == True
        )
    ).all()
    
    analytics = {
        'period_days': days,
        'total_medications': len(medications),
        'medications': []
    }
    
    for medication in medications:
        adherence_records = db.query(MedicationAdherence).filter(
            and_(
                MedicationAdherence.medication_id == medication.id,
                MedicationAdherence.scheduled_time >= start_date
            )
        ).all()
        
        if adherence_records:
            total_scheduled = len(adherence_records)
            total_taken = sum(1 for record in adherence_records if record.is_taken)
            adherence_rate = (total_taken / total_scheduled) * 100 if total_scheduled > 0 else 0
            
            # Calculate daily adherence
            daily_adherence = {}
            for record in adherence_records:
                date_key = record.scheduled_time.date().isoformat()
                if date_key not in daily_adherence:
                    daily_adherence[date_key] = {'scheduled': 0, 'taken': 0}
                daily_adherence[date_key]['scheduled'] += 1
                if record.is_taken:
                    daily_adherence[date_key]['taken'] += 1
            
            daily_trends = []
            for date, data in daily_adherence.items():
                rate = (data['taken'] / data['scheduled']) * 100 if data['scheduled'] > 0 else 0
                daily_trends.append({
                    'date': date,
                    'scheduled': data['scheduled'],
                    'taken': data['taken'],
                    'adherence_rate': round(rate, 2)
                })
            
            analytics['medications'].append({
                'medication_id': medication.id,
                'medication_name': medication.name,
                'total_scheduled': total_scheduled,
                'total_taken': total_taken,
                'adherence_rate': round(adherence_rate, 2),
                'missed_doses': total_scheduled - total_taken,
                'daily_trends': sorted(daily_trends, key=lambda x: x['date'])
            })
    
    # Calculate overall adherence
    if analytics['medications']:
        total_scheduled = sum(med['total_scheduled'] for med in analytics['medications'])
        total_taken = sum(med['total_taken'] for med in analytics['medications'])
        overall_adherence = (total_taken / total_scheduled) * 100 if total_scheduled > 0 else 0
        
        analytics['overall'] = {
            'total_scheduled': total_scheduled,
            'total_taken': total_taken,
            'adherence_rate': round(overall_adherence, 2),
            'missed_doses': total_scheduled - total_taken
        }
    
    return analytics

@router.get("/alert-analytics")
async def get_alert_analytics(
    days: int = Query(30, ge=1, le=365),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get alert analytics."""
    start_date = datetime.utcnow() - timedelta(days=days)
    
    # Get alerts
    alerts = db.query(Alert).filter(
        and_(
            Alert.user_id == current_user.id,
            Alert.created_at >= start_date
        )
    ).all()
    
    if not alerts:
        return {
            'period_days': days,
            'total_alerts': 0,
            'message': 'No alerts in the specified period'
        }
    
    # Analyze by type and severity
    alert_types = {}
    severity_counts = {'low': 0, 'medium': 0, 'high': 0, 'critical': 0}
    daily_alerts = {}
    
    for alert in alerts:
        # Count by type
        if alert.alert_type not in alert_types:
            alert_types[alert.alert_type] = 0
        alert_types[alert.alert_type] += 1
        
        # Count by severity
        if alert.severity in severity_counts:
            severity_counts[alert.severity] += 1
        
        # Count by date
        date_key = alert.created_at.date().isoformat()
        if date_key not in daily_alerts:
            daily_alerts[date_key] = 0
        daily_alerts[date_key] += 1
    
    # Convert daily alerts to list
    daily_trends = [
        {'date': date, 'count': count}
        for date, count in daily_alerts.items()
    ]
    daily_trends.sort(key=lambda x: x['date'])
    
    return {
        'period_days': days,
        'total_alerts': len(alerts),
        'alert_types': alert_types,
        'severity_distribution': severity_counts,
        'daily_trends': daily_trends,
        'read_rate': round(
            (sum(1 for alert in alerts if alert.is_read) / len(alerts)) * 100, 2
        ) if alerts else 0
    }

@router.get("/communication-analytics")
async def get_communication_analytics(
    days: int = Query(30, ge=1, le=365),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get communication analytics."""
    start_date = datetime.utcnow() - timedelta(days=days)
    
    # Get messages
    sent_messages = db.query(Message).filter(
        and_(
            Message.sender_id == current_user.id,
            Message.created_at >= start_date
        )
    ).all()
    
    received_messages = db.query(Message).filter(
        and_(
            Message.receiver_id == current_user.id,
            Message.created_at >= start_date
        )
    ).all()
    
    # Get appointments
    if current_user.role == "patient":
        appointments = db.query(Appointment).filter(
            and_(
                Appointment.user_id == current_user.id,
                Appointment.scheduled_date >= start_date
            )
        ).all()
    elif current_user.role == "doctor":
        appointments = db.query(Appointment).filter(
            and_(
                Appointment.doctor_id == current_user.id,
                Appointment.scheduled_date >= start_date
            )
        ).all()
    else:
        appointments = []
    
    # Analyze messages
    message_types = {}
    daily_messages = {}
    
    for msg in sent_messages + received_messages:
        # Count by type
        if msg.message_type not in message_types:
            message_types[msg.message_type] = {'sent': 0, 'received': 0}
        
        if msg.sender_id == current_user.id:
            message_types[msg.message_type]['sent'] += 1
        else:
            message_types[msg.message_type]['received'] += 1
        
        # Count by date
        date_key = msg.created_at.date().isoformat()
        if date_key not in daily_messages:
            daily_messages[date_key] = {'sent': 0, 'received': 0}
        
        if msg.sender_id == current_user.id:
            daily_messages[date_key]['sent'] += 1
        else:
            daily_messages[date_key]['received'] += 1
    
    # Convert daily messages to list
    daily_trends = [
        {
            'date': date,
            'sent': data['sent'],
            'received': data['received'],
            'total': data['sent'] + data['received']
        }
        for date, data in daily_messages.items()
    ]
    daily_trends.sort(key=lambda x: x['date'])
    
    # Analyze appointments
    appointment_statuses = {}
    daily_appointments = {}
    
    for appointment in appointments:
        # Count by status
        if appointment.status not in appointment_statuses:
            appointment_statuses[appointment.status] = 0
        appointment_statuses[appointment.status] += 1
        
        # Count by date
        date_key = appointment.scheduled_date.date().isoformat()
        if date_key not in daily_appointments:
            daily_appointments[date_key] = 0
        daily_appointments[date_key] += 1
    
    # Convert daily appointments to list
    appointment_trends = [
        {'date': date, 'count': count}
        for date, count in daily_appointments.items()
    ]
    appointment_trends.sort(key=lambda x: x['date'])
    
    return {
        'period_days': days,
        'messages': {
            'total_sent': len(sent_messages),
            'total_received': len(received_messages),
            'message_types': message_types,
            'daily_trends': daily_trends
        },
        'appointments': {
            'total': len(appointments),
            'status_distribution': appointment_statuses,
            'daily_trends': appointment_trends
        }
    }

@router.get("/health-summary")
async def get_health_summary(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get comprehensive health summary."""
    if current_user.role != "patient":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only patients can access health summary"
        )
    
    # Get recent health records (last 7 days)
    recent_records = db.query(HealthRecord).filter(
        and_(
            HealthRecord.user_id == current_user.id,
            HealthRecord.recorded_at >= datetime.utcnow() - timedelta(days=7)
        )
    ).all()
    
    # Get active medications
    active_medications = db.query(Medication).filter(
        and_(
            Medication.user_id == current_user.id,
            Medication.is_active == True
        )
    ).count()
    
    # Get recent alerts
    recent_alerts = db.query(Alert).filter(
        and_(
            Alert.user_id == current_user.id,
            Alert.created_at >= datetime.utcnow() - timedelta(days=7)
        )
    ).all()
    
    # Get upcoming appointments
    upcoming_appointments = db.query(Appointment).filter(
        and_(
            Appointment.user_id == current_user.id,
            Appointment.scheduled_date >= datetime.utcnow(),
            Appointment.status.in_(["scheduled", "confirmed"])
        )
    ).count()
    
    # Calculate health metrics
    health_metrics = {}
    if recent_records:
        # Calculate averages for key metrics
        metrics = ['blood_pressure_systolic', 'blood_pressure_diastolic', 
                  'heart_rate', 'temperature', 'oxygen_saturation', 
                  'pain_level', 'fatigue_level']
        
        for metric in metrics:
            values = [getattr(record, metric) for record in recent_records 
                     if getattr(record, metric) is not None]
            if values:
                health_metrics[metric] = {
                    'average': round(sum(values) / len(values), 2),
                    'min': min(values),
                    'max': max(values),
                    'count': len(values)
                }
    
    return {
        'health_metrics': health_metrics,
        'active_medications': active_medications,
        'recent_alerts': len(recent_alerts),
        'upcoming_appointments': upcoming_appointments,
        'health_records_last_7_days': len(recent_records),
        'last_health_record': recent_records[-1].recorded_at.isoformat() if recent_records else None
    }

@router.get("/dashboard-stats")
async def get_dashboard_stats(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get dashboard statistics for different user roles."""
    stats = {
        'user_role': current_user.role,
        'total_users': 0,
        'total_patients': 0,
        'total_doctors': 0,
        'total_health_records': 0,
        'total_appointments': 0,
        'total_alerts': 0,
        'recent_activity': {}
    }
    
    if current_user.role == "admin":
        # Admin can see all stats
        stats['total_users'] = db.query(User).filter(User.is_active == True).count()
        stats['total_patients'] = db.query(User).filter(
            and_(User.role == "patient", User.is_active == True)
        ).count()
        stats['total_doctors'] = db.query(User).filter(
            and_(User.role == "doctor", User.is_active == True)
        ).count()
        stats['total_health_records'] = db.query(HealthRecord).count()
        stats['total_appointments'] = db.query(Appointment).count()
        stats['total_alerts'] = db.query(Alert).count()
        
        # Recent activity (last 24 hours)
        yesterday = datetime.utcnow() - timedelta(days=1)
        stats['recent_activity'] = {
            'new_users': db.query(User).filter(User.created_at >= yesterday).count(),
            'new_health_records': db.query(HealthRecord).filter(HealthRecord.recorded_at >= yesterday).count(),
            'new_appointments': db.query(Appointment).filter(Appointment.created_at >= yesterday).count(),
            'new_alerts': db.query(Alert).filter(Alert.created_at >= yesterday).count()
        }
    
    elif current_user.role == "doctor":
        # Doctor can see patient-related stats
        stats['total_patients'] = db.query(User).filter(
            and_(User.role == "patient", User.is_active == True)
        ).count()
        stats['total_appointments'] = db.query(Appointment).filter(
            Appointment.doctor_id == current_user.id
        ).count()
        
        # Recent activity
        yesterday = datetime.utcnow() - timedelta(days=1)
        stats['recent_activity'] = {
            'new_appointments': db.query(Appointment).filter(
                and_(Appointment.doctor_id == current_user.id, Appointment.created_at >= yesterday)
            ).count(),
            'pending_appointments': db.query(Appointment).filter(
                and_(Appointment.doctor_id == current_user.id, Appointment.status == "scheduled")
            ).count()
        }
    
    elif current_user.role == "patient":
        # Patient can see their own stats
        stats['total_health_records'] = db.query(HealthRecord).filter(
            HealthRecord.user_id == current_user.id
        ).count()
        stats['total_appointments'] = db.query(Appointment).filter(
            Appointment.user_id == current_user.id
        ).count()
        stats['total_alerts'] = db.query(Alert).filter(
            Alert.user_id == current_user.id
        ).count()
        
        # Recent activity
        yesterday = datetime.utcnow() - timedelta(days=1)
        stats['recent_activity'] = {
            'new_health_records': db.query(HealthRecord).filter(
                and_(HealthRecord.user_id == current_user.id, HealthRecord.recorded_at >= yesterday)
            ).count(),
            'upcoming_appointments': db.query(Appointment).filter(
                and_(Appointment.user_id == current_user.id, 
                     Appointment.scheduled_date >= datetime.utcnow(),
                     Appointment.status.in_(["scheduled", "confirmed"]))
            ).count(),
            'unread_alerts': db.query(Alert).filter(
                and_(Alert.user_id == current_user.id, Alert.is_read == False)
            ).count()
        }
    
    return stats 