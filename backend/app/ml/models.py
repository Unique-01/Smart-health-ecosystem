import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.cluster import KMeans
from sklearn.naive_bayes import GaussianNB
from sklearn.preprocessing import StandardScaler, LabelEncoder
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, classification_report, confusion_matrix
import tensorflow as tf
from tensorflow.keras.models import Sequential
from tensorflow.keras.layers import LSTM, Dense, Dropout
from tensorflow.keras.optimizers import Adam
import joblib
import os
from typing import Dict, List, Tuple, Optional
import logging

logger = logging.getLogger(__name__)

class HealthMLModels:
    """Main class for managing all ML models in the health monitoring system."""
    
    def __init__(self, model_path: str = "app/ml/models/"):
        self.model_path = model_path
        self.scaler = StandardScaler()
        self.label_encoder = LabelEncoder()
        
        # Initialize models
        self.random_forest = RandomForestClassifier(n_estimators=100, random_state=42)
        self.kmeans = KMeans(n_clusters=5, random_state=42)
        self.naive_bayes = GaussianNB()
        self.lstm_model = self._build_lstm_model()
        
        # Model states
        self.models_trained = {
            'random_forest': False,
            'kmeans': False,
            'naive_bayes': False,
            'lstm': False
        }
        
        # Load pre-trained models if they exist
        self._load_models()
    
    def _build_lstm_model(self) -> Sequential:
        """Build LSTM model for time series prediction."""
        model = Sequential([
            LSTM(64, return_sequences=True, input_shape=(None, 15)),
            Dropout(0.3),
            LSTM(32, return_sequences=False),
            Dropout(0.3),
            Dense(16, activation='relu'),
            Dense(1, activation='sigmoid')
        ])
        
        model.compile(
            optimizer=Adam(learning_rate=0.001),
            loss='binary_crossentropy',
            metrics=['accuracy']
        )
        
        return model
    
    def _load_models(self):
        """Load pre-trained models from disk."""
        try:
            if os.path.exists(f"{self.model_path}random_forest.pkl"):
                self.random_forest = joblib.load(f"{self.model_path}random_forest.pkl")
                self.models_trained['random_forest'] = True
                logger.info("Random Forest model loaded successfully")
            
            if os.path.exists(f"{self.model_path}kmeans.pkl"):
                self.kmeans = joblib.load(f"{self.model_path}kmeans.pkl")
                self.models_trained['kmeans'] = True
                logger.info("K-Means model loaded successfully")
            
            if os.path.exists(f"{self.model_path}naive_bayes.pkl"):
                self.naive_bayes = joblib.load(f"{self.model_path}naive_bayes.pkl")
                self.models_trained['naive_bayes'] = True
                logger.info("Naive Bayes model loaded successfully")
            
            if os.path.exists(f"{self.model_path}lstm_model.h5"):
                self.lstm_model.load_weights(f"{self.model_path}lstm_model.h5")
                self.models_trained['lstm'] = True
                logger.info("LSTM model loaded successfully")
            
            if os.path.exists(f"{self.model_path}scaler.pkl"):
                self.scaler = joblib.load(f"{self.model_path}scaler.pkl")
                logger.info("Scaler loaded successfully")
                
        except Exception as e:
            logger.warning(f"Could not load pre-trained models: {e}")
    
    def _save_models(self):
        """Save trained models to disk."""
        try:
            os.makedirs(self.model_path, exist_ok=True)
            
            if self.models_trained['random_forest']:
                joblib.dump(self.random_forest, f"{self.model_path}random_forest.pkl")
            
            if self.models_trained['kmeans']:
                joblib.dump(self.kmeans, f"{self.model_path}kmeans.pkl")
            
            if self.models_trained['naive_bayes']:
                joblib.dump(self.naive_bayes, f"{self.model_path}naive_bayes.pkl")
            
            if self.models_trained['lstm']:
                self.lstm_model.save(f"{self.model_path}lstm_model.h5")
            
            joblib.dump(self.scaler, f"{self.model_path}scaler.pkl")
            
            logger.info("Models saved successfully")
            
        except Exception as e:
            logger.error(f"Error saving models: {e}")
    
    def prepare_features(self, data: pd.DataFrame) -> np.ndarray:
        """Prepare features for ML models."""
        try:
            # Define feature columns for SCD crisis prediction
            feature_columns = [
                'blood_pressure_systolic', 'blood_pressure_diastolic',
                'heart_rate', 'temperature', 'oxygen_saturation',
                'pain_level', 'fatigue_level', 'jaundice_level', 
                'swelling_level', 'hemoglobin_level', 'adherence_rate'
            ]
            
            # Fill missing values with defaults
            for col in feature_columns:
                if col not in data.columns:
                    if col == 'adherence_rate':
                        data[col] = 0.8  # Default adherence rate
                    else:
                        data[col] = 0  # Default for other features
            
            # Extract features
            features = data[feature_columns].values
            
            # Scale features
            if not self.models_trained['random_forest']:
                # Fit scaler if not trained
                features = self.scaler.fit_transform(features)
            else:
                features = self.scaler.transform(features)
            
            return features
            
        except Exception as e:
            logger.error(f"Error preparing features: {e}")
            raise
    
    def train_random_forest(self, health_data: pd.DataFrame, crisis_labels: List[int]):
        """Train Random Forest for crisis prediction."""
        try:
            features = self.prepare_features(health_data)
            
            # Split data
            X_train, X_test, y_train, y_test = train_test_split(
                features, crisis_labels, test_size=0.2, random_state=42
            )
            
            # Train model
            self.random_forest.fit(X_train, y_train)
            
            # Evaluate
            y_pred = self.random_forest.predict(X_test)
            accuracy = accuracy_score(y_test, y_pred)
            
            self.models_trained['random_forest'] = True
            logger.info(f"Random Forest trained successfully! Accuracy: {accuracy:.4f}")
            
            return accuracy
            
        except Exception as e:
            logger.error(f"Error training Random Forest: {e}")
            return None
    
    def train_kmeans(self, health_data: pd.DataFrame):
        """Train K-Means for patient clustering."""
        try:
            features = self.prepare_features(health_data)
            
            # Train model
            self.kmeans.fit(features)
            
            self.models_trained['kmeans'] = True
            logger.info("K-Means model trained successfully")
            
            return True
            
        except Exception as e:
            logger.error(f"Error training K-Means: {e}")
            return None
    
    def train_naive_bayes(self, health_data: pd.DataFrame, symptom_labels: List[int]):
        """Train Naive Bayes for symptom classification."""
        try:
            features = self.prepare_features(health_data)
            
            # Split data
            X_train, X_test, y_train, y_test = train_test_split(
                features, symptom_labels, test_size=0.2, random_state=42
            )
            
            # Train model
            self.naive_bayes.fit(X_train, y_train)
            
            # Evaluate
            y_pred = self.naive_bayes.predict(X_test)
            accuracy = accuracy_score(y_test, y_pred)
            
            self.models_trained['naive_bayes'] = True
            logger.info(f"Naive Bayes trained successfully! Accuracy: {accuracy:.4f}")
            
            return accuracy
            
        except Exception as e:
            logger.error(f"Error training Naive Bayes: {e}")
            return None
    
    def train_lstm(self, time_series_data: np.ndarray, crisis_labels: List[int]):
        """Train LSTM for time series prediction."""
        try:
            # Prepare time series data
            X, y = self._prepare_time_series_data(time_series_data, crisis_labels)
            
            # Split data
            split_idx = int(0.8 * len(X))
            X_train, X_test = X[:split_idx], X[split_idx:]
            y_train, y_test = y[:split_idx], y[split_idx:]
            
            # Train model
            history = self.lstm_model.fit(
                X_train, y_train,
                epochs=50,
                batch_size=32,
                validation_data=(X_test, y_test),
                verbose=0
            )
            
            self.models_trained['lstm'] = True
            logger.info("LSTM model trained successfully")
            
            return history.history['val_accuracy'][-1]
            
        except Exception as e:
            logger.error(f"Error training LSTM: {e}")
            return None
    
    def _prepare_time_series_data(self, data: np.ndarray, labels: List[int], 
                                 sequence_length: int = 10) -> Tuple[np.ndarray, np.ndarray]:
        """Prepare time series data for LSTM."""
        X, y = [], []
        
        for i in range(len(data) - sequence_length):
            X.append(data[i:i + sequence_length])
            y.append(labels[i + sequence_length])
        
        return np.array(X), np.array(y)
    
    def predict_crisis_risk(self, health_data: Dict) -> Dict:
        """Predict crisis risk using all models."""
        try:
            # Convert to DataFrame
            df = pd.DataFrame([health_data])
            features = self.prepare_features(df)

            predictions = {}

            # Random Forest prediction
            if self.models_trained['random_forest']:
                rf_prob = self.random_forest.predict_proba(features)[0]
                predictions['random_forest'] = {
                    'crisis_probability': float(rf_prob[1]),
                    'risk_level': 'high' if rf_prob[1] > 0.7 else 'medium' if rf_prob[1] > 0.4 else 'low',
                    'confidence': float(max(rf_prob))
                }

            # K-Means clustering
            if self.models_trained['kmeans']:
                cluster = self.kmeans.predict(features)[0]
                predictions['kmeans'] = {
                    'cluster': int(cluster),
                    'health_state': f'state_{cluster}',
                    'distance_to_center': float(np.linalg.norm(features[0] - self.kmeans.cluster_centers_[cluster]))
                }

            # LSTM prediction (if time series data available)
            if self.models_trained['lstm'] and len(features) >= 10:
                lstm_input = features[-10:].reshape(1, 10, features.shape[1])
                lstm_prob = self.lstm_model.predict(lstm_input, verbose=0)[0][0]
                predictions['lstm'] = {
                    'crisis_probability': float(lstm_prob),
                    'trend': 'increasing' if lstm_prob > 0.5 else 'decreasing'
                }

            # Overall risk assessment
            if predictions:
                crisis_probs = []
                if 'random_forest' in predictions:
                    crisis_probs.append(predictions['random_forest']['crisis_probability'])
                if 'lstm' in predictions:
                    crisis_probs.append(predictions['lstm']['crisis_probability'])
                
                if crisis_probs:
                    avg_crisis_prob = np.mean(crisis_probs)
                    predictions['overall'] = {
                        'crisis_probability': float(avg_crisis_prob),
                        'risk_level': 'high' if avg_crisis_prob > 0.7 else 'medium' if avg_crisis_prob > 0.4 else 'low',
                        'recommendation': self._get_recommendation(avg_crisis_prob)
                    }

            return predictions

        except Exception as e:
            logger.error(f"Error in crisis prediction: {e}")
            return {'error': str(e)}
    
    def _get_recommendation(self, crisis_prob: float) -> str:
        """Get recommendation based on crisis probability."""
        if crisis_prob > 0.8:
            return "Immediate medical attention required. Contact healthcare provider immediately."
        elif crisis_prob > 0.6:
            return "High risk of crisis. Monitor symptoms closely and consider contacting healthcare provider."
        elif crisis_prob > 0.4:
            return "Moderate risk. Continue monitoring and follow medication schedule."
        else:
            return "Low risk. Continue normal activities and medication adherence."
    
    def get_feature_importance(self) -> Dict:
        """Get feature importance from Random Forest."""
        if not self.models_trained['random_forest']:
            return {'error': 'Random Forest model not trained'}
        
        try:
            feature_names = [
                'blood_pressure_systolic', 'blood_pressure_diastolic',
                'heart_rate', 'temperature', 'oxygen_saturation',
                'pain_level', 'fatigue_level', 'jaundice_level', 
                'swelling_level', 'hemoglobin_level', 'adherence_rate'
            ]
            
            importance = self.random_forest.feature_importances_
            feature_importance = dict(zip(feature_names, importance.tolist()))
            
            return {
                'feature_importance': feature_importance,
                'top_features': sorted(feature_importance.items(), key=lambda x: x[1], reverse=True)[:5]
            }
            
        except Exception as e:
            logger.error(f"Error getting feature importance: {e}")
            return {'error': str(e)}
    
    def retrain_models(self, new_data: pd.DataFrame, labels: Dict[str, List]) -> bool:
        """Retrain all models with new data."""
        try:
            logger.info("Starting model retraining...")
            
            # Retrain Random Forest
            if 'crisis_labels' in labels:
                self.train_random_forest(new_data, labels['crisis_labels'])
            
            # Retrain K-Means
            self.train_kmeans(new_data)
            
            # Retrain Naive Bayes
            if 'symptom_labels' in labels:
                self.train_naive_bayes(new_data, labels['symptom_labels'])
            
            # Retrain LSTM
            if 'time_series_labels' in labels:
                self.train_lstm(new_data.values, labels['time_series_labels'])
            
            # Save updated models
            self._save_models()
            
            logger.info("All models retrained successfully")
            return True
            
        except Exception as e:
            logger.error(f"Error retraining models: {e}")
            return False

