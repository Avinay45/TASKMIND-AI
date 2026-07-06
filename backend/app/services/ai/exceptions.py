class AIException(Exception):
    """Base exception for all AI infrastructure operations."""
    def __init__(self, message: str):
        self.message = message
        super().__init__(self.message)

class AIProviderError(AIException):
    """Raised when the AI provider returns an HTTP error or invalid status."""
    pass

class AIRateLimitError(AIException):
    """Raised when the AI provider rate limits requests (HTTP 429)."""
    pass

class AITimeoutError(AIException):
    """Raised when the API request times out."""
    pass

class AIResponseValidationError(AIException):
    """Raised when parsing or verifying the AI structured response fails."""
    pass
