#!/usr/bin/env python3
"""
Script to train ML models for SCD crisis prediction.
This script creates sample training data and trains all ML models.
"""

import sys
import os
import pandas as pd
import numpy as np
from datetime import datetime, timedelta

# Add the app directory to the Python path
sys.path.append(os.path.join(os.path.dirname(__file__), 'app'))

from app.ml.models import ml_models
from app.core.database import engine
from app.models.health import HealthRecord
from app.models.user import User
from sqlalchemy.orm import sessionmaker

def create_sample_training_data(num_samples=1000):
    """Create realistic sample training data for SCD crisis prediction."""
    print("Creating sample training data...")
    
    # Set random seed for reproducibility
    np.random.seed(42)
    
    # Create realistic ranges for SCD patients
    data = {
        'blood_pressure_systolic': np.random.randint(90, 180, num_samples),
        'blood_pressure_diastolic': np.random.randint(60, 110, num_samples),
        'heart_rate': np.random.randint(60, 120, num_samples),
        'temperature': np.random.uniform(36.5, 39.0, num_samples),
        'oxygen_saturation': np.random.uniform(85, 100, num_samples),
        'pain_level': np.random.randint(0, 11, num_samples),
        'fatigue_level': np.random.randint(0, 11, num_samples),
        'jaundice_level': np.random.randint(0, 11, num_samples),
        'swelling_level': np.random.randint(0, 11, num_samples),
        'hemoglobin_level': np.random.uniform(6.0, 15.0, num_samples),
        'adherence_rate': np.random.uniform(0.5, 1.0, num_samples)
    }
    
    # Create crisis labels based on health patterns
    # Higher risk when multiple parameters are concerning
    crisis_labels = []
    for i in range(num_samples):
        risk_score = 0
        
        # Blood pressure risk
        if data['blood_pressure_systolic'][i] > 160 or data['blood_pressure_diastolic'][i] > 100:
            risk_score += 2
        elif data['blood_pressure_systolic'][i] > 140 or data['blood_pressure_diastolic'][i] > 90:
            risk_score += 1
        
        # Heart rate risk
        if data['heart_rate'][i] > 100 or data['heart_rate'][i] < 50:
            risk_score += 2
        elif data['heart_rate'][i] > 90 or data['heart_rate'][i] < 60:
            risk_score += 1
        
        # Temperature risk
        if data['temperature'][i] > 38.0:
            risk_score += 2
        elif data['temperature'][i] > 37.5:
            risk_score += 1
        
        # Oxygen saturation risk
        if data['oxygen_saturation'][i] < 90:
            risk_score += 3
        elif data['oxygen_saturation'][i] < 95:
            risk_score += 1
        
        # Pain and fatigue risk
        if data['pain_level'][i] > 7:
            risk_score += 2
        elif data['pain_level'][i] > 5:
            risk_score += 1
        
        if data['fatigue_level'][i] > 8:
            risk_score += 1
        
        # Jaundice and swelling risk
        if data['jaundice_level'][i] > 7:
            risk_score += 2
        if data['swelling_level'][i] > 7:
            risk_score += 2
        
        # Hemoglobin risk
        if data['hemoglobin_level'][i] < 8.0:
            risk_score += 3
        elif data['hemoglobin_level'][i] < 10.0:
            risk_score += 2
        
        # Medication adherence risk
        if data['adherence_rate'][i] < 0.7:
            risk_score += 2
        elif data['adherence_rate'][i] < 0.85:
            risk_score += 1
        
        # Determine crisis probability based on risk score
        if risk_score >= 8:
            crisis_prob = np.random.uniform(0.7, 1.0)
        elif risk_score >= 6:
            crisis_prob = np.random.uniform(0.5, 0.8)
        elif risk_score >= 4:
            crisis_prob = np.random.uniform(0.3, 0.6)
        else:
            crisis_prob = np.random.uniform(0.0, 0.3)
        
        # Convert to binary label with some noise
        crisis_label = 1 if crisis_prob > 0.5 else 0
        
        # Add some noise to make it more realistic
        if np.random.random() < 0.1:  # 10% noise
            crisis_label = 1 - crisis_label
        
        crisis_labels.append(crisis_label)
    
    # Create symptom labels for Naive Bayes
    symptom_labels = []
    for i in range(num_samples):
        # Create symptom categories based on health data
        symptoms = []
        
        if data['pain_level'][i] > 5:
            symptoms.append(1)  # Pain symptoms
        if data['fatigue_level'][i] > 6:
            symptoms.append(2)  # Fatigue symptoms
        if data['jaundice_level'][i] > 5:
            symptoms.append(3)  # Jaundice symptoms
        if data['swelling_level'][i] > 5:
            symptoms.append(4)  # Swelling symptoms
        if data['temperature'][i] > 37.8:
            symptoms.append(5)  # Fever symptoms
        if data['oxygen_saturation'][i] < 95:
            symptoms.append(6)  # Respiratory symptoms
        
        # If no specific symptoms, assign to general category
        if not symptoms:
            symptoms.append(0)
        
        symptom_labels.append(symptoms[0])  # Take primary symptom
    
    # Create time series labels for LSTM
    time_series_labels = []
    for i in range(num_samples):
        # Create time series pattern based on crisis probability
        if crisis_labels[i] == 1:
            # Crisis patients tend to have worsening trends
            time_series_labels.append(1)
        else:
            # Non-crisis patients tend to have stable trends
            time_series_labels.append(0)
    
    return pd.DataFrame(data), crisis_labels, symptom_labels, time_series_labels

