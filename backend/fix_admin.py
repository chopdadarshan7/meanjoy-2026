"""Script to fix admin user login issues"""
import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
import os
from passlib.context import CryptContext
import uuid
from datetime import datetime, timezone

pwd_context = CryptContext(schemes=['bcrypt'], deprecated='auto')

async def fix_admin():
    mongo_url = os.environ.get('MONGO_URL', 'mongodb://localhost:27017')
    client = AsyncIOMotorClient(mongo_url)
    db = client[os.environ.get('DB_NAME', 'meanjoy')]
    
    print("Checking admin user...")
    
    # Check if admin exists
    admin = await db.users.find_one({'email': 'admin@meanjoy.com'})
    
    if admin:
        print(f"Found user: {admin['email']}")
        print(f"Role: {admin.get('role', 'unknown')}")
        print(f"Is active: {admin.get('is_active', True)}")
        
        # Test password
        test_pw = 'Admin@123'
        is_valid = pwd_context.verify(test_pw, admin['password'])
        print(f'Password "Admin@123" valid: {is_valid}')
        
        if not is_valid:
            print("Password is invalid. Updating password...")
            hashed_pw = pwd_context.hash('Admin@123')
            await db.users.update_one(
                {'email': 'admin@meanjoy.com'},
                {'$set': {'password': hashed_pw}}
            )
            print("Password updated!")
    else:
        print("Admin user not found. Creating new admin...")
        admin_data = {
            "id": str(uuid.uuid4()),
            "email": "admin@meanjoy.com",
            "name": "Admin User",
            "phone": "9999999999",
            "password": pwd_context.hash("Admin@123"),
            "role": "admin",
            "is_active": True,
            "created_at": datetime.now(timezone.utc).isoformat()
        }
        await db.users.insert_one(admin_data)
        print("Admin created!")
    
    # Test login
    print("\nTesting login...")
    user = await db.users.find_one({'email': 'admin@meanjoy.com'})
    if user:
        is_valid = pwd_context.verify('Admin@123', user['password'])
        print(f"Login test: {'SUCCESS' if is_valid else 'FAILED'}")
    
    client.close()

if __name__ == "__main__":
    asyncio.run(fix_admin())

