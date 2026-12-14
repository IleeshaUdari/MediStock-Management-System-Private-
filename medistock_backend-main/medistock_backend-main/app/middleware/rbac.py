from fastapi import Depends, HTTPException, status

from app.core.deps import get_current_user
from app.models import User
from app.models.user_model import ROLE_ID_TO_NAME


def require_roles(*allowed_role_names: str):
    normalized_allowed = {name.lower() for name in allowed_role_names}

    async def _check(current_user: User = Depends(get_current_user)) -> User:
        role_name = ROLE_ID_TO_NAME.get(current_user.role_id)

        if role_name is None or role_name.lower() not in normalized_allowed:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You do not have permission to perform this action.",
            )

        return current_user

    return _check

require_admin = require_roles("admin")
require_pharmacy = require_roles("pharmacy")
require_customer = require_roles("customer")