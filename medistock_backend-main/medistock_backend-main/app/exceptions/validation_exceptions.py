class ValidationException(Exception):
    def __init__(self, detail: str = "Validation failed."):
        super().__init__(detail)


class InvalidInputException(Exception):
    def __init__(self, detail: str = "Validation failed."):
        super().__init__(detail)


class InvalidCredentialsException(Exception):
    def __init__(self,detail: str = "Validation failed."):
        super().__init__(detail)