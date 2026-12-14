from typing import Optional
from fastapi import APIRouter, Depends, File, UploadFile
from starlette.exceptions import HTTPException
from starlette import status
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.deps import get_current_user
from app.core.envelop import EnvelopeRoute
from app.database import get_db
from app.exceptions.user_exceptions import *
from app.models import User
from app.schemas import UserCreate, UserPatch, UserProfileSelfPatch,  UserPasswordPatch,  UserResponse,  UserRolePatch,  UserStatusPatch,  UserUpdate

from app.services.user_service import UserService

router = APIRouter(prefix="/api/v1/users",tags=["Users"],route_class=EnvelopeRoute)

@router.get("/me", response_model=UserResponse, status_code=status.HTTP_200_OK)
async def get_my_profile( current_user: User = Depends(get_current_user)):
    return current_user

@router.post("/me/avatar", response_model=UserResponse,status_code=status.HTTP_200_OK)
async def upload_my_avatar( file: UploadFile = File(...),  current_user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    try:
        return await UserService.upload_avatar(current_user.id, file, db)

    except InvalidFileException as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))

@router.delete("/me/avatar", response_model=UserResponse, status_code=status.HTTP_200_OK)
async def remove_my_avatar( current_user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    try:
        return await UserService.remove_avatar(current_user.id, db)

    except UserNotFoundException as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))

@router.patch("/me", response_model=UserResponse, status_code=status.HTTP_200_OK)
async def update_my_profile( user: UserProfileSelfPatch, current_user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    try:
        return await UserService.patch_user(current_user.id, user, db)

    except UserNotFoundException as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))

    except (DuplicateEmailException, DuplicateNicException) as e:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail=str(e))

@router.post("/me/change-password", response_model=UserResponse, status_code=status.HTTP_200_OK)
async def change_my_password( data: UserPasswordPatch, current_user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    try:
        return await UserService.change_password(current_user.id, data, db)

    except UserNotFoundException as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))

    except IncorrectPasswordException as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))

@router.post( "",response_model=UserResponse, status_code=status.HTTP_201_CREATED)
async def create_user( user: UserCreate, db: AsyncSession = Depends(get_db)):
    try:
        return await UserService.create_user(user, db)

    except DuplicateEmailException as e:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail=str(e))

    except DuplicateNicException as e:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail=str(e))

@router.get("/{user_id}",response_model=UserResponse, status_code=status.HTTP_200_OK)
async def get_user( user_id: int, db: AsyncSession = Depends(get_db)):
    try:
        return await UserService.get_by_id(user_id, db)

    except UserNotFoundException as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))

@router.get("", response_model=list[UserResponse],status_code=status.HTTP_200_OK)
async def get_users(
    offset: int = 0, limit: int = 10,
    search: Optional[str] = None,
    status: Optional[str] = None,
    role_id: Optional[int] = None,
    db: AsyncSession = Depends(get_db),
):
    return await UserService.get_all(offset, limit, db, search, status, role_id)

@router.put("/{user_id}", response_model=UserResponse, status_code=status.HTTP_200_OK,)
async def update_user( user_id: int, user: UserUpdate, db: AsyncSession = Depends(get_db)):
    try:
        return await UserService.update_user( user_id,user,db)

    except UserNotFoundException as e:
        raise HTTPException(status_code=404, detail=str(e))

    except (DuplicateEmailException, DuplicateNicException) as e:
        raise HTTPException(status_code=409, detail=str(e))

@router.patch("/{user_id}", response_model=UserResponse, status_code=status.HTTP_200_OK)
async def patch_user(  user_id: int, user: UserPatch, db: AsyncSession = Depends(get_db)):
    try:
        return await UserService.patch_user( user_id,user, db )

    except UserNotFoundException as e:
        raise HTTPException(status_code=404, detail=str(e))

    except (DuplicateEmailException, DuplicateNicException) as e:
        raise HTTPException(status_code=409, detail=str(e))

@router.patch("/{user_id}/password", response_model=UserResponse, status_code=status.HTTP_200_OK)
async def change_password( user_id: int, data: UserPasswordPatch,db: AsyncSession = Depends(get_db)):
    try:
        return await UserService.change_password(user_id, data, db)

    except UserNotFoundException as e:
        raise HTTPException(status_code=404, detail=str(e))

    except IncorrectPasswordException as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.patch("/{user_id}/role", response_model=UserResponse, status_code=status.HTTP_200_OK)
async def update_role( user_id: int, data: UserRolePatch,  db: AsyncSession = Depends(get_db)):
    try:
        return await UserService.update_role(user_id,data,db)

    except UserNotFoundException as e:
        raise HTTPException(status_code=404, detail=str(e))

@router.patch("/{user_id}/status", response_model=UserResponse, status_code=status.HTTP_200_OK)
async def update_status( user_id: int, data: UserStatusPatch, db: AsyncSession = Depends(get_db)):
    try:
        return await UserService.update_status(user_id, data, db)

    except UserNotFoundException as e:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=str(e))

    except InvalidStatusTransitionException as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))

@router.delete("/{user_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_user( user_id: int, db: AsyncSession = Depends(get_db)):
    try:
        await UserService.delete_user(user_id, db)

    except UserNotFoundException as e:
        raise HTTPException(status_code=404, detail=str(e))