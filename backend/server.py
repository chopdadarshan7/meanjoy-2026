from fastapi import FastAPI, APIRouter, HTTPException, Depends, status, Request, UploadFile, File
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from fastapi.responses import HTMLResponse
from fastapi.exceptions import RequestValidationError
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from starlette.responses import JSONResponse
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
import aiohttp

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

# Root route - health check
@app.get("/")
async def root():
    return {"status": "healthy", "message": "Meanjoy API is running", "version": "1.0.0"}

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
    email: Optional[EmailStr] = None
    phone: Optional[str] = None
    password: str

    model_config = {
        "json_schema_extra": {
            "examples": [
                {"email": "user@example.com", "password": "secret"},
                {"phone": "+919999999999", "password": "secret"}
            ]
        }
    }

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

class CategoryBase(BaseModel):
    name: str
    description: Optional[str] = None
    image_url: Optional[str] = None
    slug: Optional[str] = None
    is_active: bool = True

class CategoryCreate(CategoryBase):
    pass

class Category(CategoryBase):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class CategoryUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    image_url: Optional[str] = None
    is_active: Optional[bool] = None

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
    # Normalize email: treat empty string as null
    email = login_data.email if login_data.email and login_data.email.strip() else None
    phone = login_data.phone if login_data.phone and login_data.phone.strip() else None
    
    # Check if login with email or phone
    if email:
        user_dict = await db.users.find_one({"email": email.lower().strip()}, {"_id": 0})
    elif phone:
        user_dict = await db.users.find_one({"phone": phone.strip()}, {"_id": 0})
    else:
        raise HTTPException(status_code=400, detail="Email or phone number required")
    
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

