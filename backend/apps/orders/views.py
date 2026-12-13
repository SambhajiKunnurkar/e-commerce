from decimal import Decimal
from django.db import transaction
from django.shortcuts import get_object_or_404
from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.cart.models import Cart
from apps.products.models import Product
from .models import Order, OrderItem
from .serializers import OrderSerializer, CreateOrderSerializer


class OrderListCreateView(generics.ListCreateAPIView):
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Order.objects.filter(user=self.request.user).prefetch_related('items__product__images')

    def get_serializer_class(self):
        if self.request.method == 'POST':
            return CreateOrderSerializer
        return OrderSerializer

    @transaction.atomic
    def create(self, request, *args, **kwargs):
        serializer = CreateOrderSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        cart = Cart.objects.filter(user=request.user).prefetch_related('items__product').first()
        if not cart or not cart.items.exists():
            return Response({'error': 'Your cart is empty.'}, status=status.HTTP_400_BAD_REQUEST)

        cart_items = list(cart.items.all())
        product_ids = [item.product_id for item in cart_items]
        locked_products = {
            p.id: p for p in Product.objects.select_for_update().filter(id__in=product_ids)
        }

        subtotal = Decimal('0.00')
        for item in cart_items:
            product = locked_products.get(item.product_id)
            if not product or not product.is_active:
                return Response({'error': f'{item.product.name} is no longer available.'}, status=status.HTTP_400_BAD_REQUEST)
            if product.stock < item.quantity:
                return Response(
                    {'error': f'Insufficient stock for {product.name}. Only {product.stock} available.'},
                    status=status.HTTP_400_BAD_REQUEST,
                )
            subtotal += product.effective_price * item.quantity

        shipping_cost = Decimal('0.00') if subtotal >= Decimal('999.00') else Decimal('79.00')
        total_amount = subtotal + shipping_cost
        payment_method = serializer.validated_data['payment_method']

        order = Order.objects.create(
            user=request.user,
            status=Order.Status.CONFIRMED if payment_method == Order.PaymentMethod.COD else Order.Status.PENDING,
            payment_method=payment_method,
            full_name=serializer.validated_data['full_name'],
            phone=serializer.validated_data['phone'],
            shipping_address=serializer.validated_data['shipping_address'],
            city=serializer.validated_data['city'],
            state=serializer.validated_data['state'],
            postal_code=serializer.validated_data['postal_code'],
            country=serializer.validated_data['country'],
            subtotal=subtotal,
            shipping_cost=shipping_cost,
            total_amount=total_amount,
            notes=serializer.validated_data.get('notes', ''),
        )

        for item in cart_items:
            product = locked_products[item.product_id]
            OrderItem.objects.create(
                order=order,
                product=product,
                product_name=product.name,
                price=product.effective_price,
                quantity=item.quantity,
            )
            product.stock -= item.quantity
            product.save(update_fields=['stock'])

        cart.items.all().delete()

        return Response(OrderSerializer(order, context={'request': request}).data, status=status.HTTP_201_CREATED)


class OrderDetailView(generics.RetrieveAPIView):
    serializer_class = OrderSerializer
    permission_classes = [permissions.IsAuthenticated]
    lookup_field = 'order_number'

    def get_queryset(self):
        return Order.objects.filter(user=self.request.user).prefetch_related('items__product__images')


class CancelOrderView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    @transaction.atomic
    def post(self, request, order_number):
        order = get_object_or_404(Order, order_number=order_number, user=request.user)
        if order.status in [Order.Status.SHIPPED, Order.Status.DELIVERED, Order.Status.CANCELLED]:
            return Response(
                {'error': f'Cannot cancel an order that is already {order.status.lower()}.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        for item in order.items.all():
            if item.product:
                Product.objects.filter(id=item.product_id).update(stock=item.product.stock + item.quantity)

        order.status = Order.Status.CANCELLED
        order.save(update_fields=['status'])
        return Response(OrderSerializer(order, context={'request': request}).data, status=status.HTTP_200_OK)