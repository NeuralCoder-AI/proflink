from rest_framework import serializers

from .models import Notification


class NotificationSerializer(serializers.ModelSerializer):
    id = serializers.SerializerMethodField()
    targetRole = serializers.SerializerMethodField()
    titleFr = serializers.CharField(source="title", read_only=True)
    titleEn = serializers.CharField(source="title_en", read_only=True)
    bodyFr = serializers.CharField(source="message", read_only=True)
    bodyEn = serializers.CharField(source="message_en", read_only=True)
    read = serializers.BooleanField(source="is_read", read_only=True)
    category = serializers.CharField(source="type", read_only=True)
    createdAt = serializers.SerializerMethodField()

    class Meta:
        model = Notification
        fields = [
            "id",
            "targetRole",
            "title",
            "titleFr",
            "titleEn",
            "message",
            "bodyFr",
            "bodyEn",
            "type",
            "category",
            "href",
            "is_read",
            "read",
            "createdAt",
        ]

    def get_id(self, obj: Notification) -> str:
        return str(obj.id)

    def get_targetRole(self, obj: Notification) -> str:
        return obj.user.role.lower()

    def get_createdAt(self, obj: Notification) -> str:
        return obj.created_at.strftime("%Y-%m-%d %H:%M")