@api_router.delete("/admin/orders/{order_id}")
async def delete_order(order_id: str, admin: User = Depends(get_admin_user)):
    """Delete an order (admin only)"""
    result = await db.orders.delete_one({"id": order_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Order not found")
    return {"message": "Order deleted successfully"}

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

@api_router.patch("/admin/subscriptions/{subscription_id}/status")
async def admin_update_subscription_status(subscription_id: str, status: str, admin: User = Depends(get_admin_user)):
    """Update subscription status (admin only)"""
    if status not in ["active", "paused", "cancelled"]:
        raise HTTPException(status_code=400, detail="Invalid status")
    
    result = await db.subscriptions.update_one({"id": subscription_id}, {"$set": {"status": status}})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Subscription not found")
    
    return {"message": "Subscription status updated"}

@api_router.delete("/admin/subscriptions/{subscription_id}")
async def delete_subscription(subscription_id: str, admin: User = Depends(get_admin_user)):
    """Delete a subscription (admin only)"""
    result = await db.subscriptions.delete_one({"id": subscription_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Subscription not found")
    return {"message": "Subscription deleted successfully"}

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

@api_router.delete("/admin/users/{user_id}")
async def delete_user(user_id: str, admin: User = Depends(get_admin_user)):
    """Delete a user (admin only)"""
    # Prevent admin from deleting themselves
    if user_id == admin.id:
        raise HTTPException(status_code=400, detail="Cannot delete your own account")
    
    result = await db.users.delete_one({"id": user_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="User not found")
    return {"message": "User deleted successfully"}

@api_router.get("/orders/{order_id}/invoice", response_class=HTMLResponse)
async def download_invoice(order_id: str, current_user: User = Depends(get_current_user)):
    order = await db.orders.find_one({"id": order_id}, {"_id": 0})
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    if order["user_id"] != current_user.id and current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Access denied")
    
    user_data = await db.users.find_one({"id": order["user_id"]}, {"_id": 0, "password": 0})
    
    from invoice_generator import generate_invoice_html
    invoice_html = generate_invoice_html(order, user_data)
    
    return HTMLResponse(content=invoice_html)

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

# ==================== UPLOAD ROUTES ====================

@api_router.post("/upload")
async def upload_file(
    file: UploadFile = File(...),
    type: str = "general",
    current_user: User = Depends(get_admin_user)
):
    """
    Upload image files for products and other content.
    Supports: PNG, JPG, JPEG, GIF, WebP
    """
    # Validate file type
    allowed_types = ['image/png', 'image/jpeg', 'image/gif', 'image/webp']
    if file.content_type not in allowed_types:
        raise HTTPException(status_code=400, detail="Invalid file type. Only images are allowed.")
    
    # Generate unique filename
    file_ext = file.filename.split('.')[-1] if '.' in file.filename else 'png'
    unique_filename = f"{type}_{uuid.uuid4().hex[:12]}.{file_ext}"
    
    # Create uploads directory if it doesn't exist
    upload_dir = ROOT_DIR / 'uploads'
    upload_dir.mkdir(exist_ok=True)
    
    file_path = upload_dir / unique_filename
    
    # Save file
    content = await file.read()
    with open(file_path, 'wb') as f:
        f.write(content)
    
    # Generate URL
    base_url = os.environ.get('BACKEND_URL', 'http://localhost:8000')
    file_url = f"{base_url}/uploads/{unique_filename}"
    
    logger.info(f"File uploaded: {file_url}")
    
    return {"url": file_url, "filename": unique_filename}

@api_router.get("/uploads/{filename}")
async def serve_uploaded_file(filename: str):
    """Serve uploaded files"""
    file_path = ROOT_DIR / 'uploads' / filename
    if file_path.exists():
        from starlette.responses import FileResponse
        return FileResponse(file_path)
    raise HTTPException(status_code=404, detail="File not found")

# ==================== CATEGORY ROUTES ====================

@api_router.get("/categories", response_model=List[Category])
async def get_categories(active_only: bool = True):
    """Get all categories (public endpoint)"""
    query = {}
    if active_only:
        query["is_active"] = True
    
    categories = await db.categories.find(query, {"_id": 0}).to_list(1000)
    for c in categories:
        if isinstance(c.get("created_at"), str):
            c["created_at"] = datetime.fromisoformat(c["created_at"])
    return categories

@api_router.get("/categories/{category_id}", response_model=Category)
async def get_category(category_id: str):
    """Get single category by ID"""
    category = await db.categories.find_one({"id": category_id}, {"_id": 0})
    if not category:
        raise HTTPException(status_code=404, detail="Category not found")
    if isinstance(category.get("created_at"), str):
        category["created_at"] = datetime.fromisoformat(category["created_at"])
    return Category(**category)

@api_router.post("/admin/categories", response_model=Category)
async def create_category(category_create: CategoryCreate, admin: User = Depends(get_admin_user)):
    """Create new category (admin only)"""
    # Check if category with same name exists
    existing = await db.categories.find_one({"name": category_create.name}, {"_id": 0})
    if existing:
        raise HTTPException(status_code=400, detail="Category with this name already exists")
    
    category = Category(
        **category_create.model_dump(),
        slug=category_create.name.lower().replace(" ", "-")
    )
    
    category_dict = category.model_dump()
    category_dict["created_at"] = category_dict["created_at"].isoformat()
    
    await db.categories.insert_one(category_dict)
    return category

@api_router.put("/admin/categories/{category_id}", response_model=Category)
async def update_category(category_id: str, category_update: CategoryUpdate, admin: User = Depends(get_admin_user)):
    """Update category (admin only)"""
    existing = await db.categories.find_one({"id": category_id}, {"_id": 0})
    if not existing:
        raise HTTPException(status_code=404, detail="Category not found")
    
    update_dict = category_update.model_dump(exclude_unset=True)
    
    # If name is being updated, also update slug
    if "name" in update_dict and update_dict["name"]:
        update_dict["slug"] = update_dict["name"].lower().replace(" ", "-")
    
    await db.categories.update_one({"id": category_id}, {"$set": update_dict})
    
    updated = await db.categories.find_one({"id": category_id}, {"_id": 0})
    if isinstance(updated.get("created_at"), str):
        updated["created_at"] = datetime.fromisoformat(updated["created_at"])
    
    return Category(**updated)

@api_router.delete("/admin/categories/{category_id}")
async def delete_category(category_id: str, admin: User = Depends(get_admin_user)):
    """Delete category (admin only)"""
    # Check if category has products
    products_count = await db.products.count_documents({"category": category_id})
    if products_count > 0:
        raise HTTPException(
            status_code=400, 
            detail=f"Cannot delete category. It has {products_count} product(s) associated with it."
        )
    
    result = await db.categories.delete_one({"id": category_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Category not found")
    
    return {"message": "Category deleted successfully"}

@api_router.patch("/admin/categories/{category_id}/status")
async def toggle_category_status(category_id: str, admin: User = Depends(get_admin_user)):
    """Toggle category active status (admin only)"""
    category = await db.categories.find_one({"id": category_id}, {"_id": 0})
    if not category:
        raise HTTPException(status_code=404, detail="Category not found")
    
    new_status = not category.get("is_active", True)
    await db.categories.update_one({"id": category_id}, {"$set": {"is_active": new_status}})
    
    return {
        "message": f"Category {'activated' if new_status else 'deactivated'}",
        "is_active": new_status
    }

app.include_router(api_router)

# Include extended routes
try:
    from routes_extended import extended_router
    app.include_router(extended_router)
except ImportError:
    pass

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["http://localhost:3000", "http://localhost:3001", "http://127.0.0.1:3001"],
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

# Custom validation error handler to return cleaner error messages
@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError):
    """Convert validation errors to simple error messages"""
    errors = exc.errors()
    if errors:
        error = errors[0]
        msg = error.get('msg', 'Validation error')
        loc = error.get('loc', [])
        ctx = error.get('ctx', {})
        if ctx.get('reason'):
            msg = ctx.get('reason')
        elif loc:
            msg = f"{' > '.join(map(str, loc))}: {msg}"
        return JSONResponse(
            status_code=422,
            content={"detail": msg}
        )
    return JSONResponse(
        status_code=422,
        content={"detail": "Validation error"}
    )

