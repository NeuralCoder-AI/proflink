from django.urls import path

from .views import (
    AdminCouponDetailView,
    AdminCouponListCreateView,
    AdminDashboardView,
    AdminPayoutListView,
    AdminProcessPayoutView,
    AdminTransactionListView,
    ConfirmCheckoutView,
    CreatePayPalOrderView,
    CreateStripeSessionView,
    PayPalWebhookView,
    StripeWebhookView,
    TeacherEarningsView,
    TeacherPayoutListCreateView,
    ValidateCouponView,
)

urlpatterns = [
    # International Checkout (Stripe & PayPal only)
    path("checkout/validate-coupon/", ValidateCouponView.as_view(), name="checkout-validate-coupon"),
    path("checkout/stripe/create-session/", CreateStripeSessionView.as_view(), name="checkout-stripe-create"),
    path("checkout/paypal/create-order/", CreatePayPalOrderView.as_view(), name="checkout-paypal-create"),
    path("checkout/confirm/", ConfirmCheckoutView.as_view(), name="checkout-confirm"),
    path("checkout/webhook/stripe/", StripeWebhookView.as_view(), name="checkout-stripe-webhook"),
    path("checkout/webhook/paypal/", PayPalWebhookView.as_view(), name="checkout-paypal-webhook"),
    # Teacher earnings & payouts
    path("teacher/earnings/", TeacherEarningsView.as_view(), name="teacher-earnings"),
    path("teacher/payouts/", TeacherPayoutListCreateView.as_view(), name="teacher-payouts"),
    # Admin finance & global KPIs
    path("admin/dashboard/", AdminDashboardView.as_view(), name="admin-dashboard"),
    path("admin/transactions/", AdminTransactionListView.as_view(), name="admin-transactions"),
    path("admin/coupons/", AdminCouponListCreateView.as_view(), name="admin-coupons"),
    path("admin/coupons/<int:coupon_id>/", AdminCouponDetailView.as_view(), name="admin-coupon-detail"),
    path("admin/payouts/", AdminPayoutListView.as_view(), name="admin-payouts"),
    path("admin/payouts/<int:payout_id>/process/", AdminProcessPayoutView.as_view(), name="admin-process-payout"),
]

