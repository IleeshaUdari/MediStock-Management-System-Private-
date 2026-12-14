class DuplicateMedicineException(Exception):
    def __init__(self, message: str = "Medicine already exists"):
        super().__init__(message)


class MedicineNotFoundException(Exception):
    def __init__(self, message: str = "Medicine not found."):
        super().__init__(message)

class MedicineAlreadyDeletedExceptions(Exception):
    def __init__(self, message: str = "Medicine already deleted"):
        super().__init__(message)

class MedicineNotDeletedExceptions(Exception):
    def __init__(self, message: str = "Medicine already deleted"):
        super().__init__(message)