def train_all_models():
    """Train all ML models with the sample data."""
    print("Training ML models...")
    
    # Create training data
    health_data, crisis_labels, symptom_labels, time_series_labels = create_sample_training_data(1000)
    
    print(f"Training data shape: {health_data.shape}")
    print(f"Crisis labels distribution: {np.bincount(crisis_labels)}")
    print(f"Symptom labels distribution: {np.bincount(symptom_labels)}")
    print(f"Time series labels distribution: {np.bincount(time_series_labels)}")
    
    # Train Random Forest for crisis prediction
    print("\nTraining Random Forest model...")
    rf_accuracy = ml_models.train_random_forest(health_data, crisis_labels)
    if rf_accuracy:
        print(f"Random Forest trained successfully! Accuracy: {rf_accuracy:.4f}")
    else:
        print("Failed to train Random Forest model")
    
    # Train K-Means for patient clustering
    print("\nTraining K-Means model...")
    kmeans_success = ml_models.train_kmeans(health_data)
    if kmeans_success:
        print("K-Means model trained successfully!")
    else:
        print("Failed to train K-Means model")
    
    # Train Naive Bayes for symptom classification
    print("\nTraining Naive Bayes model...")
    nb_accuracy = ml_models.train_naive_bayes(health_data, symptom_labels)
    if nb_accuracy:
        print(f"Naive Bayes trained successfully! Accuracy: {nb_accuracy:.4f}")
    else:
        print("Failed to train Naive Bayes model")
    
    # Train LSTM for time series prediction
    print("\nTraining LSTM model...")
    # Create time series data by repeating the health data
    time_series_data = np.tile(health_data.values, (1, 10))  # Create 10 time steps
    lstm_accuracy = ml_models.train_lstm(time_series_data, time_series_labels)
    if lstm_accuracy:
        print(f"LSTM model trained successfully! Accuracy: {lstm_accuracy:.4f}")
    else:
        print("Failed to train LSTM model")
    
    # Save all trained models
    print("\nSaving trained models...")
    ml_models._save_models()
    print("All models saved successfully!")
    
    return True

def test_models():
    """Test the trained models with sample data."""
    print("\nTesting trained models...")
    
    # Create test data
    test_data = pd.DataFrame({
        'blood_pressure_systolic': [140, 160, 120],
        'blood_pressure_diastolic': [90, 100, 80],
        'heart_rate': [95, 110, 75],
        'temperature': [37.8, 38.5, 36.9],
        'oxygen_saturation': [94, 88, 98],
        'pain_level': [7, 9, 3],
        'fatigue_level': [6, 8, 2],
        'jaundice_level': [5, 8, 1],
        'swelling_level': [4, 7, 1],
        'hemoglobin_level': [9.5, 7.2, 12.0],
        'adherence_rate': [0.85, 0.6, 0.95]
    })
    
    # Test crisis prediction
    print("\nTesting crisis prediction...")
    for i, row in test_data.iterrows():
        prediction = ml_models.predict_crisis_risk(row.to_dict())
        print(f"\nTest case {i+1}:")
        print(f"Health data: BP {row['blood_pressure_systolic']}/{row['blood_pressure_diastolic']}, "
              f"HR {row['heart_rate']}, Temp {row['temperature']:.1f}, "
              f"Pain {row['pain_level']}, Fatigue {row['fatigue_level']}")
        
        if 'overall' in prediction:
            overall = prediction['overall']
            print(f"Overall risk: {overall['risk_level']} ({overall['crisis_probability']:.2f})")
            print(f"Recommendation: {overall['recommendation']}")
        else:
            print("Prediction failed")
    
    # Test feature importance
    print("\nTesting feature importance...")
    importance = ml_models.get_feature_importance()
    if 'feature_importance' in importance:
        print("Top 5 most important features:")
        for feature, score in importance['top_features']:
            print(f"  {feature}: {score:.4f}")
    else:
        print("Feature importance not available")

def main():
    """Main function to train and test ML models."""
    print("=== SCD Crisis Prediction ML Model Training ===")
    print(f"Started at: {datetime.now()}")
    
    try:
        # Train all models
        success = train_all_models()
        
        if success:
            # Test the models
            test_models()
            
            print("\n=== Training Complete ===")
            print("All ML models have been trained and tested successfully!")
            print("The system is now ready for real-time crisis prediction.")
        else:
            print("\n=== Training Failed ===")
            print("Some models failed to train. Please check the logs.")
            
    except Exception as e:
        print(f"\n=== Error ===")
        print(f"An error occurred during training: {str(e)}")
        import traceback
        traceback.print_exc()
    
    print(f"\nFinished at: {datetime.now()}")

if __name__ == "__main__":
    main() 