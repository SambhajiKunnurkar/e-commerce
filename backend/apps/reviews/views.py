from rest_framework import viewsets, permissions, serializers
from .models import Review
from .serializers import ReviewSerializer
from .permissions import IsReviewOwnerOrAdmin


class ReviewViewSet(viewsets.ModelViewSet):
    serializer_class = ReviewSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly, IsReviewOwnerOrAdmin]

    def get_queryset(self):
        queryset = Review.objects.select_related('user', 'product').all()
        product_slug = self.request.query_params.get('product')
        if product_slug:
            queryset = queryset.filter(product__slug=product_slug)
        return queryset

    def perform_create(self, serializer):
        product = serializer.validated_data['product']
        if Review.objects.filter(user=self.request.user, product=product).exists():
            raise serializers.ValidationError({'detail': 'You have already reviewed this product.'})
        serializer.save(user=self.request.user)