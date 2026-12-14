from app.api.routers.auth_router import router as auth_router
from app.api.routers.role_router import router as role_router
from app.api.routers.user_router import router as user_router
from app.api.routers.role_router import router as role_router
from app.api.routers.medicine_router import router as medicine_router
from app.api.routers.wishlist_router import router as wishlist_router
from app.api.routers.cart_router import router as cart_router
from app.api.routers.contact_router import router as contact_router
from app.api.routers.pharmacy_router import router as pharmacy_router
from app.api.routers.order_router import router as order_router 
from app.api.routers.pharmacy_medicine_router import router as pharmacy_medicine_router

__all__ = ["auth_router","role_router","user_router", "medicine_router", "wishlist_router", "pharmacy_medicine_router"]