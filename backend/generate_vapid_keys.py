#!/usr/bin/env python3
"""
Generate VAPID keys for Web Push notifications.
Run this script to generate your VAPID public and private keys.
"""

from py_vapid import Vapid
import base64
import os

def generate_vapid_keys():
    """Generate VAPID keys for Web Push notifications."""
    print("🔑 Generating VAPID keys for Web Push notifications...")
    print("=" * 50)
    
    try:
        # Generate VAPID keys
        vapid = Vapid()
        
        # Get the keys
        private_key = vapid.private_key
        public_key = vapid.public_key
        
        # Convert to base64 for storage
        private_key_b64 = base64.urlsafe_b64encode(private_key).decode('utf-8').rstrip('=')
        public_key_b64 = base64.urlsafe_b64encode(public_key).decode('utf-8').rstrip('=')
        
        print("✅ VAPID keys generated successfully!")
        print()
        print("📋 Add these to your .env file:")
        print("=" * 50)
        print(f"VAPID_PRIVATE_KEY={private_key_b64}")
        print(f"VAPID_PUBLIC_KEY={public_key_b64}")
        print("VAPID_EMAIL=admin@smarthealth.com")
        print("=" * 50)
        print()
        print("📝 For the frontend, add this to your .env file:")
        print(f"REACT_APP_VAPID_PUBLIC_KEY={public_key_b64}")
        print()
        print("🔒 Keep your private key secure and never share it!")
        print("🌐 The public key can be safely shared and used in the frontend.")
        
        return private_key_b64, public_key_b64
        
    except Exception as e:
        print(f"❌ Error generating VAPID keys: {e}")
        return None, None

if __name__ == "__main__":
    generate_vapid_keys() 