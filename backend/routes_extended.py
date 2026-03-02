"""Extended API routes for new features"""
from fastapi import APIRouter, HTTPException, Depends
from typing import List, Optional
from datetime import datetime, timezone
from models_extended import *
from server import db, get_current_user, User
import random
import string

extended_router = APIRouter(prefix="/api")

# ==================== PRODUCT REVIEWS ====================

@extended_router.post("/reviews", response_model=Review)
async def create_review(review_create: ReviewCreate, current_user: User = Depends(get_current_user)):
    # Check if product exists
    product = await db.products.find_one({"id": review_create.product_id}, {"_id": 0})
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    
    # Check if user already reviewed
    existing = await db.reviews.find_one({
        "product_id": review_create.product_id,
        "user_id": current_user.id
    }, {"_id": 0})
    
    if existing:
        raise HTTPException(status_code=400, detail="You have already reviewed this product")
    
    review = Review(
        **review_create.model_dump(),
        user_id=current_user.id,
        user_name=current_user.name
    )
    
    review_dict = review.model_dump()
    review_dict["created_at"] = review_dict["created_at"].isoformat()
    await db.reviews.insert_one(review_dict)
    
    return review

@extended_router.get("/products/{product_id}/reviews", response_model=List[Review])
async def get_product_reviews(product_id: str):
    reviews = await db.reviews.find({"product_id": product_id}, {"_id": 0}).to_list(1000)
    for r in reviews:
        if isinstance(r["created_at"], str):
            r["created_at"] = datetime.fromisoformat(r["created_at"])
    return reviews

@extended_router.get("/products/{product_id}/rating")
async def get_product_rating(product_id: str):
    reviews = await db.reviews.find({"product_id": product_id}, {"_id": 0}).to_list(1000)
    if not reviews:
        return {"average_rating": 0, "total_reviews": 0}
    
    total = sum(r["rating"] for r in reviews)
    avg = total / len(reviews)
    return {"average_rating": round(avg, 1), "total_reviews": len(reviews)}

# ==================== WISHLIST ====================

@extended_router.post("/wishlist/{product_id}")
async def add_to_wishlist(product_id: str, current_user: User = Depends(get_current_user)):
    # Check if product exists
    product = await db.products.find_one({"id": product_id}, {"_id": 0})
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    
    # Check if already in wishlist
    existing = await db.wishlist.find_one({
        "user_id": current_user.id,
        "product_id": product_id
    }, {"_id": 0})
    
    if existing:
        raise HTTPException(status_code=400, detail="Already in wishlist")
    
    wishlist_item = WishlistItem(user_id=current_user.id, product_id=product_id)
    item_dict = wishlist_item.model_dump()
    item_dict["added_at"] = item_dict["added_at"].isoformat()
    await db.wishlist.insert_one(item_dict)
    
    return {"message": "Added to wishlist"}

@extended_router.get("/wishlist")
async def get_wishlist(current_user: User = Depends(get_current_user)):
    wishlist_items = await db.wishlist.find({"user_id": current_user.id}, {"_id": 0}).to_list(1000)
    
    # Get product details
    product_ids = [item["product_id"] for item in wishlist_items]
    products = await db.products.find({"id": {"$in": product_ids}}, {"_id": 0}).to_list(1000)
    
    return products

@extended_router.delete("/wishlist/{product_id}")
async def remove_from_wishlist(product_id: str, current_user: User = Depends(get_current_user)):
    result = await db.wishlist.delete_one({
        "user_id": current_user.id,
        "product_id": product_id
    })
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Not in wishlist")
    return {"message": "Removed from wishlist"}

# ==================== DELIVERY ADDRESSES ====================

@extended_router.post("/addresses", response_model=Address)
async def create_address(address_create: AddressCreate, current_user: User = Depends(get_current_user)):
    # If this is default, unset others
    if address_create.is_default:
        await db.addresses.update_many(
            {"user_id": current_user.id},
            {"$set": {"is_default": False}}
        )
    
    address = Address(**address_create.model_dump(), user_id=current_user.id)
    address_dict = address.model_dump()
    address_dict["created_at"] = address_dict["created_at"].isoformat()
    await db.addresses.insert_one(address_dict)
    
    return address

