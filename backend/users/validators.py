from PIL import Image
from rest_framework import serializers

ALLOWED_IMAGE_TYPES = {"image/jpeg", "image/png", "image/webp"}
ALLOWED_PDF_TYPES = {"application/pdf"}


def validate_image_upload(file_obj, max_mb: int = 5):
    if not file_obj:
        return file_obj
    max_bytes = max_mb * 1024 * 1024
    if file_obj.size > max_bytes:
        raise serializers.ValidationError(
            f"L'image dépasse la taille maximale autorisée ({max_mb} Mo)."
        )
    content_type = getattr(file_obj, "content_type", "")
    if content_type and content_type not in ALLOWED_IMAGE_TYPES:
        raise serializers.ValidationError(
            "Format d'image non pris en charge. Utilisez JPEG, PNG ou WebP."
        )
    try:
        pos = file_obj.tell()
        img = Image.open(file_obj)
        img.verify()
        file_obj.seek(pos)
    except Exception:
        raise serializers.ValidationError(
            "Le fichier téléversé n'est pas une image valide."
        )
    return file_obj


def validate_pdf_upload(file_obj, max_mb: int = 20):
    if not file_obj:
        return file_obj
    max_bytes = max_mb * 1024 * 1024
    if file_obj.size > max_bytes:
        raise serializers.ValidationError(
            f"Le fichier PDF dépasse la taille maximale autorisée ({max_mb} Mo)."
        )
    content_type = getattr(file_obj, "content_type", "")
    if content_type and content_type not in ALLOWED_PDF_TYPES:
        raise serializers.ValidationError(
            "Seuls les fichiers PDF (application/pdf) sont autorisés."
        )
    pos = file_obj.tell()
    header = file_obj.read(5)
    file_obj.seek(pos)
    if header != b"%PDF-":
        raise serializers.ValidationError(
            "Le fichier téléversé n'est pas un document PDF valide."
        )
    return file_obj
