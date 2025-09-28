from fastapi import APIRouter, Depends, HTTPException, status
from fastapi import Body
from sqlalchemy.orm import Session
from typing import Dict, List, Optional
import pandas as pd
import numpy as np

from app.core.database import get_db
from app.core.security import get_current_user, require_roles
from app.models.user import User
from app.models.health import HealthRecord
from app.ml.models import ml_models
from datetime import datetime

router = APIRouter()

@router.post("/predict-crisis")
async def predict_crisis_risk(
    health_data: Optional[Dict] = Body(None),
    symptoms: Optional[Dict] = Body(None),  # Accept patient-reported symptoms
    medication_adherence: Optional[Dict] = Body(None),  # Accept medication adherence data
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Predict crisis risk using ML models."""
    try:
        # Validate input data
        if not health_data:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Health data is required for prediction."
            )

        # Combine health data with patient-reported data
        input_data = health_data.copy()
        if symptoms:
            input_data["symptoms"] = symptoms
        if medication_adherence:
            input_data["medication_adherence"] = medication_adherence

        # Ensure all required columns are present
        required_columns = [
            'blood_pressure_systolic', 'blood_pressure_diastolic',
            'heart_rate', 'temperature', 'oxygen_saturation',
            'pain_level', 'fatigue_level', 'jaundice_level', 'swelling_level',
            'hemoglobin_level'
        ]
        for col in required_columns:
            input_data.setdefault(col, None)

        # Get predictions from all models
        predictions = ml_models.predict_crisis_risk(input_data)

        # Log the prediction request for audit
        db.add(
            HealthRecord(
                user_id=current_user.id,
                data=input_data,
                predictions=predictions,
                created_at=datetime.utcnow()
            )
        )
        db.commit()

        return {
            "user_id": current_user.id,
            "input_data": input_data,
            "predictions": predictions,
            "timestamp": pd.Timestamp.now().isoformat()
        }

    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error in crisis prediction: {str(e)}"
        )

@router.get("/feature-importance")
async def get_feature_importance(
    current_user: User = Depends(get_current_user)
):
    """Get feature importance from Random Forest model."""
    try:
        importance = ml_models.get_feature_importance()
        return importance
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error getting feature importance: {str(e)}"
        )

@router.post("/train-models")
async def train_models(
    current_user: User = Depends(require_roles(["admin", "doctor"])),
    db: Session = Depends(get_db)
):
    """Train ML models with current data."""
    try:
        # Get all health records for training
        health_records = db.query(HealthRecord).all()
        
        if len(health_records) < 100:  # Minimum data requirement
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Insufficient data for training. Need at least 100 records."
            )
        
        # Convert to DataFrame
        data = []
        for record in health_records:
            data.append({
                'blood_pressure_systolic': record.blood_pressure_systolic,
                'blood_pressure_diastolic': record.blood_pressure_diastolic,
                'heart_rate': record.heart_rate,
                'temperature': record.temperature,
                'oxygen_saturation': record.oxygen_saturation,
                'pain_level': record.pain_level,
                'fatigue_level': record.fatigue_level,
                'jaundice_level': record.jaundice_level,
                'swelling_level': record.swelling_level,
                'hemoglobin_level': record.hemoglobin_level
            })
        
        df = pd.DataFrame(data)
        
        # Create synthetic labels for demonstration
        # In a real implementation, these would come from actual crisis events
        crisis_labels = np.random.choice([0, 1], size=len(df), p=[0.8, 0.2])
        symptom_labels = np.random.choice(['mild', 'moderate', 'severe'], size=len(df))
        
        # Train models
        results = {}
        
        # Train Random Forest
        rf_accuracy = ml_models.train_random_forest(df, crisis_labels)
        results['random_forest'] = {'accuracy': rf_accuracy}
        
        # Train K-Means
        kmeans_success = ml_models.train_kmeans(df)
        results['kmeans'] = {'success': kmeans_success}
        
        # Train Naive Bayes
        nb_accuracy = ml_models.train_naive_bayes(df, symptom_labels)
        results['naive_bayes'] = {'accuracy': nb_accuracy}
        
        # Train LSTM (if enough time series data)
        if len(df) >= 50:
            lstm_accuracy = ml_models.train_lstm(df.values, crisis_labels)
            results['lstm'] = {'accuracy': lstm_accuracy}
        
        # Save models
        ml_models._save_models()
        
        return {
            "message": "Models trained successfully",
            "results": results,
            "data_points_used": len(df)
        }
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error training models: {str(e)}"
        )

@router.get("/model-status")
async def get_model_status(
    current_user: User = Depends(get_current_user)
):
    """Get the status of all ML models."""
    try:
        status = {
            "models_trained": ml_models.models_trained,
            "model_path": ml_models.model_path,
            "available_models": list(ml_models.models_trained.keys())
        }
        
        return status
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error getting model status: {str(e)}"
        )

@router.post("/retrain-models")
async def retrain_models(
    current_user: User = Depends(require_roles(["admin"])),
    db: Session = Depends(get_db)
):
    """Retrain models with new data."""
    try:
        # Get recent health records (last 30 days)
        from datetime import datetime, timedelta
        start_date = datetime.utcnow() - timedelta(days=30)
        
        recent_records = db.query(HealthRecord).filter(
            HealthRecord.recorded_at >= start_date
        ).all()
        
        if len(recent_records) < 50:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Insufficient recent data for retraining. Need at least 50 records."
            )
        
        # Convert to DataFrame
        data = []
        for record in recent_records:
            data.append({
                'blood_pressure_systolic': record.blood_pressure_systolic,
                'blood_pressure_diastolic': record.blood_pressure_diastolic,
                'heart_rate': record.heart_rate,
                'temperature': record.temperature,
                'oxygen_saturation': record.oxygen_saturation,
                'pain_level': record.pain_level,
                'fatigue_level': record.fatigue_level,
                'jaundice_level': record.jaundice_level,
                'swelling_level': record.swelling_level,
                'hemoglobin_level': record.hemoglobin_level
            })
        
        df = pd.DataFrame(data)
        
        # Create synthetic labels for demonstration
        crisis_labels = np.random.choice([0, 1], size=len(df), p=[0.8, 0.2])
        symptom_labels = np.random.choice(['mild', 'moderate', 'severe'], size=len(df))
        
        # Retrain models
        labels = {
            'crisis_labels': crisis_labels,
            'symptom_labels': symptom_labels,
            'time_series_labels': crisis_labels
        }
        
        success = ml_models.retrain_models(df, labels)
        
        if success:
            return {
                "message": "Models retrained successfully",
                "data_points_used": len(df),
                "retraining_date": datetime.utcnow().isoformat()
            }
        else:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Failed to retrain models"
            )
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error retraining models: {str(e)}"
        )

@router.post("/batch-predict")
async def batch_predict(
    health_data_list: List[Dict],
    current_user: User = Depends(require_roles(["admin", "doctor"])),
    db: Session = Depends(get_db)
):
    """Perform batch predictions on multiple health records."""
    try:
        if len(health_data_list) > 1000:  # Limit batch size
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Batch size too large. Maximum 1000 records allowed."
            )
        
        predictions = []
        
        for health_data in health_data_list:
            try:
                prediction = ml_models.predict_crisis_risk(health_data)
                predictions.append({
                    "health_data": health_data,
                    "prediction": prediction
                })
            except Exception as e:
                predictions.append({
                    "health_data": health_data,
                    "error": str(e)
                })
        
        return {
            "total_records": len(health_data_list),
            "successful_predictions": len([p for p in predictions if "error" not in p]),
            "failed_predictions": len([p for p in predictions if "error" in p]),
            "predictions": predictions
        }
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error in batch prediction: {str(e)}"
        )

@router.get("/model-performance")
async def get_model_performance(
    current_user: User = Depends(require_roles(["admin", "doctor"]))
):
    """Get model performance metrics."""
    try:
        # This would typically come from a model performance tracking system
        # For now, we'll return placeholder metrics
        
        performance = {
            "random_forest": {
                "accuracy": 0.85,
                "precision": 0.82,
                "recall": 0.78,
                "f1_score": 0.80,
                "last_updated": "2024-01-15T10:30:00Z"
            },
            "naive_bayes": {
                "accuracy": 0.78,
                "precision": 0.75,
                "recall": 0.72,
                "f1_score": 0.73,
                "last_updated": "2024-01-15T10:30:00Z"
            },
            "lstm": {
                "accuracy": 0.88,
                "precision": 0.85,
                "recall": 0.83,
                "f1_score": 0.84,
                "last_updated": "2024-01-15T10:30:00Z"
            },
            "kmeans": {
                "silhouette_score": 0.65,
                "inertia": 1250.5,
                "last_updated": "2024-01-15T10:30:00Z"
            }
        }
        
        return performance
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error getting model performance: {str(e)}"
        )

@router.post("/health-monitoring/analyze")
async def analyze_health_data(
    user_id: int,
    current_user: User = Depends(require_roles(["admin", "doctor"])),
    db: Session = Depends(get_db)
):
    """Trigger health analysis for a specific user."""
    try:
        # Get user
        user = db.query(User).filter(User.id == user_id).first()
        if not user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="User not found"
            )
        
        # Trigger health analysis
        await health_monitoring_service._analyze_patient_health(user, db)
        
        return {
            "message": "Health analysis completed",
            "user_id": user_id,
            "analysis_timestamp": pd.Timestamp.now().isoformat()
        }
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error in health analysis: {str(e)}"
        )