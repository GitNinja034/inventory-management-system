from pydantic import BaseModel, EmailStr, Field, condecimal, conint
from typing import List, Optional
from decimal import Decimal
from datetime import datetime

# ----------------- PRODUCT SCHEMAS -----------------


class ProductBase(BaseModel):
    sku: str = Field(..., max_length=50, description="Unique product stock keeping unit")
    name: str = Field(..., max_length=100)
    description: Optional[str] = None
    price: Decimal = Field(..., gt=0, max_digits=10, decimal_places=2)
    stock: int = Field(..., ge=0)

class ProductCreate(ProductBase):
    pass

class ProductUpdate(BaseModel):
    sku: Optional[str] = Field(None, max_length=50)
    name: Optional[str] = Field(None, max_length=100)
    description: Optional[str] = None
    price: Optional[Decimal] = Field(None, gt=0)
    stock: Optional[int] = Field(None, ge=0)

class ProductResponse(ProductBase):
    id: int
    created_at: datetime
    updated_at: Optional[datetime] = None

    class Config:
        # from_attributes=True enables Pydantic to read SQLAlchemy model attributes directly
        from_attributes = True


# ----------------- CUSTOMER SCHEMAS -----------------

class CustomerBase(BaseModel):
    name: str = Field(..., max_length=100)
    email: str = Field(..., description="Unique customer email address")
    phone: Optional[str] = Field(None, max_length=20)
    address: Optional[str] = None

class CustomerCreate(CustomerBase):
    pass

class CustomerUpdate(BaseModel):
    name: Optional[str] = Field(None, max_length=100)
    email: Optional[str] = None
    phone: Optional[str] = Field(None, max_length=20)
    address: Optional[str] = None

class CustomerResponse(CustomerBase):
    id: int
    created_at: datetime
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True


# ----------------- ORDER ITEM SCHEMAS -----------------

class OrderItemCreate(BaseModel):
    product_id: int
    quantity: int = Field(..., gt=0, description="Quantity must be greater than zero")

class OrderItemResponse(BaseModel):
    id: int
    product_id: int
    product_sku: Optional[str] = None
    product_name: Optional[str] = None
    quantity: int
    price_at_purchase: Decimal

    class Config:
        from_attributes = True


# ----------------- ORDER SCHEMAS -----------------

class OrderCreate(BaseModel):
    customer_id: int
    items: List[OrderItemCreate] = Field(..., min_length=1, description="Order must contain at least one item")

class OrderResponse(BaseModel):
    id: int
    customer_id: int
    customer_name: Optional[str] = None
    customer_email: Optional[str] = None
    status: str
    total_amount: Decimal
    created_at: datetime
    items: List[OrderItemResponse]

    class Config:
        from_attributes = True


# ----------------- DASHBOARD SCHEMAS -----------------

class DashboardStats(BaseModel):
    total_products: int
    total_customers: int
    total_orders: int
    total_revenue: Decimal
    low_stock_products_count: int
    recent_orders: List[OrderResponse]
