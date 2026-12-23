import hashlib
import time
from typing import Dict

import requests
from django.conf import settings


def is_bunny_configured() -> bool:
    return bool(
        getattr(settings, "BUNNY_LIBRARY_ID", "")
        and getattr(settings, "BUNNY_API_KEY", "")
    )


def create_bunny_video_for_tus(title: str, ttl_seconds: int = 3600) -> Dict[str, object]:
    """Crée un objet vidéo dans Bunny Stream et génère la signature TUS SHA-256 pour upload direct navigateur."""
    library_id = str(getattr(settings, "BUNNY_LIBRARY_ID", "")).strip()
    api_key = str(getattr(settings, "BUNNY_API_KEY", "")).strip()
    if not library_id or not api_key:
        raise ValueError("Bunny Stream n'est pas configuré (BUNNY_LIBRARY_ID / BUNNY_API_KEY manquants).")

    res = requests.post(
        f"https://video.bunnycdn.com/library/{library_id}/videos",
        headers={
            "AccessKey": api_key,
            "Accept": "application/json",
            "Content-Type": "application/json",
        },
        json={"title": title[:200] or "Leçon vidéo Proflink"},
        timeout=20,
    )
    if res.status_code not in (200, 201):
        raise RuntimeError(f"Erreur API Bunny Stream ({res.status_code}): {res.text[:200]}")

    video_id = res.json()["guid"]
    expiration_time = int(time.time()) + ttl_seconds
    raw_sig = f"{library_id}{api_key}{expiration_time}{video_id}"
    signature = hashlib.sha256(raw_sig.encode("utf-8")).hexdigest()

    return {
        "videoId": video_id,
        "libraryId": library_id,
        "expirationTime": expiration_time,
        "authorizationSignature": signature,
        "tusEndpoint": "https://video.bunnycdn.com/tusupload",
    }


def build_signed_embed_url(video_id: str, expires_in_seconds: int = 7200) -> str:
    """Génère l'URL d'iframe sécurisée SHA-256 pour Bunny Stream (Embed View Token Authentication)."""
    if not video_id:
        return ""
    library_id = str(getattr(settings, "BUNNY_LIBRARY_ID", "")).strip()
    token_key = str(getattr(settings, "BUNNY_TOKEN_SECURITY_KEY", "")).strip()
    if not library_id:
        return ""

    base_url = f"https://iframe.mediadelivery.net/embed/{library_id}/{video_id}"
    if not token_key:
        return f"{base_url}?autoplay=false&responsive=true"

    expires = int(time.time()) + expires_in_seconds
    raw = f"{token_key}{video_id}{expires}"
    token = hashlib.sha256(raw.encode("utf-8")).hexdigest()
    return f"{base_url}?token={token}&expires={expires}&autoplay=false&responsive=true"