@extended_router.get("/addresses", response_model=List[Address])
async def get_addresses(current_user: User = Depends(get_current_user)):
    addresses = await db.addresses.find({"user_id": current_user.id}, {"_id": 0}).to_list(1000)
    for a in addresses:
        if isinstance(a["created_at"], str):
            a["created_at"] = datetime.fromisoformat(a["created_at"])
    return addresses

@extended_router.put("/addresses/{address_id}", response_model=Address)
async def update_address(address_id: str, address_update: AddressCreate, current_user: User = Depends(get_current_user)):
    existing = await db.addresses.find_one({"id": address_id, "user_id": current_user.id}, {"_id": 0})
    if not existing:
        raise HTTPException(status_code=404, detail="Address not found")
    
    if address_update.is_default:
        await db.addresses.update_many(
            {"user_id": current_user.id, "id": {"$ne": address_id}},
            {"$set": {"is_default": False}}
        )
    
    update_dict = address_update.model_dump()
    await db.addresses.update_one({"id": address_id}, {"$set": update_dict})
    
    updated = await db.addresses.find_one({"id": address_id}, {"_id": 0})
    if isinstance(updated["created_at"], str):
        updated["created_at"] = datetime.fromisoformat(updated["created_at"])
    return Address(**updated)

@extended_router.delete("/addresses/{address_id}")
async def delete_address(address_id: str, current_user: User = Depends(get_current_user)):
    result = await db.addresses.delete_one({"id": address_id, "user_id": current_user.id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Address not found")
    return {"message": "Address deleted"}

# ==================== COUPONS ====================

@extended_router.post("/admin/coupons", response_model=Coupon)
async def create_coupon(coupon_create: CouponCreate, current_user: User = Depends(get_current_user)):
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    
    # Check if code exists
    existing = await db.coupons.find_one({"code": coupon_create.code.upper()}, {"_id": 0})
    if existing:
        raise HTTPException(status_code=400, detail="Coupon code already exists")
    
    coupon = Coupon(**coupon_create.model_dump())
    coupon_dict = coupon.model_dump()
    coupon_dict["code"] = coupon_dict["code"].upper()
    coupon_dict["created_at"] = coupon_dict["created_at"].isoformat()
    coupon_dict["valid_from"] = coupon_dict["valid_from"].isoformat()
    coupon_dict["valid_until"] = coupon_dict["valid_until"].isoformat()
    await db.coupons.insert_one(coupon_dict)
    
    return coupon

@extended_router.post("/coupons/apply")
async def apply_coupon(coupon_apply: CouponApply, current_user: User = Depends(get_current_user)):
    coupon = await db.coupons.find_one({"code": coupon_apply.code.upper()}, {"_id": 0})
    if not coupon:
        raise HTTPException(status_code=404, detail="Invalid coupon code")
    
    # Check validity
    now = datetime.now(timezone.utc)
    valid_from = datetime.fromisoformat(coupon["valid_from"]) if isinstance(coupon["valid_from"], str) else coupon["valid_from"]
    valid_until = datetime.fromisoformat(coupon["valid_until"]) if isinstance(coupon["valid_until"], str) else coupon["valid_until"]
    
    if not coupon["is_active"]:
        raise HTTPException(status_code=400, detail="Coupon is inactive")
    if now < valid_from:
        raise HTTPException(status_code=400, detail="Coupon not yet valid")
    if now > valid_until:
        raise HTTPException(status_code=400, detail="Coupon expired")
    if coupon["used_count"] >= coupon["usage_limit"]:
        raise HTTPException(status_code=400, detail="Coupon usage limit reached")
    if coupon_apply.order_total < coupon["min_order_value"]:
        raise HTTPException(status_code=400, detail=f"Minimum order value ₹{coupon['min_order_value']} required")
    
    # Calculate discount
    if coupon["discount_type"] == "percentage":
        discount = (coupon_apply.order_total * coupon["discount_value"]) / 100
        if coupon["max_discount"]:
            discount = min(discount, coupon["max_discount"])
    else:
        discount = coupon["discount_value"]
    
    final_total = max(0, coupon_apply.order_total - discount)
    
    return {
        "discount": round(discount, 2),
        "final_total": round(final_total, 2),
        "coupon_id": coupon["id"]
    }

@extended_router.get("/admin/coupons", response_model=List[Coupon])
async def get_all_coupons(current_user: User = Depends(get_current_user)):
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    
    coupons = await db.coupons.find({}, {"_id": 0}).to_list(1000)
    for c in coupons:
        for field in ["created_at", "valid_from", "valid_until"]:
            if isinstance(c[field], str):
                c[field] = datetime.fromisoformat(c[field])
    return coupons

# ==================== PRODUCT SEARCH ====================

@extended_router.get("/products/search/{query}")
async def search_products(query: str):
    products = await db.products.find({
        "$or": [
            {"name": {"$regex": query, "$options": "i"}},
            {"description": {"$regex": query, "$options": "i"}},
            {"category": {"$regex": query, "$options": "i"}}
        ],
        "is_active": True
    }, {"_id": 0}).to_list(100)
    
    for p in products:
        if isinstance(p["created_at"], str):
            p["created_at"] = datetime.fromisoformat(p["created_at"])
    return products

# ==================== REFERRAL PROGRAM ====================

@extended_router.get("/referral/code")
async def get_referral_code(current_user: User = Depends(get_current_user)):
    # Generate or get existing code
    code = f"{current_user.name[:3].upper()}{''.join(random.choices(string.ascii_uppercase + string.digits, k=6))}"
    return {"referral_code": code, "reward_amount": 50}

@extended_router.post("/referral/apply")
async def apply_referral(referral_code: str, current_user: User = Depends(get_current_user)):
    # Record referral
    referral = Referral(
        referrer_id="system",  # Will be updated when code is validated
        referrer_code=referral_code,
        referred_email=current_user.email,
        referred_id=current_user.id
    )
    
    referral_dict = referral.model_dump()
    referral_dict["created_at"] = referral_dict["created_at"].isoformat()
    await db.referrals.insert_one(referral_dict)
    
    return {"message": "Referral applied! Reward will be credited after first order"}

# ==================== NOTIFICATIONS ====================

@extended_router.get("/notifications", response_model=List[Notification])
async def get_notifications(current_user: User = Depends(get_current_user)):
    notifications = await db.notifications.find(
        {"user_id": current_user.id},
        {"_id": 0}
    ).sort("created_at", -1).limit(50).to_list(50)
    
    for n in notifications:
        if isinstance(n["created_at"], str):
            n["created_at"] = datetime.fromisoformat(n["created_at"])
    return notifications

@extended_router.patch("/notifications/{notification_id}/read")
async def mark_notification_read(notification_id: str, current_user: User = Depends(get_current_user)):
    result = await db.notifications.update_one(
        {"id": notification_id, "user_id": current_user.id},
        {"$set": {"is_read": True}}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Notification not found")
    return {"message": "Marked as read"}

# ==================== ORDER TRACKING ====================

@extended_router.get("/orders/{order_id}/tracking")
async def get_order_tracking(order_id: str, current_user: User = Depends(get_current_user)):
    order = await db.orders.find_one({"id": order_id}, {"_id": 0})
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    if order["user_id"] != current_user.id and current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Access denied")
    
    tracking = await db.order_tracking.find({"order_id": order_id}, {"_id": 0}).sort("timestamp", 1).to_list(100)
    for t in tracking:
        if isinstance(t["timestamp"], str):
            t["timestamp"] = datetime.fromisoformat(t["timestamp"])
    return tracking

# ==================== ANALYTICS ====================

@extended_router.get("/admin/analytics")
async def get_analytics(current_user: User = Depends(get_current_user)):
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    
    # Get orders by status
    orders = await db.orders.find({}, {"_id": 0}).to_list(10000)
    
    # Revenue by month (last 6 months)
    monthly_revenue = {}
    for order in orders:
        if order.get("payment_status") == "completed":
            created_at = datetime.fromisoformat(order["created_at"]) if isinstance(order["created_at"], str) else order["created_at"]
            month_key = created_at.strftime("%Y-%m")
            monthly_revenue[month_key] = monthly_revenue.get(month_key, 0) + order["total_amount"]
    
    # Top products
    product_sales = {}
    for order in orders:
        for item in order["items"]:
            product_sales[item["product_name"]] = product_sales.get(item["product_name"], 0) + item["quantity"]
    
    top_products = sorted(product_sales.items(), key=lambda x: x[1], reverse=True)[:5]
    
    return {
        "monthly_revenue": monthly_revenue,
        "top_products": [{"name": p[0], "quantity": p[1]} for p in top_products],
        "total_orders": len(orders),
        "total_revenue": sum(o["total_amount"] for o in orders if o.get("payment_status") == "completed")
    }
