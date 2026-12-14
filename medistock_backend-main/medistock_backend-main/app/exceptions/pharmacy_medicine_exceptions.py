class PharmacyMedicineNotFoundException(Exception):
    def __init__(self, med_id: int):
        self.med_id = med_id
        super().__init__(
            f"Pharmacy medicine with ID {med_id} was not found"
        )


class PharmacyNotFoundException(Exception):
    def __init__(self, pharmacy_id: int):
        self.pharmacy_id = pharmacy_id
        super().__init__(
            f"Pharmacy with ID {pharmacy_id} was not found"
        )


class MedicineNotFoundException(Exception):
    def __init__(self, medicine_id: int):
        self.medicine_id = medicine_id
        super().__init__(
            f"Medicine with ID {medicine_id} was not found"
        )


class PharmacyMedicineAlreadyExistsException(Exception):
    def __init__(self):
        super().__init__(
            "This pharmacy medicine already exists"
        )


class InvalidExpiryDateException(Exception):
    def __init__(self):
        super().__init__(
            "Expiry date must be in the future"
        )


class InvalidDiscountPriceException(Exception):
    def __init__(self):
        super().__init__(
            "Discount price cannot be greater than the regular price"
        )
