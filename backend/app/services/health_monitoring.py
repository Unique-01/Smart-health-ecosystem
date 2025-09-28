import asyncio
import logging
from datetime import datetime, timedelta
from typing import Dict, List, Optional
from sqlalchemy.orm import Session
from sqlalchemy import and_

from app.core.database import get_db
from app.models.health import HealthRecord, Alert
from app.models.user import User
from app.ml.models import ml_models
from app.services.notification_service import NotificationService
from app.core.websocket import websocket_manager, WebSocketMessage
from app.models.health import EducationalContent, ContentRecommendation, PatientProfile

logger = logging.getLogger(__name__)

class HealthMonitoringService:
	"""Service for real-time health monitoring and crisis prediction."""
	
	def __init__(self):
		self.monitoring_active = False
		self.monitoring_task = None
		self.notification_service = NotificationService()
		
	@classmethod
	async def initialize(cls):
		"""Initialize the health monitoring service."""
		instance = cls()
		await instance.start_monitoring()
		return instance
	
	async def start_monitoring(self):
		"""Start the health monitoring loop."""
		if not self.monitoring_active:
			self.monitoring_active = True
			self.monitoring_task = asyncio.create_task(self._monitoring_loop())
			logger.info("Health monitoring service started")
	
	async def stop_monitoring(self):
		"""Stop the health monitoring loop."""
		if self.monitoring_active:
			self.monitoring_active = False
			if self.monitoring_task:
				self.monitoring_task.cancel()
				try:
					await self.monitoring_task
				except asyncio.CancelledError:
					pass
			logger.info("Health monitoring service stopped")
	
	@classmethod
	async def cleanup(cls):
		"""Cleanup the health monitoring service."""
		if hasattr(cls, '_instance') and cls._instance:
			await cls._instance.stop_monitoring()
	
	async def _monitoring_loop(self):
		"""Main monitoring loop that runs continuously."""
		while self.monitoring_active:
			try:
				await self._check_all_patients()
				await asyncio.sleep(300)  # Check every 5 minutes
			except Exception as e:
				logger.error(f"Error in monitoring loop: {e}")
				await asyncio.sleep(60)  # Wait 1 minute before retrying
	
	async def _check_all_patients(self):
		"""Check health status for all active patients."""
		try:
			# Get database session
			db = next(get_db())
			
			# Get all active patients
			patients = db.query(User).filter(
				and_(User.role == "patient", User.is_active == True)
			).all()
			
			for patient in patients:
				await self._analyze_patient_health(patient, db)
				
		except Exception as e:
			logger.error(f"Error checking patients: {e}")
		finally:
			db.close()
	
	async def _analyze_patient_health(self, patient: User, db: Session):
		"""Analyze health data for a specific patient."""
		try:
			# Get recent health records (last 24 hours)
			recent_records = db.query(HealthRecord).filter(
				and_(
					HealthRecord.user_id == patient.id,
					HealthRecord.recorded_at >= datetime.utcnow() - timedelta(hours=24)
				)
			).order_by(HealthRecord.recorded_at.desc()).all()
			
			if not recent_records:
				return
			
			# Get latest health record
			latest_record = recent_records[0]
			
			# Convert to dictionary for ML prediction
			health_data = {
				'blood_pressure_systolic': latest_record.blood_pressure_systolic,
				'blood_pressure_diastolic': latest_record.blood_pressure_diastolic,
				'heart_rate': latest_record.heart_rate,
				'temperature': latest_record.temperature,
				'oxygen_saturation': latest_record.oxygen_saturation,
				'pain_level': latest_record.pain_level,
				'fatigue_level': latest_record.fatigue_level,
				'jaundice_level': latest_record.jaundice_level,
				'swelling_level': latest_record.swelling_level,
				'hemoglobin_level': latest_record.hemoglobin_level
			}
			
			# Get ML predictions
			predictions = ml_models.predict_crisis_risk(health_data)
			# Persist predictions on the latest record for auditability
			try:
				latest_record.predictions = predictions
				db.commit()
			except Exception:
				pass
			
			# Analyze predictions and create alerts if necessary
			await self._process_predictions(patient, predictions, latest_record, db)
			
		except Exception as e:
			logger.error(f"Error analyzing health for patient {patient.id}: {e}")
	
	async def _process_predictions(self, patient: User, predictions: Dict, 
								 health_record: HealthRecord, db: Session):
		"""Process ML predictions and create alerts if necessary."""
		try:
			alerts_created = []
			recommendations_sent = 0
			
			# Check Random Forest predictions
			if 'random_forest' in predictions:
				rf_pred = predictions['random_forest']
				crisis_prob = rf_pred['crisis_probability']
				risk_level = rf_pred['risk_level']
				
				if crisis_prob > 0.7:  # High risk threshold
					alert = await self._create_alert(
						patient.id, "crisis_prediction", "critical",
						f"High Crisis Risk Detected ({crisis_prob:.1%})",
						f"Your health indicators suggest a high risk of sickle cell crisis. "
						f"Please contact your healthcare provider immediately.",
						db
					)
					alerts_created.append(alert)
					# Recommend priority educational content for high risk
					recommendations_sent += await self._recommend_and_notify_content(patient, db, priority=1.0)
				
				elif crisis_prob > 0.4:  # Medium risk threshold
					alert = await self._create_alert(
						patient.id, "crisis_prediction", "high",
						f"Moderate Crisis Risk Detected ({crisis_prob:.1%})",
						f"Your health indicators suggest a moderate risk of sickle cell crisis. "
						f"Please monitor your symptoms closely and consider contacting your doctor.",
						db
					)
					alerts_created.append(alert)
					# Recommend helpful content for medium risk
					recommendations_sent += await self._recommend_and_notify_content(patient, db, priority=0.7)
			
			# Check K-Means clustering
			if 'kmeans' in predictions:
				cluster = predictions['kmeans']['cluster']
				if cluster == 3:  # Assuming cluster 3 is the worst health state
					alert = await self._create_alert(
						patient.id, "health_state", "medium",
						"Health State Alert",
						"Your health indicators suggest you may be in a concerning health state. "
						"Please review your recent symptoms and consider a check-up.",
						db
					)
					alerts_created.append(alert)
			
			# Check LSTM predictions
			if 'lstm' in predictions:
				lstm_pred = predictions['lstm']
				trend = lstm_pred['trend']
				if trend == 'increasing':
					alert = await self._create_alert(
						patient.id, "trend_analysis", "medium",
						"Health Trend Alert",
						"Your health indicators show a concerning trend. "
						"Please monitor your symptoms and consider preventive measures.",
						db
					)
					alerts_created.append(alert)
			
			# Check individual vital signs
			await self._check_vital_signs(patient, health_record, db)
			
			# Send notifications for new alerts
			for alert in alerts_created:
				await self.notification_service.send_alert_notification(alert, patient)
			
		except Exception as e:
			logger.error(f"Error processing predictions for patient {patient.id}: {e}")

	async def _recommend_and_notify_content(self, patient: User, db: Session, priority: float = 0.7) -> int:
		"""Create ContentRecommendation items and notify patient via WebSocket."""
		try:
			# Personalize by patient profile when available
			profile = db.query(PatientProfile).filter(PatientProfile.user_id == patient.id).first()
			category = "crisis_management" if (profile and profile.severity_level in ["moderate", "severe"]) else "general"
			
			# Avoid recommending already completed content
			from app.models.health import UserContentProgress
			completed_ids = [cid for (cid,) in db.query(UserContentProgress.content_id).filter(
				and_(UserContentProgress.user_id == patient.id, UserContentProgress.is_completed == True)
			).all()]
			
			# Fetch candidate content
			candidates = db.query(EducationalContent).filter(
				and_(
					EducationalContent.is_active == True,
					EducationalContent.category == category
				)
			).limit(3).all()
			sent = 0
			for content in candidates:
				if content.id in completed_ids:
					continue
				# Create recommendation row
				rec = ContentRecommendation(
					user_id=patient.id,
					content_id=content.id,
					recommendation_reason="Based on elevated crisis risk",
					priority_score=priority
				)
				db.add(rec)
				db.commit()
				# Notify via WebSocket
				try:
					message = WebSocketMessage.educational_content(patient.id, content.id, content.title, content.content_type)
					await websocket_manager.send_personal_message(message, patient.id)
					sent += 1
				except Exception:
					pass
			return sent
		except Exception as e:
			logger.error(f"Error recommending content to user {patient.id}: {e}")
			return 0

	async def _check_vital_signs(self, patient: User, health_record: HealthRecord, db: Session):
		"""Check individual vital signs for abnormal values."""
		alerts = []
		
		# Blood pressure checks
		if health_record.blood_pressure_systolic and health_record.blood_pressure_systolic > 140:
			alert = await self._create_alert(
				patient.id, "vital_signs", "medium",
				"High Blood Pressure Alert",
				f"Your systolic blood pressure is elevated ({health_record.blood_pressure_systolic} mmHg). "
				"Please monitor and contact your doctor if this persists.",
				db
			)
			alerts.append(alert)
		
		if health_record.blood_pressure_diastolic and health_record.blood_pressure_diastolic > 90:
			alert = await self._create_alert(
				patient.id, "vital_signs", "medium",
				"High Blood Pressure Alert",
				f"Your diastolic blood pressure is elevated ({health_record.blood_pressure_diastolic} mmHg). "
				"Please monitor and contact your doctor if this persists.",
				db
			)
			alerts.append(alert)
		
		# Heart rate checks
		if health_record.heart_rate and (health_record.heart_rate > 100 or health_record.heart_rate < 60):
			alert = await self._create_alert(
				patient.id, "vital_signs", "medium",
				"Abnormal Heart Rate Alert",
				f"Your heart rate is outside normal range ({health_record.heart_rate} bpm). "
				"Please monitor and contact your doctor if this persists.",
				db
			)
			alerts.append(alert)
		
		# Temperature checks
		if health_record.temperature and health_record.temperature > 38.0:
			alert = await self._create_alert(
				patient.id, "vital_signs", "high",
				"Fever Alert",
				f"You have a fever ({health_record.temperature}°C). "
				"This could indicate infection. Please contact your doctor immediately.",
				db
			)
			alerts.append(alert)
		
		# Oxygen saturation checks
		if health_record.oxygen_saturation and health_record.oxygen_saturation < 95:
			alert = await self._create_alert(
				patient.id, "vital_signs", "high",
				"Low Oxygen Saturation Alert",
				f"Your oxygen saturation is low ({health_record.oxygen_saturation}%). "
				"Please seek medical attention immediately.",
				db
			)
			alerts.append(alert)
		
		# Pain level checks
		if health_record.pain_level and health_record.pain_level >= 7:
			alert = await self._create_alert(
				patient.id, "symptoms", "high",
				"Severe Pain Alert",
				f"You are experiencing severe pain (level {health_record.pain_level}/10). "
				"Please contact your healthcare provider for pain management.",
				db
			)
			alerts.append(alert)
		
		# Send notifications for vital sign alerts
		for alert in alerts:
			await self.notification_service.send_alert_notification(alert, patient)
	
	async def _create_alert(self, user_id: int, alert_type: str, severity: str, 
						  title: str, message: str, db: Session) -> Alert:
		"""Create a new alert in the database."""
		alert = Alert(
			user_id=user_id,
			alert_type=alert_type,
			severity=severity,
			title=title,
			message=message,
			is_read=False,
			is_acknowledged=False
		)
		
		db.add(alert)
		db.commit()
		db.refresh(alert)
		
		logger.info(f"Created alert for user {user_id}: {title}")
		return alert
	
	async def get_patient_health_summary(self, user_id: int, db: Session) -> Dict:
		"""Get a comprehensive health summary for a patient."""
		try:
			# Get recent health records
			recent_records = db.query(HealthRecord).filter(
				and_(
					HealthRecord.user_id == user_id,
					HealthRecord.recorded_at >= datetime.utcnow() - timedelta(days=7)
				)
			).order_by(HealthRecord.recorded_at.desc()).all()
			
			if not recent_records:
				return {"message": "No recent health data available"}
			
			latest_record = recent_records[0]
			
			# Get ML predictions
			health_data = {
				'blood_pressure_systolic': latest_record.blood_pressure_systolic,
				'blood_pressure_diastolic': latest_record.blood_pressure_diastolic,
				'heart_rate': latest_record.heart_rate,
				'temperature': latest_record.temperature,
				'oxygen_saturation': latest_record.oxygen_saturation,
				'pain_level': latest_record.pain_level,
				'fatigue_level': latest_record.fatigue_level,
				'jaundice_level': latest_record.jaundice_level,
				'swelling_level': latest_record.swelling_level,
				'hemoglobin_level': latest_record.hemoglobin_level
			}
			
			predictions = ml_models.predict_crisis_risk(health_data)
			
			# Get recent alerts
			recent_alerts = db.query(Alert).filter(
				and_(
					Alert.user_id == user_id,
					Alert.created_at >= datetime.utcnow() - timedelta(days=7)
				)
			).order_by(Alert.created_at.desc()).all()
			
			return {
				"latest_health_data": health_data,
				"ml_predictions": predictions,
				"recent_alerts": [
					{
						"id": alert.id,
						"type": alert.alert_type,
						"severity": alert.severity,
						"title": alert.title,
						"message": alert.message,
						"created_at": alert.created_at,
						"is_read": alert.is_read
					}
					for alert in recent_alerts
				],
				"health_trends": self._calculate_health_trends(recent_records)
			}
			
		except Exception as e:
			logger.error(f"Error getting health summary for user {user_id}: {e}")
			return {"error": str(e)}
	
	def _calculate_health_trends(self, records: List[HealthRecord]) -> Dict:
		"""Calculate health trends from recent records."""
		if len(records) < 2:
			return {"message": "Insufficient data for trend analysis"}
		
		trends = {}
		
		# Calculate trends for key metrics
		metrics = ['pain_level', 'fatigue_level', 'heart_rate', 'temperature']
		
		for metric in metrics:
			values = [getattr(record, metric) for record in records if getattr(record, metric) is not None]
			if len(values) >= 2:
				# Simple trend calculation
				first_half = values[:len(values)//2]
				second_half = values[len(values)//2:]
				
				avg_first = sum(first_half) / len(first_half)
				avg_second = sum(second_half) / len(second_half)
				
				if avg_second > avg_first * 1.1:
					trends[metric] = "increasing"
				elif avg_second < avg_first * 0.9:
					trends[metric] = "decreasing"
				else:
					trends[metric] = "stable"
		
		return trends

# Global instance
health_monitoring_service = HealthMonitoringService() 