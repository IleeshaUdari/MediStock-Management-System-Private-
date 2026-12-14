class ContactMessageNotFoundException(Exception):
    def __init__(self, message: str = "Contact message not found."):
        super().__init__(message)