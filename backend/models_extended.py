"""Extended models for new features"""
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
from datetime import datetime, timezone
import uuid

# ==================== PRODUCT REVIEWS ====================

class ReviewCreate(BaseModel):
    product_id: str
    rating: int = Field(ge=1, le=5)
    comment: Optional[str] = None

class Review(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    product_id: str
    user_id: str
    user_name: str
    rating: int
    comment: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

# ==================== WISHLIST ====================

class WishlistItem(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    product_id: str
    added_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

# ==================== DELIVERY ADDRESSES ====================

class AddressCreate(BaseModel):
    label: str  # Home, Office, etc.
    full_address: str
    city: str
    state: str
    pincode: str
    phone: str
    is_default: bool = False

class Address(AddressCreate):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

# ==================== COUPONS ====================

class CouponCreate(BaseModel):
    code: str
    discount_type: str  # percentage or fixed
    discount_value: float
    min_order_value: float = 0
    max_discount: Optional[float] = None
    valid_from: datetime
    valid_until: datetime
    usage_limit: int = 1
    is_active: bool = True

class Coupon(CouponCreate):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    used_count: int = 0
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class CouponApply(BaseModel):
    code: str
    order_total: float

# ==================== PRODUCT VARIANTS ====================

class ProductVariant(BaseModel):
    size: str  # 500ml, 1L, 2L
    price: float
    stock: int

class ProductWithVariants(BaseModel):
    name: str
    description: str
    category: str
    image_url: Optional[str] = None
    variants: List[ProductVariant]
    is_active: bool = True

# ==================== REFERRAL PROGRAM ====================

class Referral(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    referrer_id: str
    referrer_code: str
    referred_email: str
    referred_id: Optional[str] = None
    status: str = "pending"  # pending, completed
    reward_amount: float = 50.0
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

# ==================== ORDER TRACKING ====================

class OrderTracking(BaseModel):
    order_id: str
    status: str
    message: str
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

# ==================== NOTIFICATIONS ====================

class Notification(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    title: str
    message: str
    type: str  # order, subscription, promotion
    is_read: bool = False
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
