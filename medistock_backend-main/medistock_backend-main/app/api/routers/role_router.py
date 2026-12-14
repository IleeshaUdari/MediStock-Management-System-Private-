from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.deps import require_admin
from app.core.envelop import EnvelopeRoute
from app.database import get_db
from app.exceptions import (DuplicateRoleException,RoleAlreadyDeletedExceptions,RoleNotFoundException)
from app.models import User
from app.schemas import RoleCreate, RoleListResponse, RoleResponse, RoleUpdate
from app.services.role_service import RoleService


router = APIRouter(prefix="/api/v1/roles",tags=["Roles"],route_class=EnvelopeRoute,dependencies=[Depends(require_admin)])


@router.post("",response_model=RoleResponse,status_code=status.HTTP_201_CREATED)

async def create_role(role: RoleCreate,db: AsyncSession = Depends(get_db),current_user: User = Depends(require_admin),):
    try:
        return await RoleService.create_role(role, db)

    except DuplicateRoleException as e:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT,detail=str(e),)


@router.get("",response_model=RoleListResponse,status_code=status.HTTP_200_OK)

async def get_roles(
    page: int = 1,
    page_size: int = 20,
    search: str | None = None,
    include_deleted: bool = False,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(require_admin)):
    roles, total = await RoleService.get_all_roles(session=db,page=page,page_size=page_size,search=search,include_deleted=include_deleted,)

    return RoleListResponse(roles=roles,total=total)


@router.get("/{role_id}",response_model=RoleResponse,status_code=status.HTTP_200_OK)

async def get_role(role_id: int,db: AsyncSession = Depends(get_db),current_user: User = Depends(require_admin)):

    try:
        return await RoleService.get_by_id(role_id=role_id,session=db)

    except RoleNotFoundException as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND,detail=str(e))


@router.put("/{role_id}",response_model=RoleResponse,status_code=status.HTTP_200_OK,)

async def update_role(role_id: int,role: RoleUpdate,db: AsyncSession = Depends(get_db),current_user: User = Depends(require_admin),):
    try:
        return await RoleService.update_role(role_id=role_id,role_data=role,session=db)

    except RoleNotFoundException as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND,detail=str(e))

    except DuplicateRoleException as e:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT,detail=str(e))


@router.delete("/{role_id}",status_code=status.HTTP_204_NO_CONTENT)

async def delete_role(role_id: int,db: AsyncSession = Depends(get_db),current_user: User = Depends(require_admin),):
    try:
        await RoleService.delete_role(role_id=role_id,session=db)

    except RoleNotFoundException as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND,detail=str(e))

    except RoleAlreadyDeletedExceptions as e:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT,detail=str(e))

    return None