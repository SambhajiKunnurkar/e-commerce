from django.contrib import admin
from .models import Order, OrderItem


class OrderItemInline(admin.TabularInline):
    model = OrderItem
    extra = 0
    readonly_fields = ('product', 'product_name', 'price', 'quantity')


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = ('order_number', 'user', 'status', 'payment_method', 'is_paid', 'total_amount', 'created_at')
    list_filter = ('status', 'payment_method', 'is_paid', 'created_at')
    search_fields = ('order_number', 'user__email', 'full_name', 'phone')
    list_editable = ('status', 'is_paid')
    readonly_fields = ('order_number', 'subtotal', 'shipping_cost', 'total_amount', 'created_at')
    inlines = [OrderItemInline]