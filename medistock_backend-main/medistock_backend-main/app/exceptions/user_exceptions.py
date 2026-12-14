
class UserNotFoundException(Exception):
    def __init__(self, message: str = "User not found."):
        super().__init__(message)


class DuplicateUsernameException(Exception):
    def __init__(self, message: str = "Username already exists."):
        super().__init__(message)


class DuplicateEmailException(Exception):
    def __init__(self, message: str = "Email already exists."):
        super().__init__(message)


class DuplicateNicException(Exception):
    def __init__(self, message: str = "NIC number already exists."):
        super().__init__(message)


class ProtectedUserException(Exception):
    def __init__(self, message: str = "This user cannot be deleted."):
        super().__init__(message)

class IncorrectPasswordException(Exception):
    def __init__(self, message: str = "Incorrect Password entered."):
        super().__init__(message)

class InvalidFileException(Exception):
    def __init__(self, message: str = "Invalid file uploaded."):
        super().__init__(message)

class InvalidStatusTransitionException(Exception):
    def __init__(self, message: str = "This status change is not allowed."):
        super().__init__(message)