import os
import httpx

def publish_reading(reading: dict, camera_label: str, barangay_psgc: str | None = None) -> bool:
    """Pushes a smoothed VisionReading to baha-portal's Neon ingest webhook."""
    "For push purposes"
    url = os.getenv("BAHA_PORTAL_INGEST_URL", "").strip()
    api_key = os.getenv("BAHA_INGEST_API_KEY", "").strip()
    if not url or not api_key:
        return False

    payload = {
        **reading,
        "label": camera_label,
        "barangay_psgc": barangay_psgc,
    }
    try:
        res = httpx.post(
            url,
            json=payload,
            headers={"x-baha-api-key": api_key},
            timeout=6.0,
        )
        return res.status_code == 200
    except Exception:
        return False
