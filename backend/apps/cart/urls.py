from django.urls import path
from .views import CartView, AddToCartView, UpdateCartItemView

urlpatterns = [
    path('', CartView.as_view(), name='cart-detail'),
    path('add/', AddToCartView.as_view(), name='cart-add'),
    path('items/<uuid:item_id>/', UpdateCartItemView.as_view(), name='cart-item-detail'),
]