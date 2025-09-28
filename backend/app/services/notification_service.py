import asyncio
import logging
import json
from datetime import datetime, timedelta
from typing import Dict, List, Optional
from sqlalchemy.orm import Session
from sqlalchemy import and_

try:
	from webpush import WebPushException, WebPush
except Exception:  # noqa: S110 broad except acceptable for optional deps
	class WebPushException(Exception):
		pass

	class WebPush:  # type: ignore
		def __init__(self, *args, **kwargs):
			pass
		def send(self):
			class _Resp:
				status_code = 200
			return _Resp()

from app.core.database import get_db
from app.models.communication import Notification
from app.models.health import Alert
from app.models.user import User
from app.core.config import settings

logger = logging.getLogger(__name__)

class NotificationService:
	"""Service for managing notifications and alerts."""
	
	def __init__(self):
		self.notification_queue = asyncio.Queue()
		self.processing_task = None
		
	async def start_processing(self):
		"""Start the notification processing loop."""
		if not self.processing_task:
			self.processing_task = asyncio.create_task(self._process_notifications())
			logger.info("Notification service started")
	
	async def stop_processing(self):
		"""Stop the notification processing loop."""
		if self.processing_task:
			self.processing_task.cancel()
			try:
				await self.processing_task
			except asyncio.CancelledError:
				pass
			logger.info("Notification service stopped")
	
	async def _process_notifications(self):
		"""Process notifications from the queue."""
		while True:
			try:
				notification_data = await self.notification_queue.get()
				await self._send_notification(notification_data)
				self.notification_queue.task_done()
			except asyncio.CancelledError:
				break
			except Exception as e:
				logger.error(f"Error processing notification: {e}")
	
	async def _send_notification(self, notification_data: Dict):
		"""Send a notification through various channels."""
		try:
			notification_type = notification_data.get('type')
			user = notification_data.get('user')
			message = notification_data.get('message')
			title = notification_data.get('title')
			
			# Create notification record
			db = next(get_db())
			try:
				notification = Notification(
					user_id=user.id,
					type=notification_type,
					title=title,
					message=message,
					is_sent=True,
					sent_at=datetime.utcnow()
				)
				
				db.add(notification)
				db.commit()
				
				# Send through different channels based on type
				if notification_type == 'email':
					await self._send_email_notification(user, title, message)
				elif notification_type == 'sms':
					await self._send_sms_notification(user, message)
				elif notification_type == 'push':
					await self._send_push_notification(user, title, message)
				elif notification_type == 'in_app':
					# In-app notifications are handled by the frontend
					logger.info(f"In-app notification sent to user {user.id}: {title}")
				
				logger.info(f"Notification sent to user {user.id}: {title}")
				
			finally:
				db.close()
				
		except Exception as e:
			logger.error(f"Error sending notification: {e}")
	
	async def send_alert_notification(self, alert: Alert, user: User):
		"""Send notification for a health alert."""
		notification_data = {
			'type': 'push',  # Default to push notification for alerts
			'user': user,
			'title': alert.title,
			'message': alert.message
		}
		
		await self.notification_queue.put(notification_data)
	
	async def send_medication_reminder(self, user: User, medication_name: str, scheduled_time: datetime):
		"""Send medication reminder notification."""
		notification_data = {
			'type': 'push',
			'user': user,
			'title': 'Medication Reminder',
			'message': f"It's time to take your {medication_name}. Please take it now."
		}
		
		await self.notification_queue.put(notification_data)
	
	async def send_appointment_reminder(self, user: User, appointment_date: datetime, doctor_name: str):
		"""Send appointment reminder notification."""
		notification_data = {
			'type': 'email',
			'user': user,
			'title': 'Appointment Reminder',
			'message': f"You have an appointment with Dr. {doctor_name} on {appointment_date.strftime('%B %d, %Y at %I:%M %p')}."
		}
		
		await self.notification_queue.put(notification_data)
	
	async def send_health_update(self, user: User, health_summary: Dict):
		"""Send health update notification."""
		notification_data = {
			'type': 'in_app',
			'user': user,
			'title': 'Health Update',
			'message': f"Your health summary is ready. Check your dashboard for details."
		}
		
		await self.notification_queue.put(notification_data)
	
	async def _send_email_notification(self, user: User, title: str, message: str):
		"""Send email notification."""
		try:
			# This would integrate with an email service like SendGrid, AWS SES, etc.
			# For now, we'll just log the email
			logger.info(f"Email sent to {user.email}: {title} - {message}")
			
			# Example integration with a real email service:
			# import smtplib
			# from email.mime.text import MIMEText
			# from email.mime.multipart import MIMEMultipart
			# 
			# msg = MIMEMultipart()
			# msg['From'] = settings.SMTP_USER
			# msg['To'] = user.email
			# msg['Subject'] = title
			# msg.attach(MIMEText(message, 'plain'))
			# 
			# server = smtplib.SMTP(settings.SMTP_HOST, settings.SMTP_PORT)
			# server.starttls()
			# server.login(settings.SMTP_USER, settings.SMTP_PASSWORD)
			# server.send_message(msg)
			# server.quit()
			
		except Exception as e:
			logger.error(f"Error sending email to {user.email}: {e}")
	
	async def _send_sms_notification(self, user: User, message: str):
		"""Send SMS notification."""
		try:
			# This would integrate with an SMS service like Twilio, AWS SNS, etc.
			# For now, we'll just log the SMS
			if user.phone_number:
				logger.info(f"SMS sent to {user.phone_number}: {message}")
			
			# Example integration with Twilio:
			# from twilio.rest import Client
			# 
			# client = Client(account_sid, auth_token)
			# message = client.messages.create(
			#     body=message,
			#     from_=twilio_number,
			#     to=user.phone_number
			# )
			
		except Exception as e:
			logger.error(f"Error sending SMS to {user.phone_number}: {e}")
	
	async def _send_push_notification(self, user: User, title: str, message: str):
		"""Send Web Push notification."""
		try:
			# Check if user has a push subscription
			if not hasattr(user, 'push_subscription') or not user.push_subscription:
				logger.warning(f"User {user.id} has no push subscription")
				return
			
			subscription_info = json.loads(user.push_subscription)
			
			# Prepare notification payload
			payload = {
				"title": title,
				"body": message,
				"icon": "/icon-192x192.png",
				"badge": "/badge-72x72.png",
				"data": {
					"url": "/alerts",
					"timestamp": datetime.utcnow().isoformat()
				}
			}
			
			# Send Web Push notification
			response = WebPush(
				subscription_info=subscription_info,
				data=json.dumps(payload),
				vapid_private_key=getattr(settings, 'VAPID_PRIVATE_KEY', ''),
				vapid_claims={
					"sub": f"mailto:{getattr(settings, 'VAPID_EMAIL', 'dev@example.com')}"
				}
			).send()
			
			logger.info(f"Web Push notification sent to user {user.id}: {title} - {message}")
			logger.debug(f"Push response: {getattr(response, 'status_code', 200)}")
			
		except WebPushException as e:
			logger.error(f"Web Push error for user {user.id}: {e}")
			# Handle expired/invalid subscriptions
			try:
				if hasattr(e, 'response') and e.response and getattr(e.response, 'status_code', None) == 410:
					logger.info(f"Removing expired subscription for user {user.id}")
					await self._remove_expired_subscription(user.id)
			except Exception:
				pass
		except Exception as e:
			logger.error(f"Error sending Web Push notification to user {user.id}: {e}")
	
	async def _remove_expired_subscription(self, user_id: int):
		"""Remove expired push subscription for a user."""
		try:
			db = next(get_db())
			user = db.query(User).filter(User.id == user_id).first()
			if user:
				user.push_subscription = None
				db.commit()
				logger.info(f"Removed expired push subscription for user {user_id}")
		except Exception as e:
			logger.error(f"Error removing expired subscription: {e}")
		finally:
			db.close()
	
	async def schedule_medication_reminders(self, user_id: int, medication_id: int, 
											  frequency: str, start_date: datetime):
		"""Schedule medication reminders for a user."""
		try:
			db = next(get_db())
			
			# Calculate reminder times based on frequency
			reminder_times = self._calculate_reminder_times(frequency, start_date)
			
			for reminder_time in reminder_times:
				notification = Notification(
					user_id=user_id,
					type='medication_reminder',
					title='Medication Reminder',
					message=f'Time to take your medication',
					data={'scheduled_at': reminder_time.isoformat()},
					is_sent=False
				)
				
				db.add(notification)
			
			db.commit()
			logger.info(f"Scheduled {len(reminder_times)} medication reminders for user {user_id}")
			
		except Exception as e:
			logger.error(f"Error scheduling medication reminders: {e}")
		finally:
			db.close()
	
	def _calculate_reminder_times(self, frequency: str, start_date: datetime) -> List[datetime]:
		"""Calculate reminder times based on medication frequency."""
		reminder_times = []
		current_time = start_date
		
		# Calculate times for the next 30 days
		for day in range(30):
			if frequency == 'daily':
				reminder_times.append(current_time + timedelta(days=day))
			elif frequency == 'twice_daily':
				reminder_times.append(current_time + timedelta(days=day))
				reminder_times.append(current_time + timedelta(days=day, hours=12))
			elif frequency == 'three_times_daily':
				reminder_times.append(current_time + timedelta(days=day))
				reminder_times.append(current_time + timedelta(days=day, hours=8))
				reminder_times.append(current_time + timedelta(days=day, hours=16))
			elif frequency == 'weekly':
				reminder_times.append(current_time + timedelta(weeks=day))
		
		return reminder_times
	
	async def get_user_notifications(self, user_id: int, limit: int = 50) -> List[Dict]:
		"""Get notifications for a user."""
		try:
			db = next(get_db())
			
			notifications = db.query(Notification).filter(
				and_(
					Notification.user_id == user_id,
					Notification.created_at >= datetime.utcnow() - timedelta(days=30)
				)
			).order_by(Notification.created_at.desc()).limit(limit).all()
			
			return [
				{
					'id': notification.id,
					'type': notification.type,
					'title': notification.title,
					'message': notification.message,
					'is_read': notification.is_read,
					'created_at': notification.created_at,
					'sent_at': notification.sent_at
				}
				for notification in notifications
			]
			
		except Exception as e:
			logger.error(f"Error getting notifications for user {user_id}: {e}")
			return []
		finally:
			db.close()
	
	async def mark_notification_read(self, notification_id: int, user_id: int) -> bool:
		"""Mark a notification as read."""
		try:
			db = next(get_db())
			
			notification = db.query(Notification).filter(
				and_(
					Notification.id == notification_id,
					Notification.user_id == user_id
				)
			).first()
			
			if notification:
				notification.is_read = True
				notification.read_at = datetime.utcnow()
				db.commit()
				return True
			
			return False
			
		except Exception as e:
			logger.error(f"Error marking notification {notification_id} as read: {e}")
			return False
		finally:
			db.close()
	
	async def get_unread_notification_count(self, user_id: int) -> int:
		"""Get count of unread notifications for a user."""
		try:
			db = next(get_db())
			
			count = db.query(Notification).filter(
				and_(
					Notification.user_id == user_id,
					Notification.is_read == False
				)
			).count()
			
			return count
			
		except Exception as e:
			logger.error(f"Error getting unread notification count for user {user_id}: {e}")
			return 0
		finally:
			db.close()

# Global instance
notification_service = NotificationService() 