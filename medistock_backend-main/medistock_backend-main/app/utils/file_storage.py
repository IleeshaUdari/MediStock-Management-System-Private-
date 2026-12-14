import uuid
from pathlib import Path

from fastapi import UploadFile

from app.core.settings import settings
from app.exceptions.user_exceptions import InvalidFileException

ALLOWED_AVATAR_TYPES = {"image/jpeg", "image/png", "image/webp"}
ALLOWED_AVATAR_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp"}


def _avatar_dir() -> Path:
    path = Path(settings.UPLOAD_DIR) / "avatars"
    path.mkdir(parents=True, exist_ok=True)
    return path


async def save_avatar_file(user_id: int, upload_file: UploadFile) -> str:
    extension = Path(upload_file.filename or "").suffix.lower()

    if upload_file.content_type not in ALLOWED_AVATAR_TYPES or extension not in ALLOWED_AVATAR_EXTENSIONS:
        raise InvalidFileException("Only JPG, PNG or WEBP images are allowed.")

    contents = await upload_file.read()
    max_bytes = settings.MAX_AVATAR_SIZE_MB * 1024 * 1024

    if len(contents) > max_bytes:
        raise InvalidFileException(f"Image must be smaller than {settings.MAX_AVATAR_SIZE_MB}MB.")

    filename = f"user-{user_id}-{uuid.uuid4().hex}{extension}"
    destination = _avatar_dir() / filename
    destination.write_bytes(contents)

    return f"{settings.UPLOAD_BASE_URL}/avatars/{filename}"


def _pharmacy_docs_dir() -> Path:
    path = Path(settings.UPLOAD_DIR) / "pharmacy-documents"
    path.mkdir(parents=True, exist_ok=True)
    return path


ALLOWED_DOCUMENT_TYPES = {"application/pdf", "image/jpeg", "image/png"}
ALLOWED_DOCUMENT_EXTENSIONS = {".pdf", ".jpg", ".jpeg", ".png"}


async def save_pharmacy_document(user_id: int, upload_file: UploadFile) -> str:
    extension = Path(upload_file.filename or "").suffix.lower()

    if upload_file.content_type not in ALLOWED_DOCUMENT_TYPES or extension not in ALLOWED_DOCUMENT_EXTENSIONS:
        raise InvalidFileException("Only PDF, JPG or PNG documents are allowed.")

    contents = await upload_file.read()
    max_bytes = settings.MAX_AVATAR_SIZE_MB * 1024 * 1024

    if len(contents) > max_bytes:
        raise InvalidFileException(f"Document must be smaller than {settings.MAX_AVATAR_SIZE_MB}MB.")

    filename = f"user-{user_id}-{uuid.uuid4().hex}{extension}"
    destination = _pharmacy_docs_dir() / filename
    destination.write_bytes(contents)

    return f"{settings.UPLOAD_BASE_URL}/pharmacy-documents/{filename}"

ALLOWED_PRESCRIPTION_TYPES = {"application/pdf", "image/jpeg", "image/png", "image/webp"}
ALLOWED_PRESCRIPTION_EXTENSIONS = {".pdf", ".jpg", ".jpeg", ".png", ".webp"}


def _prescription_dir() -> Path:
    path = Path(settings.UPLOAD_DIR) / settings.PRESCRIPTION_SUBDIR
    path.mkdir(parents=True, exist_ok=True)
    return path


async def save_prescription_image(customer_id: int, upload_file: UploadFile) -> str:
    extension = Path(upload_file.filename or "").suffix.lower()

    if upload_file.content_type not in ALLOWED_PRESCRIPTION_TYPES or extension not in ALLOWED_PRESCRIPTION_EXTENSIONS:
        raise InvalidFileException("Only PDF, JPG, PNG or WEBP prescription images are allowed.")

    contents = await upload_file.read()
    max_bytes = settings.MAX_PRESCRIPTION_SIZE_MB * 1024 * 1024

    if len(contents) > max_bytes:
        raise InvalidFileException(f"Prescription file must be smaller than {settings.MAX_PRESCRIPTION_SIZE_MB}MB.")

    filename = f"customer-{customer_id}-{uuid.uuid4().hex}{extension}"
    destination = _prescription_dir() / filename
    destination.write_bytes(contents)

    return f"{settings.UPLOAD_BASE_URL}/{settings.PRESCRIPTION_SUBDIR}/{filename}"


def delete_avatar_file(profile_image_url: str | None) -> None:
    if not profile_image_url:
        return

    filename = profile_image_url.rsplit("/", 1)[-1]
    file_path = _avatar_dir() / filename

    if file_path.exists() and file_path.is_file():
        file_path.unlink()