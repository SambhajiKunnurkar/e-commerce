from rest_framework import serializers
from .models import Order, OrderItem


class OrderItemSerializer(serializers.ModelSerializer):
    total_price = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)
    product_slug = serializers.CharField(source='product.slug', read_only=True, default=None)
    product_image = serializers.SerializerMethodField()

    class Meta:
        model = OrderItem
        fields = ['id', 'product', 'product_slug', 'product_name', 'product_image', 'price', 'quantity', 'total_price']

    def get_product_image(self, obj):
        if obj.product and obj.product.images.exists():
            primary = obj.product.images.filter(is_primary=True).first() or obj.product.images.first()
            if primary.image:
                request = self.context.get('request')
                return request.build_absolute_uri(primary.image.url) if request else primary.image.url
            return primary.image_url
        return None


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)

    class Meta:
        model = Order
        fields = [
            'id', 'order_number', 'status', 'payment_method', 'is_paid',
            'full_name', 'phone', 'shipping_address', 'city', 'state', 'postal_code', 'country',
            'subtotal', 'shipping_cost', 'total_amount', 'notes', 'items', 'created_at'
        ]
        read_only_fields = ['id', 'order_number', 'status', 'is_paid', 'subtotal', 'shipping_cost', 'total_amount', 'created_at']


class CreateOrderSerializer(serializers.Serializer):
    full_name = serializers.CharField(max_length=150)
    phone = serializers.CharField(max_length=20)
    shipping_address = serializers.CharField()
    city = serializers.CharField(max_length=100)
    state = serializers.CharField(max_length=100)
    postal_code = serializers.CharField(max_length=20)
    country = serializers.CharField(max_length=100, default='India')
    payment_method = serializers.ChoiceField(choices=Order.PaymentMethod.choices, default=Order.PaymentMethod.RAZORPAY)
    notes = serializers.CharField(required=False, allow_blank=True, default='')