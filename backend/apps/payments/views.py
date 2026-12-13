import uuid
import hmac
import hashlib
from django.conf import settings
from django.shortcuts import get_object_or_404
from rest_framework import permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.orders.models import Order
from .models import Payment


def is_demo_mode():
    key = getattr(settings, 'RAZORPAY_KEY_ID', '')
    return not key or key in ('demo', 'your_razorpay_key_id')


class CreateRazorpayOrderView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        order_number = request.data.get('order_number')
        order = get_object_or_404(Order, order_number=order_number, user=request.user)

        if order.is_paid:
            return Response({'error': 'Order is already paid.'}, status=status.HTTP_400_BAD_REQUEST)

        amount_paise = int(order.total_amount * 100)
        rzp_order_id = f"order_demo_{uuid.uuid4().hex[:12]}"

        Payment.objects.update_or_create(
            order=order,
            defaults={
                'user': request.user,
                'razorpay_order_id': rzp_order_id,
                'amount': order.total_amount,
                'currency': 'INR',
                'status': Payment.Status.CREATED,
            },
        )

        return Response({
            'razorpay_order_id': rzp_order_id,
            'razorpay_key_id': settings.RAZORPAY_KEY_ID,
            'is_demo': is_demo_mode(),
            'amount': amount_paise,
            'currency': 'INR',
            'order_number': order.order_number,
            'customer_name': order.full_name,
            'customer_email': request.user.email,
            'customer_phone': order.phone,
        }, status=status.HTTP_200_OK)


class VerifyRazorpayPaymentView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        razorpay_order_id = request.data.get('razorpay_order_id')
        razorpay_payment_id = request.data.get('razorpay_payment_id') or f"pay_demo_{uuid.uuid4().hex[:12]}"
        razorpay_signature = request.data.get('razorpay_signature')

        payment = get_object_or_404(Payment, razorpay_order_id=razorpay_order_id, user=request.user)

        if not is_demo_mode():
            expected_sig = hmac.new(
                settings.RAZORPAY_KEY_SECRET.encode('utf-8'),
                f"{razorpay_order_id}|{razorpay_payment_id}".encode('utf-8'),
                hashlib.sha256,
            ).hexdigest()
            if not razorpay_signature or not hmac.compare_digest(expected_sig, razorpay_signature):
                payment.status = Payment.Status.FAILED
                payment.failure_reason = 'Signature verification failed'
                payment.save(update_fields=['status', 'failure_reason'])
                return Response({'error': 'Payment signature verification failed.'}, status=status.HTTP_400_BAD_REQUEST)
        else:
            razorpay_signature = razorpay_signature or f"sig_demo_{uuid.uuid4().hex[:16]}"

        payment.razorpay_payment_id = razorpay_payment_id
        payment.razorpay_signature = razorpay_signature
        payment.status = Payment.Status.SUCCESS
        payment.save()

        order = payment.order
        order.is_paid = True
        order.status = Order.Status.CONFIRMED
        order.save(update_fields=['is_paid', 'status'])

        return Response({
            'message': 'Payment verified successfully.',
            'order_number': order.order_number,
            'payment_id': razorpay_payment_id,
        }, status=status.HTTP_200_OK)


class PaymentFailureView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        razorpay_order_id = request.data.get('razorpay_order_id')
        reason = request.data.get('reason', 'Payment cancelled or failed by user')
        payment = Payment.objects.filter(razorpay_order_id=razorpay_order_id, user=request.user).first()
        if payment:
            payment.status = Payment.Status.FAILED
            payment.failure_reason = reason
            payment.save(update_fields=['status', 'failure_reason'])
        return Response({'message': 'Payment failure recorded.'}, status=status.HTTP_200_OK)