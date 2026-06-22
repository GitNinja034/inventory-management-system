from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import List
from decimal import Decimal

from .database import get_db
from . import models, schemas

router = APIRouter()

# ----------------- PRODUCTS ENDPOINTS -----------------

@router.get("/products", response_model=List[schemas.ProductResponse])
def get_products(db: Session = Depends(get_db)):
    # Equivalent to SELECT * FROM products ORDER BY id DESC;
    return db.query(models.Product).order_by(models.Product.id.desc()).all()

@router.get("/products/{product_id}", response_model=schemas.ProductResponse)
def get_product(product_id: int, db: Session = Depends(get_db)):
    product = db.query(models.Product).filter(models.Product.id == product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    return product

@router.post("/products", response_model=schemas.ProductResponse, status_code=status.HTTP_201_CREATED)
def create_product(product_in: schemas.ProductCreate, db: Session = Depends(get_db)):
    # Business Rule: Unique product SKU
    existing_product = db.query(models.Product).filter(models.Product.sku == product_in.sku.strip()).first()
    if existing_product:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, 
            detail=f"Product SKU '{product_in.sku}' already exists"
        )
    
    db_product = models.Product(
        sku=product_in.sku.strip(),
        name=product_in.name.strip(),
        description=product_in.description,
        price=product_in.price,
        stock=product_in.stock
    )
    db.add(db_product)
    db.commit()
    db.refresh(db_product)
    return db_product

@router.put("/products/{product_id}", response_model=schemas.ProductResponse)
def update_product(product_id: int, product_in: schemas.ProductUpdate, db: Session = Depends(get_db)):
    db_product = db.query(models.Product).filter(models.Product.id == product_id).first()
    if not db_product:
        raise HTTPException(status_code=404, detail="Product not found")
    
    update_data = product_in.dict(exclude_unset=True)
    
    # Business Rule: SKU must remain unique
    if "sku" in update_data:
        sku_val = update_data["sku"].strip()
        existing = db.query(models.Product).filter(models.Product.sku == sku_val, models.Product.id != product_id).first()
        if existing:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Product SKU '{sku_val}' already exists on another product"
            )
        update_data["sku"] = sku_val

    if "name" in update_data:
        update_data["name"] = update_data["name"].strip()

    for key, val in update_data.items():
        setattr(db_product, key, val)
        
    db.commit()
    db.refresh(db_product)
    return db_product

@router.delete("/products/{product_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_product(product_id: int, db: Session = Depends(get_db)):
    db_product = db.query(models.Product).filter(models.Product.id == product_id).first()
    if not db_product:
        raise HTTPException(status_code=404, detail="Product not found")
    
    # Check if product is referenced by any order items
    order_items_count = db.query(models.OrderItem).filter(models.OrderItem.product_id == product_id).count()
    if order_items_count > 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot delete product because it is referenced in existing orders"
        )
        
    db.delete(db_product)
    db.commit()
    return None


# ----------------- CUSTOMERS ENDPOINTS -----------------

@router.get("/customers", response_model=List[schemas.CustomerResponse])
def get_customers(db: Session = Depends(get_db)):
    return db.query(models.Customer).order_by(models.Customer.id.desc()).all()

@router.get("/customers/{customer_id}", response_model=schemas.CustomerResponse)
def get_customer(customer_id: int, db: Session = Depends(get_db)):
    customer = db.query(models.Customer).filter(models.Customer.id == customer_id).first()
    if not customer:
        raise HTTPException(status_code=404, detail="Customer not found")
    return customer

@router.post("/customers", response_model=schemas.CustomerResponse, status_code=status.HTTP_201_CREATED)
def create_customer(customer_in: schemas.CustomerCreate, db: Session = Depends(get_db)):
    # Business Rule: Unique Customer Email
    email_val = customer_in.email.strip().lower()
    existing = db.query(models.Customer).filter(models.Customer.email == email_val).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Customer with email '{customer_in.email}' already exists"
        )
        
    db_customer = models.Customer(
        name=customer_in.name.strip(),
        email=email_val,
        phone=customer_in.phone.strip() if customer_in.phone else None,
        address=customer_in.address.strip() if customer_in.address else None
    )
    db.add(db_customer)
    db.commit()
    db.refresh(db_customer)
    return db_customer

