#!/usr/bin/env python3
"""
Seed script to populate the database with educational content for SCD management.
"""

import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from app.core.database import SessionLocal
from app.models.health import EducationalContent
from datetime import datetime

def seed_educational_content():
    """Seed the database with educational content."""
    db = SessionLocal()
    
    try:
        # Check if content already exists
        existing_content = db.query(EducationalContent).count()
        if (existing_content > 0):
            print(f"Database already contains {existing_content} educational content items. Skipping seed.")
            return
        
        content_items = [
            {
                "title": "Understanding Sickle Cell Disease",
                "content": """
                <h2>What is Sickle Cell Disease?</h2>
                <p>Sickle cell disease (SCD) is a group of inherited red blood cell disorders. In SCD, the red blood cells become hard and sticky and look like a C-shaped farm tool called a "sickle."</p>
                
                <h3>How SCD Affects Your Body</h3>
                <ul>
                    <li>Sickle cells die early, causing a constant shortage of red blood cells</li>
                    <li>Sickle cells can get stuck in small blood vessels, blocking blood flow</li>
                    <li>This can cause pain and other serious complications</li>
                </ul>
                
                <h3>Common Symptoms</h3>
                <ul>
                    <li>Pain episodes (crises)</li>
                    <li>Fatigue and weakness</li>
                    <li>Shortness of breath</li>
                    <li>Frequent infections</li>
                    <li>Delayed growth</li>
                </ul>
                
                <h3>Living with SCD</h3>
                <p>While there's no cure for most people with SCD, treatments can help relieve pain and prevent complications. With proper care, many people with SCD can live full, active lives.</p>
                """,
                "content_type": "article",
                "category": "general",
                "difficulty_level": "beginner",
                "target_audience": ["patient", "caregiver"],
                "tags": ["basics", "overview", "symptoms"],
                "estimated_read_time": 5
            },
            {
                "title": "Managing Pain Crises",
                "content": """
                <h2>Understanding Pain Crises</h2>
                <p>Pain crises (also called vaso-occlusive crises) are the most common complication of sickle cell disease. They occur when sickle-shaped red blood cells block blood flow to your organs.</p>
                
                <h3>Recognizing a Pain Crisis</h3>
                <ul>
                    <li>Sudden, severe pain in your chest, back, arms, or legs</li>
                    <li>Pain that lasts for hours to days</li>
                    <li>Pain that doesn't respond to over-the-counter medications</li>
                    <li>Fever or other signs of infection</li>
                </ul>
                
                <h3>What to Do During a Crisis</h3>
                <ol>
                    <li><strong>Stay hydrated:</strong> Drink plenty of fluids</li>
                    <li><strong>Take prescribed medications:</strong> Follow your doctor's pain management plan</li>
                    <li><strong>Apply heat:</strong> Use heating pads or warm baths</li>
                    <li><strong>Rest:</strong> Get plenty of rest and avoid strenuous activity</li>
                    <li><strong>Contact your doctor:</strong> If pain is severe or doesn't improve</li>
                </ol>
                
                <h3>Preventing Pain Crises</h3>
                <ul>
                    <li>Stay well-hydrated</li>
                    <li>Avoid extreme temperatures</li>
                    <li>Get regular exercise (but don't overdo it)</li>
                    <li>Take your medications as prescribed</li>
                    <li>Get enough rest</li>
                </ul>
                """,
                "content_type": "article",
                "category": "crisis_management",
                "difficulty_level": "intermediate",
                "target_audience": ["patient", "caregiver"],
                "tags": ["pain", "crisis", "management", "prevention"],
                "estimated_read_time": 8
            },
            {
                "title": "Medication Adherence: Why It Matters",
                "content": """
                <h2>The Importance of Taking Your Medications</h2>
                <p>Taking your medications exactly as prescribed is crucial for managing sickle cell disease and preventing complications.</p>
                
                <h3>Why Medication Adherence is Critical</h3>
                <ul>
                    <li><strong>Prevents complications:</strong> Regular medication can reduce the frequency of pain crises</li>
                    <li><strong>Improves quality of life:</strong> Better symptom control means more active, fulfilling life</li>
                    <li><strong>Reduces hospital visits:</strong> Proper medication use can prevent emergency situations</li>
                    <li><strong>Slows disease progression:</strong> Some medications can help prevent organ damage</li>
                </ul>
                
                <h3>Common Medications for SCD</h3>
                <ul>
                    <li><strong>Hydroxyurea:</strong> Reduces the frequency of pain crises and acute chest syndrome</li>
                    <li><strong>Pain medications:</strong> Help manage chronic pain and pain crises</li>
                    <li><strong>Antibiotics:</strong> Prevent infections, especially in children</li>
                    <li><strong>Folic acid:</strong> Helps your body make new red blood cells</li>
                </ul>
                
                <h3>Tips for Better Adherence</h3>
                <ul>
                    <li>Set daily reminders on your phone</li>
                    <li>Use a pill organizer</li>
                    <li>Take medications at the same time each day</li>
                    <li>Keep a medication log</li>
                    <li>Talk to your doctor about any side effects</li>
                </ul>
                """,
                "content_type": "article",
                "category": "medication",
                "difficulty_level": "beginner",
                "target_audience": ["patient", "caregiver"],
                "tags": ["medication", "adherence", "compliance", "treatment"],
                "estimated_read_time": 6
            },
            {
                "title": "Nutrition for Sickle Cell Disease",
                "content": """
                <h2>Eating Well with Sickle Cell Disease</h2>
                <p>Good nutrition is essential for people with sickle cell disease. A healthy diet can help you maintain energy, support your immune system, and reduce complications.</p>
                
                <h3>Key Nutrients for SCD</h3>
                <ul>
                    <li><strong>Iron:</strong> Important for red blood cell production (but avoid supplements unless prescribed)</li>
                    <li><strong>Folic acid:</strong> Helps make new red blood cells</li>
                    <li><strong>Vitamin D:</strong> Supports bone health and immune function</li>
                    <li><strong>Zinc:</strong> Helps with wound healing and immune function</li>
                    <li><strong>Omega-3 fatty acids:</strong> May help reduce inflammation</li>
                </ul>
                
                <h3>Foods to Include</h3>
                <ul>
                    <li><strong>Lean proteins:</strong> Chicken, fish, beans, lentils</li>
                    <li><strong>Whole grains:</strong> Brown rice, quinoa, whole wheat bread</li>
                    <li><strong>Fruits and vegetables:</strong> Especially leafy greens and citrus fruits</li>
                    <li><strong>Healthy fats:</strong> Nuts, seeds, olive oil, avocado</li>
                    <li><strong>Dairy or alternatives:</strong> For calcium and vitamin D</li>
                </ul>
                
                <h3>Foods to Limit</h3>
                <ul>
                    <li>High-sodium foods (can increase blood pressure)</li>
                    <li>Excessive alcohol (can cause dehydration)</li>
                    <li>Processed foods high in sugar and fat</li>
                    <li>Iron supplements (unless prescribed by your doctor)</li>
                </ul>
                
                <h3>Hydration is Key</h3>
                <p>Staying well-hydrated is crucial for people with SCD. Aim to drink 8-10 glasses of water daily, and more during hot weather or exercise.</p>
                """,
                "content_type": "article",
                "category": "nutrition",
                "difficulty_level": "intermediate",
                "target_audience": ["patient", "caregiver"],
                "tags": ["nutrition", "diet", "vitamins", "hydration"],
                "estimated_read_time": 7
            },
            {
                "title": "Exercise and Physical Activity",
                "content": """
                <h2>Staying Active with Sickle Cell Disease</h2>
                <p>Regular physical activity is important for everyone, including people with sickle cell disease. Exercise can improve your overall health, mood, and quality of life.</p>
                
                <h3>Benefits of Exercise for SCD</h3>
                <ul>
                    <li>Improves cardiovascular health</li>
                    <li>Strengthens muscles and bones</li>
                    <li>Boosts mood and reduces stress</li>
                    <li>Helps maintain a healthy weight</li>
                    <li>Improves sleep quality</li>
                </ul>
                
                <h3>Safe Exercise Guidelines</h3>
                <ul>
                    <li><strong>Start slowly:</strong> Begin with low-intensity activities</li>
                    <li><strong>Stay hydrated:</strong> Drink water before, during, and after exercise</li>
                    <li><strong>Listen to your body:</strong> Stop if you feel pain or fatigue</li>
                    <li><strong>Avoid extreme temperatures:</strong> Exercise indoors during very hot or cold weather</li>
                    <li><strong>Warm up and cool down:</strong> Always include proper warm-up and cool-down periods</li>
                </ul>
                
                <h3>Recommended Activities</h3>
                <ul>
                    <li><strong>Walking:</strong> A great low-impact exercise</li>
                    <li><strong>Swimming:</strong> Excellent for cardiovascular health</li>
                    <li><strong>Yoga:</strong> Improves flexibility and reduces stress</li>
                    <li><strong>Light strength training:</strong> Builds muscle and bone strength</li>
                    <li><strong>Dancing:</strong> Fun way to stay active</li>
                </ul>
                
                <h3>When to Avoid Exercise</h3>
                <ul>
                    <li>During a pain crisis</li>
                    <li>When you have a fever or infection</li>
                    <li>If you're feeling very tired</li>
                    <li>In extreme weather conditions</li>
                </ul>
                """,
                "content_type": "article",
                "category": "exercise",
                "difficulty_level": "intermediate",
                "target_audience": ["patient", "caregiver"],
                "tags": ["exercise", "physical activity", "fitness", "wellness"],
                "estimated_read_time": 6
            },
            {
                "title": "Mental Health and Emotional Well-being",
                "content": """
                <h2>Caring for Your Mental Health</h2>
                <p>Living with a chronic condition like sickle cell disease can be challenging emotionally. It's important to take care of your mental health as well as your physical health.</p>
                
                <h3>Common Emotional Challenges</h3>
                <ul>
                    <li><strong>Stress and anxiety:</strong> Worrying about health and future complications</li>
                    <li><strong>Depression:</strong> Feeling sad, hopeless, or losing interest in activities</li>
                    <li><strong>Frustration:</strong> Dealing with pain, limitations, and medical appointments</li>
                    <li><strong>Isolation:</strong> Feeling different from others or missing out on activities</li>
                </ul>
                
                <h3>Signs You Might Need Help</h3>
                <ul>
                    <li>Feeling sad or hopeless for more than two weeks</li>
                    <li>Loss of interest in activities you used to enjoy</li>
                    <li>Changes in sleep or appetite</li>
                    <li>Difficulty concentrating or making decisions</li>
                    <li>Thoughts of self-harm or suicide</li>
                </ul>
                
                <h3>Coping Strategies</h3>
                <ul>
                    <li><strong>Talk to someone:</strong> Share your feelings with trusted friends, family, or a counselor</li>
                    <li><strong>Join a support group:</strong> Connect with others who understand your experience</li>
                    <li><strong>Practice relaxation techniques:</strong> Deep breathing, meditation, or yoga</li>
                    <li><strong>Stay active:</strong> Exercise can improve mood and reduce stress</li>
                    <li><strong>Maintain a routine:</strong> Structure can help you feel more in control</li>
                </ul>
                
                <h3>When to Seek Professional Help</h3>
                <p>Don't hesitate to reach out for professional help if you're struggling. Mental health professionals can provide therapy, medication, or other treatments to help you feel better.</p>
                """,
                "content_type": "article",
                "category": "mental_health",
                "difficulty_level": "intermediate",
                "target_audience": ["patient", "caregiver"],
                "tags": ["mental health", "emotional well-being", "coping", "support"],
                "estimated_read_time": 7
            },
            {
                "title": "Crisis Management Tips",
                "content": """
                <h3>Preventing Pain Crises</h3>
                <ul>
                    <li>Stay well-hydrated</li>
                    <li>Avoid extreme temperatures</li>
                    <li>Get regular exercise (but don't overdo it)</li>
                    <li>Take your medications as prescribed</li>
                    <li>Get enough rest</li>
                </ul>
                """,
                "content_type": "article",
                "category": "crisis_management",
                "difficulty_level": "intermediate",
                "target_audience": ["patient", "caregiver"],
                "tags": ["pain", "crisis", "management", "prevention"],
                "estimated_read_time": 8
            }
        ]
        
        # Create educational content items
        for item_data in content_items:
            content = EducationalContent(
                title=item_data["title"],
                content=item_data["content"],
                content_type=item_data["content_type"],
                category=item_data["category"],
                difficulty_level=item_data["difficulty_level"],
                target_audience=item_data["target_audience"],
                tags=item_data["tags"],
                estimated_read_time=item_data["estimated_read_time"],
                is_active=True
            )
            db.add(content)
        
        db.commit()
        print(f"Successfully seeded {len(content_items)} educational content items.")
        
    except Exception as e:
        print(f"Error seeding educational content: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    seed_educational_content()