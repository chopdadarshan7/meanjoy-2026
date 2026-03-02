"""Seed database with initial data"""
import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
import os
from datetime import datetime, timezone
from passlib.context import CryptContext
import uuid

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

async def seed_database():
    # Connect to MongoDB
    mongo_url = os.environ.get('MONGO_URL', 'mongodb://localhost:27017')
    client = AsyncIOMotorClient(mongo_url)
    db = client[os.environ.get('DB_NAME', 'meanjoy_db')]
    
    print("Seeding database...")
    
    # Check if admin exists
    admin = await db.users.find_one({"email": "admin@meanjoy.com"})
    if not admin:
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
        print("✓ Created admin user: admin@meanjoy.com / Admin@123")
    else:
        print("✓ Admin user already exists")
    
    # Check if products exist
    product_count = await db.products.count_documents({})
    if product_count == 0:
        products = [
            {
                "id": str(uuid.uuid4()),
                "name": "Fresh Full Cream Milk",
                "description": "Pure and fresh full cream milk, rich in nutrients",
                "price": 60.0,
                "category": "milk",
                "image_url": "https://images.unsplash.com/photo-1523473827533-2a64d0d36748",
                "stock": 500,
                "is_active": True,
                "created_at": datetime.now(timezone.utc).isoformat()
            },
            {
                "id": str(uuid.uuid4()),
                "name": "Toned Milk",
                "description": "Healthy toned milk with low fat content",
                "price": 50.0,
                "category": "milk",
                "image_url": "https://images.unsplash.com/photo-1576186726183-9bd8aa9fa6d9",
                "stock": 400,
                "is_active": True,
                "created_at": datetime.now(timezone.utc).isoformat()
            },
            {
                "id": str(uuid.uuid4()),
                "name": "Fresh Curd",
                "description": "Creamy and delicious homemade style curd",
                "price": 40.0,
                "category": "curd",
                "image_url": "https://images.unsplash.com/photo-1488477181946-6428a0291777",
                "stock": 200,
                "is_active": True,
                "created_at": datetime.now(timezone.utc).isoformat()
            },
            {
                "id": str(uuid.uuid4()),
                "name": "Premium Paneer",
                "description": "Soft and fresh paneer made from pure milk",
                "price": 120.0,
                "category": "paneer",
                "image_url": "https://images.unsplash.com/photo-1661349008073-136bed6e6788",
                "stock": 150,
                "is_active": True,
                "created_at": datetime.now(timezone.utc).isoformat()
            },
            {
                "id": str(uuid.uuid4()),
                "name": "Pure Butter",
                "description": "Creamy pure butter made from fresh cream",
                "price": 80.0,
                "category": "butter",
                "image_url": "https://images.pexels.com/photos/7110152/pexels-photo-7110152.jpeg",
                "stock": 100,
                "is_active": True,
                "created_at": datetime.now(timezone.utc).isoformat()
            },
            {
                "id": str(uuid.uuid4()),
                "name": "Cheddar Cheese",
                "description": "Rich and flavorful cheddar cheese",
                "price": 200.0,
                "category": "cheese",
                "image_url": "https://images.unsplash.com/photo-1486297678162-eb2a19b0a32d",
                "stock": 80,
                "is_active": True,
                "created_at": datetime.now(timezone.utc).isoformat()
            },
            {
                "id": str(uuid.uuid4()),
                "name": "Vanilla Ice Cream",
                "description": "Smooth and creamy vanilla ice cream",
                "price": 150.0,
                "category": "ice_cream",
                "image_url": "https://images.unsplash.com/photo-1566746878854-d4f4fbd11941",
                "stock": 120,
                "is_active": True,
                "created_at": datetime.now(timezone.utc).isoformat()
            },
            {
                "id": str(uuid.uuid4()),
                "name": "Chocolate Milk",
                "description": "Delicious chocolate flavored milk",
                "price": 40.0,
                "category": "flavored_milk",
                "image_url": "https://images.unsplash.com/photo-1563636619-e9143da7973b",
                "stock": 300,
                "is_active": True,
                "created_at": datetime.now(timezone.utc).isoformat()
            },
        ]
        
        await db.products.insert_many(products)
        print(f"✓ Created {len(products)} products")
    else:
        print(f"✓ Products already exist ({product_count} products)")
    
    print("\nDatabase seeding completed!")
    print("\nAdmin Login Credentials:")
    print("Email: admin@meanjoy.com")
    print("Password: Admin@123")
    
    client.close()

if __name__ == "__main__":
    asyncio.run(seed_database())