@router.put("/customers/{customer_id}", response_model=schemas.CustomerResponse)
def update_customer(customer_id: int, customer_in: schemas.CustomerUpdate, db: Session = Depends(get_db)):
    db_customer = db.query(models.Customer).filter(models.Customer.id == customer_id).first()
    if not db_customer:
        raise HTTPException(status_code=404, detail="Customer not found")
        
    update_data = customer_in.dict(exclude_unset=True)
    
    if "email" in update_data:
        email_val = update_data["email"].strip().lower()
        existing = db.query(models.Customer).filter(models.Customer.email == email_val, models.Customer.id != customer_id).first()
        if existing:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Customer with email '{email_val}' already exists"
            )
        update_data["email"] = email_val

    if "name" in update_data:
        update_data["name"] = update_data["name"].strip()

    for key, val in update_data.items():
        setattr(db_customer, key, val)
        
    db.commit()
    db.refresh(db_customer)
    return db_customer

@router.delete("/customers/{customer_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_customer(customer_id: int, db: Session = Depends(get_db)):
    db_customer = db.query(models.Customer).filter(models.Customer.id == customer_id).first()
    if not db_customer:
        raise HTTPException(status_code=404, detail="Customer not found")
        
    db.delete(db_customer)
    db.commit()
    return None


# ----------------- ORDERS ENDPOINTS -----------------

@router.get("/orders", response_model=List[schemas.OrderResponse])
def get_orders(db: Session = Depends(get_db)):
    orders = db.query(models.Order).order_by(models.Order.id.desc()).all()
    
    # Transform database entities into response schemas with loaded relationships
    res = []
    for order in orders:
        items_res = []
        for item in order.items:
            items_res.append(schemas.OrderItemResponse(
                id=item.id,
                product_id=item.product_id,
                product_sku=item.product.sku if item.product else "N/A",
                product_name=item.product.name if item.product else "Deleted Product",
                quantity=item.quantity,
                price_at_purchase=item.price_at_purchase
            ))
        res.append(schemas.OrderResponse(
            id=order.id,
            customer_id=order.customer_id,
            customer_name=order.customer.name if order.customer else "Deleted Customer",
            customer_email=order.customer.email if order.customer else "N/A",
            status=order.status,
            total_amount=order.total_amount,
            created_at=order.created_at,
            items=items_res
        ))
    return res

@router.get("/orders/{order_id}", response_model=schemas.OrderResponse)
def get_order(order_id: int, db: Session = Depends(get_db)):
    order = db.query(models.Order).filter(models.Order.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
        
    items_res = []
    for item in order.items:
        items_res.append(schemas.OrderItemResponse(
            id=item.id,
            product_id=item.product_id,
            product_sku=item.product.sku if item.product else "N/A",
            product_name=item.product.name if item.product else "Deleted Product",
            quantity=item.quantity,
            price_at_purchase=item.price_at_purchase
        ))
    return schemas.OrderResponse(
        id=order.id,
        customer_id=order.customer_id,
        customer_name=order.customer.name,
        customer_email=order.customer.email,
        status=order.status,
        total_amount=order.total_amount,
        created_at=order.created_at,
        items=items_res
    )

@router.post("/orders", response_model=schemas.OrderResponse, status_code=status.HTTP_201_CREATED)
def create_order(order_in: schemas.OrderCreate, db: Session = Depends(get_db)):
    # 1. Verify customer exists
    customer = db.query(models.Customer).filter(models.Customer.id == order_in.customer_id).first()
    if not customer:
        raise HTTPException(status_code=404, detail="Customer not found")
        
    # We execute this inside a transaction block. If any step fails, we rollback.
    try:
        total_amount = Decimal("0.00")
        db_items = []
        
        # 2. Iterate and validate each item in the order request
        for item in order_in.items:
            product = db.query(models.Product).filter(models.Product.id == item.product_id).first()
            if not product:
                raise HTTPException(status_code=404, detail=f"Product with ID {item.product_id} not found")
            
            # Business Rule: Inventory validation
            if product.stock < item.quantity:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail=f"Insufficient inventory for product '{product.name}' (SKU: {product.sku}). Requested: {item.quantity}, Available: {product.stock}"
                )
                
            # Business Rule: Automatic stock reduction
            product.stock -= item.quantity
            
            # Calculate price
            item_total = Decimal(str(product.price)) * item.quantity
            total_amount += item_total
            
            # Create the order item DB model
            db_item = models.OrderItem(
                product_id=product.id,
                quantity=item.quantity,
                price_at_purchase=product.price
            )
            db_items.append((db_item, product)) # save tuples to append IDs after order creation
            
        # 3. Create the parent Order record
        db_order = models.Order(
            customer_id=customer.id,
            status="completed", # Default to completed since stock is checked and reduced
            total_amount=total_amount
        )
        db.add(db_order)
        db.flush() # Flush to generate the order ID
        
        # 4. Associate and save OrderItems
        final_items_res = []
        for db_item, product in db_items:
            db_item.order_id = db_order.id
            db.add(db_item)
            db.flush()
            final_items_res.append(schemas.OrderItemResponse(
                id=db_item.id,
                product_id=db_item.product_id,
                product_sku=product.sku,
                product_name=product.name,
                quantity=db_item.quantity,
                price_at_purchase=db_item.price_at_purchase
            ))
            
        db.commit()
        db.refresh(db_order)
        
        return schemas.OrderResponse(
            id=db_order.id,
            customer_id=db_order.customer_id,
            customer_name=customer.name,
            customer_email=customer.email,
            status=db_order.status,
            total_amount=db_order.total_amount,
            created_at=db_order.created_at,
            items=final_items_res
        )
        
    except HTTPException:
        # Re-raise HTTP exceptions directly
        db.rollback()
        raise
    except Exception as e:
        # Rollback database changes on any other unexpected DB exceptions
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to place order: {str(e)}"
        )

