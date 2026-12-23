from rest_framework import serializers

from .models import Coupon, PayoutRequest, Transaction


class CouponSerializer(serializers.ModelSerializer):
    id = serializers.SerializerMethodField()
    discountType = serializers.SerializerMethodField()
    discountValue = serializers.IntegerField(source="discount_percent")
    active = serializers.BooleanField(source="is_active")
    usageCount = serializers.IntegerField(source="used_count", read_only=True)
    maxUsage = serializers.IntegerField(source="max_uses")
    expiresAt = serializers.SerializerMethodField()

    class Meta:
        model = Coupon
        fields = [
            "id",
            "code",
            "discount_percent",
            "discountType",
            "discountValue",
            "valid_until",
            "expiresAt",
            "max_uses",
            "maxUsage",
            "used_count",
            "usageCount",
            "is_active",
            "active",
            "description",
        ]

    def get_id(self, obj: Coupon) -> str:
        return str(obj.id)

    def get_discountType(self, obj: Coupon) -> str:
        return "percentage"

    def get_expiresAt(self, obj: Coupon) -> str:
        return obj.valid_until.strftime("%Y-%m-%d")


class TransactionSerializer(serializers.ModelSerializer):
    id = serializers.SerializerMethodField()
    studentName = serializers.SerializerMethodField()
    studentEmail = serializers.CharField(source="student.email", read_only=True)
    studentCountry = serializers.CharField(source="student.country", read_only=True)
    companyName = serializers.CharField(source="company_name", read_only=True)
    vatNumber = serializers.CharField(source="vat_number", read_only=True)
    hasOrderBump = serializers.BooleanField(source="has_order_bump", read_only=True)
    courseSlug = serializers.CharField(source="course.slug", read_only=True)
    courseTitle = serializers.CharField(source="course.title", read_only=True)
    teacherName = serializers.SerializerMethodField()
    amountEur = serializers.SerializerMethodField()
    amountUsd = serializers.SerializerMethodField()
    commissionEur = serializers.SerializerMethodField()
    teacherNetEur = serializers.SerializerMethodField()
    paymentMethod = serializers.SerializerMethodField()
    couponCode = serializers.SerializerMethodField()
    status = serializers.SerializerMethodField()
    createdAt = serializers.SerializerMethodField()

    class Meta:
        model = Transaction
        fields = [
            "id",
            "reference",
            "studentName",
            "studentEmail",
            "studentCountry",
            "companyName",
            "vatNumber",
            "hasOrderBump",
            "courseSlug",
            "courseTitle",
            "teacherName",
            "amount_paid",
            "amountEur",
            "amountUsd",
            "currency",
            "platform_fee",
            "commissionEur",
            "teacher_net_amount",
            "teacherNetEur",
            "payment_provider",
            "paymentMethod",
            "provider_transaction_id",
            "couponCode",
            "status",
            "createdAt",
        ]

    def get_id(self, obj: Transaction) -> str:
        return str(obj.id)

    def get_studentName(self, obj: Transaction) -> str:
        return obj.student.full_name

    def get_teacherName(self, obj: Transaction) -> str:
        return obj.course.teacher.full_name

    def get_amountEur(self, obj: Transaction) -> float:
        return float(obj.amount_paid)

    def get_amountUsd(self, obj: Transaction) -> float:
        return round(float(obj.amount_paid) * 1.09, 2)

    def get_commissionEur(self, obj: Transaction) -> float:
        return float(obj.platform_fee)

    def get_teacherNetEur(self, obj: Transaction) -> float:
        return float(obj.teacher_net_amount)

    def get_paymentMethod(self, obj: Transaction) -> str:
        return "paypal" if obj.payment_provider == Transaction.Provider.PAYPAL else "stripe_card"

    def get_couponCode(self, obj: Transaction):
        return obj.coupon.code if obj.coupon else None

    def get_status(self, obj: Transaction) -> str:
        return obj.status.lower()

    def get_createdAt(self, obj: Transaction) -> str:
        return obj.created_at.strftime("%Y-%m-%d %H:%M")


class PayoutRequestSerializer(serializers.ModelSerializer):
    id = serializers.SerializerMethodField()
    teacherName = serializers.SerializerMethodField()
    amountEur = serializers.SerializerMethodField()
    method = serializers.CharField(source="payout_method")
    status = serializers.SerializerMethodField()
    createdAt = serializers.SerializerMethodField()
    processedAt = serializers.SerializerMethodField()

    class Meta:
        model = PayoutRequest
        fields = [
            "id",
            "reference",
            "teacherName",
            "amount",
            "amountEur",
            "currency",
            "payout_method",
            "method",
            "destination",
            "status",
            "createdAt",
            "processedAt",
        ]

    def get_id(self, obj: PayoutRequest) -> str:
        return str(obj.id)

    def get_teacherName(self, obj: PayoutRequest) -> str:
        return obj.teacher.full_name

    def get_amountEur(self, obj: PayoutRequest) -> float:
        return float(obj.amount)

    def get_status(self, obj: PayoutRequest) -> str:
        mapping = {
            PayoutRequest.Status.PENDING: "processing",
            PayoutRequest.Status.PAID: "paid",
            PayoutRequest.Status.REJECTED: "rejected",
        }
        return mapping.get(obj.status, obj.status.lower())

    def get_createdAt(self, obj: PayoutRequest) -> str:
        return obj.requested_at.strftime("%Y-%m-%d")

    def get_processedAt(self, obj: PayoutRequest):
        return obj.processed_at.strftime("%Y-%m-%d") if obj.processed_at else None

