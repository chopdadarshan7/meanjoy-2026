from fastapi import FastAPI, APIRouter, HTTPException, Depends, status, Request
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional
import uuid
from datetime import datetime, timezone, timedelta
import razorpay
import jwt
from passlib.context import CryptContext

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# JWT & Password
JWT_SECRET = os.environ.get('JWT_SECRET', 'meanjoy-secret-key-change-in-production')
JWT_ALGORITHM = 'HS256'
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

# Razorpay
RAZORPAY_KEY_ID = os.environ.get('RAZORPAY_KEY_ID', '')
RAZORPAY_KEY_SECRET = os.environ.get('RAZORPAY_KEY_SECRET', '')
if RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET:
    razorpay_client = razorpay.Client(auth=(RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET))
else:
    razorpay_client = None

security = HTTPBearer()

app = FastAPI()
api_router = APIRouter(prefix="/api")

# ==================== MODELS ====================

class UserBase(BaseModel):
    email: EmailStr
    name: str
    phone: Optional[str] = None

class UserCreate(UserBase):
    password: str

class User(UserBase):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    role: str = "customer"  # admin or customer
    is_active: bool = True
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class TokenResponse(BaseModel):
    token: str
    user: User

class ProductBase(BaseModel):
    name: str
    description: str
    price: float
    category: str
    image_url: Optional[str] = None
    stock: int = 0
    is_active: bool = True

class ProductCreate(ProductBase):
    pass

class Product(ProductBase):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class OrderItem(BaseModel):
    product_id: str
    product_name: str
    quantity: int
    price: float

class OrderCreate(BaseModel):
    items: List[OrderItem]
    total_amount: float
    delivery_address: str

