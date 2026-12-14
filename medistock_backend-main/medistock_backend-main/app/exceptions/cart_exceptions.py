class CartItemNotFoundException(Exception):
    def __init__(self, message: str = "Cart item not found."):
        super().__init__(message)


class InsufficientStockException(Exception):
    def __init__(self, message: str = "Not enough stock available for the requested quantity."):
        super().__init__(message)
