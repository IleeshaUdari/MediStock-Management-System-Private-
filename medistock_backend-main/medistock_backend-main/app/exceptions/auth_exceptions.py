class InvalidCredentialsException(Exception):
    def __init__(self, message: str = "Invalid email or password."):
        super().__init__(message)


class AccountLockedException(Exception):
    def __init__(self, message: str = "Account is temporarily locked. Try again later."):
        super().__init__(message)


class AccountNotActiveException(Exception):
    def __init__(self, message: str = "Account is not active."):
        super().__init__(message)


class InvalidRefreshTokenException(Exception):
    def __init__(self, message: str = "Refresh session is invalid or has expired."):
        super().__init__(message)


class InvalidOtpException(Exception):
    def __init__(self, message: str = "Verification code is invalid or has expired."):
        super().__init__(message)


class EmailAlreadyVerifiedException(Exception):
    def __init__(self, message: str = "Email is already verified."):
        super().__init__(message)


class InvalidResetTokenException(Exception):
    def __init__(self, message: str = "Reset link is invalid or has expired."):
        super().__init__(message)


class OAuthNotConfiguredException(Exception):
    def __init__(self, message: str = "OAuth sign-in is not configured on this server."):
        super().__init__(message)

class DuplicatePharmacyException(Exception):
    def __init__( self,  message: str = "Pharmacy is already registered."):
        super().__init__(message)