@router.put("/orders/{order_id}/status", response_model=schemas.OrderResponse)
def update_order_status(order_id: int, status_in: str, db: Session = Depends(get_db)):
    # Validate target status
    status_in = status_in.lower().strip()
    if status_in not in ["completed", "cancelled"]:
        raise HTTPException(status_code=400, detail="Invalid status. Must be 'completed' or 'cancelled'.")
        
    db_order = db.query(models.Order).filter(models.Order.id == order_id).first()
    if not db_order:
        raise HTTPException(status_code=404, detail="Order not found")
        
    if db_order.status == status_in:
        return get_order(order_id, db)
        
    try:
        # If transitioning to cancelled, restore product stock
        if status_in == "cancelled" and db_order.status == "completed":
            for item in db_order.items:
                product = db.query(models.Product).filter(models.Product.id == item.product_id).first()
                if product:
                    product.stock += item.quantity
                    
        # If transitioning from cancelled back to completed, check inventory first
        elif status_in == "completed" and db_order.status == "cancelled":
            for item in db_order.items:
                product = db.query(models.Product).filter(models.Product.id == item.product_id).first()
                if not product or product.stock < item.quantity:
                    raise HTTPException(
                        status_code=status.HTTP_400_BAD_REQUEST,
                        detail=f"Cannot reinstate order. Insufficient stock for product '{product.name if product else 'N/A'}'"
                    )
                product.stock -= item.quantity
                
        db_order.status = status_in
        db.commit()
        return get_order(order_id, db)
    except HTTPException:
        db.rollback()
        raise
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))


# ----------------- DASHBOARD ENDPOINTS -----------------

@router.get("/dashboard", response_model=schemas.DashboardStats)
def get_dashboard_stats(db: Session = Depends(get_db)):
    total_products = db.query(models.Product).count()
    total_customers = db.query(models.Customer).count()
    
    # Only count active, non-cancelled orders for total count
    total_orders = db.query(models.Order).filter(models.Order.status != "cancelled").count()
    
    # Sum revenue from completed orders
    revenue_query = db.query(func.sum(models.Order.total_amount)).filter(models.Order.status == "completed").scalar()
    total_revenue = Decimal(str(revenue_query)) if revenue_query else Decimal("0.00")
    
    # Low stock items defined as stock < 5
    low_stock_products_count = db.query(models.Product).filter(models.Product.stock < 5).count()
    
    # Fetch 5 most recent orders
    recent_orders_db = db.query(models.Order).order_by(models.Order.id.desc()).limit(5).all()
    
    recent_orders = []
    for order in recent_orders_db:
        items_res = []
        for item in order.items:
            items_res.append(schemas.OrderItemResponse(
                id=item.id,
                product_id=item.product_id,
                product_sku=item.product.sku if item.product else "N/A",
                product_name=item.product.name if item.product else "Deleted Product",
                quantity=item.quantity,
                price_at_purchase=item.price_at_purchase
            ))
        recent_orders.append(schemas.OrderResponse(
            id=order.id,
            customer_id=order.customer_id,
            customer_name=order.customer.name if order.customer else "Deleted Customer",
            customer_email=order.customer.email if order.customer else "N/A",
            status=order.status,
            total_amount=order.total_amount,
            created_at=order.created_at,
            items=items_res
        ))
        
    return schemas.DashboardStats(
        total_products=total_products,
        total_customers=total_customers,
        total_orders=total_orders,
        total_revenue=total_revenue,
        low_stock_products_count=low_stock_products_count,
        recent_orders=recent_orders
    )
