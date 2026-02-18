import os
import logging
import httpx

BOOK_SERVICE_URL = os.getenv("BOOK_SERVICE_URL", "http://book-service:8002")
logger = logging.getLogger(__name__)


async def restore_stock(items: list[dict]) -> None:
    """
    POST /books/restore-stock — compensating call.
    items: [{ book_id, quantity }, ...]
    Best-effort, logs on failure.
    """
    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            resp = await client.post(
                f"{BOOK_SERVICE_URL}/books/restore-stock",
                json={"items": items},
            )
            resp.raise_for_status()
    except Exception as e:
        logger.error(f"Failed to restore stock: {e}")
