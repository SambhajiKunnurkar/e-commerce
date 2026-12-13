from django.urls import path
from .views import CreateRazorpayOrderView, VerifyRazorpayPaymentView, PaymentFailureView

urlpatterns = [
    path('create-order/', CreateRazorpayOrderView.as_view(), name='payment-create-order'),
    path('verify/', VerifyRazorpayPaymentView.as_view(), name='payment-verify'),
    path('failure/', PaymentFailureView.as_view(), name='payment-failure'),
]