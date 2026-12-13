from django.shortcuts import get_object_or_404
from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.products.models import Product
from .models import Wishlist
from .serializers import WishlistSerializer


class WishlistListView(generics.ListAPIView):
    serializer_class = WishlistSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Wishlist.objects.filter(user=self.request.user).select_related('product', 'product__category').prefetch_related('product__images')


class WishlistToggleView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        product_id = request.data.get('product_id')
        product = get_object_or_404(Product, id=product_id, is_active=True)
        wishlist_item = Wishlist.objects.filter(user=request.user, product=product).first()

        if wishlist_item:
            wishlist_item.delete()
            return Response({'message': 'Removed from wishlist.', 'wishlisted': False}, status=status.HTTP_200_OK)

        item = Wishlist.objects.create(user=request.user, product=product)
        return Response(
            {'message': 'Added to wishlist.', 'wishlisted': True, 'item': WishlistSerializer(item).data},
            status=status.HTTP_201_CREATED,
        )


class WishlistRemoveView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def delete(self, request, product_id):
        wishlist_item = get_object_or_404(Wishlist, user=request.user, product_id=product_id)
        wishlist_item.delete()
        return Response({'message': 'Removed from wishlist.'}, status=status.HTTP_200_OK)