class Order(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    user_email: str
    items: List[OrderItem]
    total_amount: float
    delivery_address: str
    status: str = "pending"  # pending, processing, delivered, cancelled
    payment_status: str = "pending"  # pending, completed, failed
    payment_id: Optional[str] = None
    razorpay_order_id: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class SubscriptionCreate(BaseModel):
    product_id: str
    quantity: float  # e.g., 0.5, 1, 2 liters
    delivery_time: str  # morning or evening
    delivery_address: str
    monthly_amount: float

class Subscription(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    user_email: str
    product_id: str
    product_name: str
    quantity: float
    delivery_time: str
    delivery_address: str
    status: str = "active"  # active, paused, cancelled
    payment_status: str = "pending"  # pending, paid
    monthly_amount: float
    next_billing_date: datetime
    razorpay_order_id: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class PaymentVerification(BaseModel):
    razorpay_order_id: str
    razorpay_payment_id: str
    razorpay_signature: str
    order_id: Optional[str] = None
    subscription_id: Optional[str] = None

class StockUpdate(BaseModel):
    quantity: int  # positive to add, negative to reduce

# ==================== AUTH HELPERS ====================

def hash_password(password: str) -> str:
    return pwd_context.hash(password)

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)

def create_token(user_id: str, role: str) -> str:
    payload = {
        "user_id": user_id,
        "role": role,
        "exp": datetime.now(timezone.utc) + timedelta(days=7)
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    try:
        token = credentials.credentials
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        user = await db.users.find_one({"id": payload["user_id"]}, {"_id": 0})
        if not user:
            raise HTTPException(status_code=401, detail="User not found")
        return User(**user)
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except Exception as e:
        raise HTTPException(status_code=401, detail="Invalid token")

async def get_admin_user(current_user: User = Depends(get_current_user)):
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    return current_user

# ==================== AUTH ROUTES ====================

@api_router.post("/auth/signup", response_model=TokenResponse)
async def signup(user_create: UserCreate):
    # Check if user exists
    existing_user = await db.users.find_one({"email": user_create.email}, {"_id": 0})
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    user = User(**user_create.model_dump(exclude={"password"}))
    hashed_pw = hash_password(user_create.password)
    
    user_dict = user.model_dump()
    user_dict["password"] = hashed_pw
    user_dict["created_at"] = user_dict["created_at"].isoformat()
    
    await db.users.insert_one(user_dict)
    token = create_token(user.id, user.role)
    
    return TokenResponse(token=token, user=user)

@api_router.post("/auth/login", response_model=TokenResponse)
async def login(login_data: UserLogin):
    user_dict = await db.users.find_one({"email": login_data.email}, {"_id": 0})
    if not user_dict:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    if not verify_password(login_data.password, user_dict["password"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    if not user_dict.get("is_active", True):
        raise HTTPException(status_code=403, detail="Account is blocked")
    
    if isinstance(user_dict["created_at"], str):
        user_dict["created_at"] = datetime.fromisoformat(user_dict["created_at"])
    
    user = User(**user_dict)
    token = create_token(user.id, user.role)
    
    return TokenResponse(token=token, user=user)

@api_router.get("/auth/me", response_model=User)
async def get_me(current_user: User = Depends(get_current_user)):
    return current_user

# ==================== PRODUCT ROUTES (PUBLIC) ====================

@api_router.get("/products", response_model=List[Product])
async def get_products(category: Optional[str] = None):
    query = {"is_active": True}
    if category:
        query["category"] = category
    
    products = await db.products.find(query, {"_id": 0}).to_list(1000)
    for p in products:
        if isinstance(p["created_at"], str):
            p["created_at"] = datetime.fromisoformat(p["created_at"])
    return products

@api_router.get("/products/{product_id}", response_model=Product)
async def get_product(product_id: str):
    product = await db.products.find_one({"id": product_id}, {"_id": 0})
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    if isinstance(product["created_at"], str):
        product["created_at"] = datetime.fromisoformat(product["created_at"])
    return Product(**product)

# ==================== ADMIN PRODUCT ROUTES ====================

@api_router.post("/admin/products", response_model=Product)
async def create_product(product_create: ProductCreate, admin: User = Depends(get_admin_user)):
    product = Product(**product_create.model_dump())
    product_dict = product.model_dump()
    product_dict["created_at"] = product_dict["created_at"].isoformat()
    await db.products.insert_one(product_dict)
    return product

@api_router.put("/admin/products/{product_id}", response_model=Product)
async def update_product(product_id: str, product_update: ProductCreate, admin: User = Depends(get_admin_user)):
    existing = await db.products.find_one({"id": product_id}, {"_id": 0})
    if not existing:
        raise HTTPException(status_code=404, detail="Product not found")
    
    update_dict = product_update.model_dump()
    await db.products.update_one({"id": product_id}, {"$set": update_dict})
    
    updated = await db.products.find_one({"id": product_id}, {"_id": 0})
    if isinstance(updated["created_at"], str):
        updated["created_at"] = datetime.fromisoformat(updated["created_at"])
    return Product(**updated)

@api_router.delete("/admin/products/{product_id}")
async def delete_product(product_id: str, admin: User = Depends(get_admin_user)):
    result = await db.products.delete_one({"id": product_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Product not found")
    return {"message": "Product deleted"}

@api_router.patch("/admin/products/{product_id}/stock")
async def update_stock(product_id: str, stock_update: StockUpdate, admin: User = Depends(get_admin_user)):
    product = await db.products.find_one({"id": product_id}, {"_id": 0})
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    
    new_stock = product["stock"] + stock_update.quantity
    if new_stock < 0:
        raise HTTPException(status_code=400, detail="Insufficient stock")
    
    await db.products.update_one({"id": product_id}, {"$set": {"stock": new_stock}})
    return {"message": "Stock updated", "new_stock": new_stock}

# ==================== ORDER ROUTES ====================

@api_router.post("/orders", response_model=Order)
async def create_order(order_create: OrderCreate, current_user: User = Depends(get_current_user)):
    # Check stock availability
    for item in order_create.items:
        product = await db.products.find_one({"id": item.product_id}, {"_id": 0})
        if not product or product["stock"] < item.quantity:
            raise HTTPException(status_code=400, detail=f"Insufficient stock for {item.product_name}")
    
    order = Order(
        user_id=current_user.id,
        user_email=current_user.email,
        **order_create.model_dump()
    )
    
    order_dict = order.model_dump()
    order_dict["created_at"] = order_dict["created_at"].isoformat()
    await db.orders.insert_one(order_dict)
    
    return order

@api_router.get("/orders", response_model=List[Order])
async def get_user_orders(current_user: User = Depends(get_current_user)):
    orders = await db.orders.find({"user_id": current_user.id}, {"_id": 0}).to_list(1000)
    for o in orders:
        if isinstance(o["created_at"], str):
            o["created_at"] = datetime.fromisoformat(o["created_at"])
    return orders

@api_router.get("/orders/{order_id}", response_model=Order)
async def get_order(order_id: str, current_user: User = Depends(get_current_user)):
    order = await db.orders.find_one({"id": order_id}, {"_id": 0})
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    if order["user_id"] != current_user.id and current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Access denied")
    if isinstance(order["created_at"], str):
        order["created_at"] = datetime.fromisoformat(order["created_at"])
    return Order(**order)

# ==================== ADMIN ORDER ROUTES ====================

@api_router.get("/admin/orders", response_model=List[Order])
async def get_all_orders(admin: User = Depends(get_admin_user)):
    orders = await db.orders.find({}, {"_id": 0}).to_list(1000)
    for o in orders:
        if isinstance(o["created_at"], str):
            o["created_at"] = datetime.fromisoformat(o["created_at"])
    return orders

@api_router.patch("/admin/orders/{order_id}/status")
async def update_order_status(order_id: str, status: str, admin: User = Depends(get_admin_user)):
    if status not in ["pending", "processing", "delivered", "cancelled"]:
        raise HTTPException(status_code=400, detail="Invalid status")
    
    result = await db.orders.update_one({"id": order_id}, {"$set": {"status": status}})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Order not found")
    
    # If order is completed, reduce stock
    if status == "delivered":
        order = await db.orders.find_one({"id": order_id}, {"_id": 0})
        for item in order["items"]:
            await db.products.update_one(
                {"id": item["product_id"]},
                {"$inc": {"stock": -item["quantity"]}}
            )
    
    return {"message": "Order status updated"}

# ==================== SUBSCRIPTION ROUTES ====================

@api_router.post("/subscriptions", response_model=Subscription)
async def create_subscription(sub_create: SubscriptionCreate, current_user: User = Depends(get_current_user)):
    product = await db.products.find_one({"id": sub_create.product_id}, {"_id": 0})
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    
    # Check if sufficient stock for daily delivery (assume 30 days)
    required_stock = sub_create.quantity * 30
    if product["stock"] < required_stock:
        raise HTTPException(status_code=400, detail="Insufficient stock for subscription")
    
    next_billing = datetime.now(timezone.utc) + timedelta(days=30)
    
    subscription = Subscription(
        user_id=current_user.id,
        user_email=current_user.email,
        product_name=product["name"],
        next_billing_date=next_billing,
        **sub_create.model_dump()
    )
    
    sub_dict = subscription.model_dump()
    sub_dict["created_at"] = sub_dict["created_at"].isoformat()
    sub_dict["next_billing_date"] = sub_dict["next_billing_date"].isoformat()
    
    await db.subscriptions.insert_one(sub_dict)
    
    return subscription

@api_router.get("/subscriptions", response_model=List[Subscription])
async def get_user_subscriptions(current_user: User = Depends(get_current_user)):
    subs = await db.subscriptions.find({"user_id": current_user.id}, {"_id": 0}).to_list(1000)
    for s in subs:
        if isinstance(s["created_at"], str):
            s["created_at"] = datetime.fromisoformat(s["created_at"])
        if isinstance(s["next_billing_date"], str):
            s["next_billing_date"] = datetime.fromisoformat(s["next_billing_date"])
    return subs

@api_router.patch("/subscriptions/{subscription_id}/pause")
async def pause_subscription(subscription_id: str, current_user: User = Depends(get_current_user)):
    sub = await db.subscriptions.find_one({"id": subscription_id}, {"_id": 0})
    if not sub:
        raise HTTPException(status_code=404, detail="Subscription not found")
    if sub["user_id"] != current_user.id:
        raise HTTPException(status_code=403, detail="Access denied")
    
    await db.subscriptions.update_one({"id": subscription_id}, {"$set": {"status": "paused"}})
    return {"message": "Subscription paused"}

@api_router.patch("/subscriptions/{subscription_id}/resume")
async def resume_subscription(subscription_id: str, current_user: User = Depends(get_current_user)):
    sub = await db.subscriptions.find_one({"id": subscription_id}, {"_id": 0})
    if not sub:
        raise HTTPException(status_code=404, detail="Subscription not found")
    if sub["user_id"] != current_user.id:
        raise HTTPException(status_code=403, detail="Access denied")
    
    await db.subscriptions.update_one({"id": subscription_id}, {"$set": {"status": "active"}})
    return {"message": "Subscription resumed"}

@api_router.patch("/subscriptions/{subscription_id}/cancel")
async def cancel_subscription(subscription_id: str, current_user: User = Depends(get_current_user)):
    sub = await db.subscriptions.find_one({"id": subscription_id}, {"_id": 0})
    if not sub:
        raise HTTPException(status_code=404, detail="Subscription not found")
    if sub["user_id"] != current_user.id:
        raise HTTPException(status_code=403, detail="Access denied")
    
    await db.subscriptions.update_one({"id": subscription_id}, {"$set": {"status": "cancelled"}})
    return {"message": "Subscription cancelled"}

# ==================== ADMIN SUBSCRIPTION ROUTES ====================

@api_router.get("/admin/subscriptions", response_model=List[Subscription])
async def get_all_subscriptions(admin: User = Depends(get_admin_user)):
    subs = await db.subscriptions.find({}, {"_id": 0}).to_list(1000)
    for s in subs:
        if isinstance(s["created_at"], str):
            s["created_at"] = datetime.fromisoformat(s["created_at"])
        if isinstance(s["next_billing_date"], str):
            s["next_billing_date"] = datetime.fromisoformat(s["next_billing_date"])
    return subs

# ==================== PAYMENT ROUTES ====================

@api_router.post("/payments/create-order")
async def create_razorpay_order(amount: int, order_id: Optional[str] = None, subscription_id: Optional[str] = None, current_user: User = Depends(get_current_user)):
    if not razorpay_client:
        # Return mock order for testing
        return {
            "id": f"order_{uuid.uuid4().hex[:14]}",
            "amount": amount,
            "currency": "INR",
            "key_id": "rzp_test_mock"
        }
    
    try:
        razor_order = razorpay_client.order.create({
            "amount": amount,  # amount in paise
            "currency": "INR",
            "payment_capture": 1
        })
        
        # Update order/subscription with razorpay_order_id
        if order_id:
            await db.orders.update_one({"id": order_id}, {"$set": {"razorpay_order_id": razor_order["id"]}})
        if subscription_id:
            await db.subscriptions.update_one({"id": subscription_id}, {"$set": {"razorpay_order_id": razor_order["id"]}})
        
        razor_order["key_id"] = RAZORPAY_KEY_ID
        return razor_order
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@api_router.post("/payments/verify")
async def verify_payment(verification: PaymentVerification, current_user: User = Depends(get_current_user)):
    if not razorpay_client:
        # Mock verification for testing
        if verification.order_id:
            await db.orders.update_one(
                {"id": verification.order_id},
                {"$set": {
                    "payment_status": "completed",
                    "payment_id": verification.razorpay_payment_id,
                    "status": "processing"
                }}
            )
        if verification.subscription_id:
            await db.subscriptions.update_one(
                {"id": verification.subscription_id},
                {"$set": {"payment_status": "paid"}}
            )
        return {"status": "success", "message": "Payment verified (mock)"}
    
    try:
        # Verify signature
        params_dict = {
            "razorpay_order_id": verification.razorpay_order_id,
            "razorpay_payment_id": verification.razorpay_payment_id,
            "razorpay_signature": verification.razorpay_signature
        }
        razorpay_client.utility.verify_payment_signature(params_dict)
        
        # Update order/subscription
        if verification.order_id:
            await db.orders.update_one(
                {"id": verification.order_id},
                {"$set": {
                    "payment_status": "completed",
                    "payment_id": verification.razorpay_payment_id,
                    "status": "processing"
                }}
            )
        
        if verification.subscription_id:
            await db.subscriptions.update_one(
                {"id": verification.subscription_id},
                {"$set": {"payment_status": "paid"}}
            )
        
        return {"status": "success", "message": "Payment verified"}
    except Exception as e:
        raise HTTPException(status_code=400, detail="Payment verification failed")

# ==================== ADMIN USER MANAGEMENT ====================

@api_router.get("/admin/users", response_model=List[User])
async def get_all_users(admin: User = Depends(get_admin_user)):
    users = await db.users.find({"role": "customer"}, {"_id": 0, "password": 0}).to_list(1000)
    for u in users:
        if isinstance(u["created_at"], str):
            u["created_at"] = datetime.fromisoformat(u["created_at"])
    return users

@api_router.patch("/admin/users/{user_id}/block")
async def block_user(user_id: str, admin: User = Depends(get_admin_user)):
    result = await db.users.update_one({"id": user_id}, {"$set": {"is_active": False}})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="User not found")
    return {"message": "User blocked"}

@api_router.patch("/admin/users/{user_id}/unblock")
async def unblock_user(user_id: str, admin: User = Depends(get_admin_user)):
    result = await db.users.update_one({"id": user_id}, {"$set": {"is_active": True}})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="User not found")
    return {"message": "User unblocked"}

# ==================== ADMIN DASHBOARD ====================

@api_router.get("/admin/dashboard")
async def get_dashboard_stats(admin: User = Depends(get_admin_user)):
    total_users = await db.users.count_documents({"role": "customer"})
    total_orders = await db.orders.count_documents({})
    total_subscriptions = await db.subscriptions.count_documents({"status": "active"})
    
    # Calculate total revenue
    orders = await db.orders.find({"payment_status": "completed"}, {"_id": 0}).to_list(10000)
    total_revenue = sum(order.get("total_amount", 0) for order in orders)
    
    # Low stock products
    low_stock = await db.products.find({"stock": {"$lt": 10}}, {"_id": 0}).to_list(100)
    
    return {
        "total_users": total_users,
        "total_orders": total_orders,
        "active_subscriptions": total_subscriptions,
        "total_revenue": total_revenue,
        "low_stock_products": low_stock
    }

app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()