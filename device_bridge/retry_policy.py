"""Bounded retry schedule for a future delivery worker."""
MAX_ATTEMPTS = 5
BASE_DELAY_SECONDS = 2
MAX_DELAY_SECONDS = 120

def retry_delay(attempt: int):
    if attempt < 1:
        raise ValueError("attempt is 1-based")
    if attempt >= MAX_ATTEMPTS:
        return None
    return min(BASE_DELAY_SECONDS * (2 ** (attempt - 1)), MAX_DELAY_SECONDS)
