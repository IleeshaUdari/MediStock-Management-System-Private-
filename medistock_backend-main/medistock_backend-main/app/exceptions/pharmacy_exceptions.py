class PharmacyNotFoundException(Exception):
    def __init__(self, message: str = "Pharmacy not found."):
        super().__init__(message)


class DuplicatePharmacyRegistrationException(Exception):
    def __init__(self, message: str = "A pharmacy with this registration or NMRA license number already exists."):
        super().__init__(message)


class DuplicatePharmacyOwnerException(Exception):
    def __init__(self, message: str = "The selected owner already has a pharmacy assigned to them."):
        super().__init__(message)


class InvalidPharmacyStatusTransitionException(Exception):
    def __init__(self, message: str = "This pharmacy status change is not allowed."):
        super().__init__(message)


class PharmacyOwnerNotEligibleException(Exception):
    def __init__(self, message: str = "The selected user is not a pharmacy owner."):
        super().__init__(message)
