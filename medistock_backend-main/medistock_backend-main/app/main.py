from pathlib import Path
from fastapi import FastAPI, Request, status
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles
from starlette.exceptions import HTTPException as StarletteHTTPException
from app.api.routers import user_router, auth_router, role_router,wishlist_router,cart_router,medicine_router,contact_router,pharmacy_router, order_router
from app.api.routers import (
    user_router,
    auth_router,
    role_router,
    wishlist_router,
    medicine_router,
    pharmacy_medicine_router)
from app.core.settings import settings
from app.database import create_table

STATUS_TO_CODE = {
    400: "VALIDATION_ERROR",
    401: "UNAUTHORIZED",
    403: "FORBIDDEN",
    404: "NOT_FOUND",
    409: "CONFLICT",
    422: "VALIDATION_ERROR",
    429: "RATE_LIMITED",
}

app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    debug=settings.DEBUG,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

Path(settings.UPLOAD_DIR).mkdir(parents=True, exist_ok=True)
app.mount(settings.UPLOAD_BASE_URL, StaticFiles(directory=settings.UPLOAD_DIR), name="uploads")

app.include_router(user_router)
app.include_router(auth_router)
app.include_router(role_router)
app.include_router(medicine_router)
app.include_router(pharmacy_medicine_router)
app.include_router(wishlist_router)
app.include_router(cart_router)
app.include_router(contact_router)
app.include_router(pharmacy_router)
app.include_router(order_router)


def error_response(status_code: int, message: str, details=None) -> JSONResponse:
    return JSONResponse(
        status_code=status_code,
        content={
            "success": False,
            "error": {
                "code": STATUS_TO_CODE.get(status_code, "SERVER_ERROR"),
                "message": message,
                "details": details,
            },
        },
    )


@app.exception_handler(StarletteHTTPException)
async def http_exception_handler(request: Request, exc: StarletteHTTPException):
    return error_response(exc.status_code, str(exc.detail))


@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError):
    details: dict[str, list[str]] = {}

    for error in exc.errors():
        field = ".".join(str(part) for part in error["loc"] if part != "body")
        details.setdefault(field or "body", []).append(error["msg"])

    return error_response(status.HTTP_422_UNPROCESSABLE_ENTITY, "Validation failed.", details)


@app.exception_handler(Exception)
async def unhandled_exception_handler(request: Request, exc: Exception):
    return error_response(status.HTTP_500_INTERNAL_SERVER_ERROR, "An unexpected error occurred.")


@app.on_event("startup")
async def on_startup():
    await create_table()


@app.get("/health")
async def health_check():
    return {"status": "ok", "app": settings.APP_NAME, "version": settings.APP_VERSION}
