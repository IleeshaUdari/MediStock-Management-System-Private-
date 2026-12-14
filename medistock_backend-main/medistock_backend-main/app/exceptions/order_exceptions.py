class OrderNotFoundException(Exception):
    def __init__(self, message: str = "Order not found."):
        super().__init__(message)


class OrderAccessDeniedException(Exception):
    def __init__(self, message: str = "You do not have permission to access this order."):
        super().__init__(message)


class EmptyOrderException(Exception):
    def __init__(self, message: str = "An order must contain at least one item."):
        super().__init__(message)


class MultiplePharmaciesInOrderException(Exception):
    def __init__(self, message: str = "All items in a single order must belong to the same pharmacy."):
        super().__init__(message)


class DeliveryAddressNotFoundException(Exception):
    def __init__(self, message: str = "Delivery address not found."):
        super().__init__(message)


class OrderPharmacyMedicineNotFoundException(Exception):
    def __init__(self, message: str = "One or more items in the order could not be found."):
        super().__init__(message)


class OrderInsufficientStockException(Exception):
    def __init__(self, message: str = "Not enough stock available for one or more items."):
        super().__init__(message)


class PrescriptionRequiredException(Exception):
    def __init__(self,  message: str = "A prescription image is required because one or more items need a prescription."):
        super().__init__(message)


class PrescriptionNotFoundException(Exception):
    def __init__(self, message: str = "No prescription is attached to this order."):
        super().__init__(message)


class PrescriptionAlreadyReviewedException(Exception):
    def __init__(self, message: str = "This prescription has already been reviewed."):
        super().__init__(message)


class InvalidOrderStatusTransitionException(Exception):
    def __init__(self, message: str = "This action cannot be performed on the order in its current status."):
        super().__init__(message)


class InvoiceNotFoundException(Exception):
    def __init__(self, message: str = "Invoice not found for this order."):
        super().__init__(message)
