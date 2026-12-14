class WishlistNotFoundException(Exception):
    def __init__(self, message: str = "Wishlist not found."):
        super().__init__(message)


class WishlistItemNotFoundException(Exception):
    def __init__(self, message: str = "Wishlist item not found."):
        super().__init__(message)


class DuplicateWishlistItemException(Exception):
    def __init__(self, message: str = "This item is already in your wishlist."):
        super().__init__(message)


class PharmacyMedicineNotFoundException(Exception):
    def __init__(self, message: str = "Medicine listing not found."):
        super().__init__(message)
