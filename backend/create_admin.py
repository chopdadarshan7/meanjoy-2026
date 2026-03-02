"""Create admin user for Meanjoy"""
import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
from passlib.context import CryptContext
import os
from dotenv import load_dotenv
from pathlib import Path

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

async def create_admin():
    mongo_url = os.environ['MONGO_URL']
    db_name = os.environ['DB_NAME']
    
    client = AsyncIOMotorClient(mongo_url)
    db = client[db_name]
    
    pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
    
    # Check if admin already exists
    existing = await db.users.find_one({"email": "admin@meanjoy.com"})
    if existing:
        print("Admin user already exists!")
        client.close()
        return
    
    # Create admin user
    admin = {
        "id": "admin-001",
        "email": "admin@meanjoy.com",
        "name": "Admin",
        "phone": "+919999999999",
        "password": pwd_context.hash("Admin@123"),
        "role": "admin",
        "is_active": True
    }
    
    await db.users.insert_one(admin)
    print("Admin user created successfully!")
    print("Email: admin@meanjoy.com")
    print("Password: Admin@123")
    
    # Create sample products
    products = [
        {
            "id": "prod-001",
            "name": "Fresh Cow Milk",
            "description": "Pure and fresh cow milk delivered daily",
            "price": 60,
            "category": "milk",
            "stock": 100,
            "is_active": True
        },
        {
            "id": "prod-002",
            "name": "Buffalo Milk",
            "description": "Rich and creamy buffalo milk",
            "price": 80,
            "category": "milk",
            "stock": 100,
            "is_active": True
        },
        {
            "id": "prod-003",
            "name": "Curd",
            "description": "Homemade style curd",
            "price": 40,
            "category": "dairy",
            "stock": 50,
            "is_active": True
        },
        {
            "id": "prod-004",
            "name": "Ghee",
            "description": "Pure desi ghee",
            "price": 500,
            "category": "dairy",
            "stock": 30,
            "is_active": True
        },
        {
            "id": "prod-005",
            "name": "Butter",
            "description": "Creamy white butter",
            "price": 50,
            "category": "dairy",
            "stock": 40,
            "is_active": True
        }
    ]
    
    for product in products:
        await db.products.update_one(
            {"id": product["id"]},
            {"$set": product},
            upsert=True
        )
    
    print("Sample products created!")
    client.close()

if __name__ == "__main__":
    asyncio.run(create_admin())

