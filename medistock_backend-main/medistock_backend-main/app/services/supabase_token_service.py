import time
from typing import Any
import httpx
from jose import jwt as jose_jwt, JWTError
from app.core.settings import settings
from app.exceptions import InvalidCredentialsException

_JWKS_CACHE_TTL_SECONDS = 60 * 60
_jwks_cache: dict[str, Any] = {"keys": None, "fetched_at": 0.0}


def _jwks_url() -> str:
    return f"{settings.SUPABASE_URL.rstrip('/')}/auth/v1/.well-known/jwks.json"


async def _get_jwks() -> dict:
    now = time.monotonic()

    if _jwks_cache["keys"] is not None and (now - _jwks_cache["fetched_at"]) < _JWKS_CACHE_TTL_SECONDS:
        return _jwks_cache["keys"]

    async with httpx.AsyncClient(timeout=10) as client:
        response = await client.get(_jwks_url())
        response.raise_for_status()
        jwks = response.json()

    _jwks_cache["keys"] = jwks
    _jwks_cache["fetched_at"] = now

    return jwks


async def verify_supabase_access_token(token: str) -> dict:
    try:
        unverified_header = jose_jwt.get_unverified_header(token)
    except JWTError:
        raise InvalidCredentialsException("Invalid or expired Google sign-in session.")

    kid = unverified_header.get("kid")

    jwks = await _get_jwks()
    matching_key = next((k for k in jwks.get("keys", []) if k.get("kid") == kid), None)

    if matching_key is None:
        _jwks_cache["keys"] = None
        jwks = await _get_jwks()
        matching_key = next((k for k in jwks.get("keys", []) if k.get("kid") == kid), None)

    if matching_key is None:
        raise InvalidCredentialsException("Invalid or expired Google sign-in session.")

    try:
        claims = jose_jwt.decode(
            token,
            matching_key,
            algorithms=[matching_key.get("alg", "ES256")],
            audience="authenticated",
        )
    except JWTError:
        raise InvalidCredentialsException("Invalid or expired Google sign-in session.")

    return claims
