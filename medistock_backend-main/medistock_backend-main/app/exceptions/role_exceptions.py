class DuplicateRoleException(Exception):
    def __init__(self, message: str = "Role already exists"):
        super().__init__(message)


class RoleNotFoundException(Exception):
    def __init__(self, message: str = "Role not found."):
        super().__init__(message)

class RoleAlreadyDeletedExceptions(Exception):
    def __init__(self, message: str = "Role already deleted"):
        super().__init__(message)

class RoleNotDeletedExceptions(Exception):
    def __init__(self, message: str = "Role already deleted"):
        super().__init__(message)

