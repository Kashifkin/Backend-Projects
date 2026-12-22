
from rest_framework import serializers
from products.models import Product


class ProductSerializer(serializers.ModelSerializer):
    class Meta:
        model = Product

        fields = [
            "id",
            "name",
            "description",
            "price",
            "stock",
            "image",
            "created_at",
        ]

        read_only_fields = ["id", "created_at"]