# Global instance
ml_models = HealthMLModels()

def predict_crisis_risk(input_data: Dict) -> Dict:
    """
    Predict crisis risk using multiple ML models.
    :param input_data: Combined health data, symptoms, and medication adherence.
    :return: Predictions from all models.
    """
    try:
        # Extract and preprocess patient-reported symptoms
        symptoms = input_data.get("symptoms", {})
        symptom_features = {
            f"symptom_{key}": value for key, value in symptoms.items()
        }

        # Extract and preprocess medication adherence data
        medication_adherence = input_data.get("medication_adherence", {})
        adherence_rate = (
            sum(medication_adherence.values()) / len(medication_adherence)
            if medication_adherence else 0
        )

        # Combine all features into a single feature vector
        feature_vector = {
            **input_data.get("health_data", {}),
            **symptom_features,
            "adherence_rate": adherence_rate,
        }

        # Normalize feature vector (example: scaling values)
        normalized_features = normalize_features(feature_vector)

        # Get predictions from ML models
        predictions = ml_models.predict_crisis_risk(normalized_features)

        return predictions

    except Exception as e:
        raise ValueError(f"Error in prediction pipeline: {str(e)}")


def normalize_features(features: Dict) -> Dict:
    """
    Normalize feature values for model compatibility.
    :param features: Raw feature dictionary.
    :return: Normalized feature dictionary.
    """
    # Example normalization logic
    normalized = {}
    for key, value in features.items():
        if isinstance(value, (int, float)):
            normalized[key] = value / 100  # Example scaling
        else:
            normalized[key] = value  # Keep non-numeric values as-is
    return normalized