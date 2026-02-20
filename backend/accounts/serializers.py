from rest_framework import serializers
from django.contrib.auth.models import User
from .models import CartItem, Product, Review, Order, OrderItem, ContactMessage


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True)

    class Meta:
        model = User
        fields = ("email", "password")

    def create(self, validated_data):
        return User.objects.create_user(
            username=validated_data["email"],
            email=validated_data["email"],
            password=validated_data["password"],
        )


class AdminRegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True)

    class Meta:
        model = User
        fields = ("email", "password")

    def create(self, validated_data):
        if User.objects.filter(username=validated_data["email"]).exists():
            raise serializers.ValidationError({"error": "Admin already exists"})

        admin = User.objects.create_user(
            username=validated_data["email"],
            email=validated_data["email"],
            password=validated_data["password"],
        )
        admin.is_staff = True
        admin.is_superuser = True
        admin.save()
        return admin


# ================= PRODUCT =================
class ProductSerializer(serializers.ModelSerializer):
    image = serializers.CharField(required=False, allow_blank=True, allow_null=True)
    description = serializers.CharField(required=False, allow_blank=True, allow_null=True)
    brand = serializers.CharField(required=False, allow_blank=True)

    class Meta:
        model = Product
        fields = "__all__"
        read_only_fields = ("created_at", "updated_at")


# ================= CART =================
class CartItemSerializer(serializers.ModelSerializer):
    product_ref = ProductSerializer(read_only=True)

    class Meta:
        model = CartItem
        fields = "__all__"


# ================= USER / PRODUCT REVIEWS =================
class ReviewSerializer(serializers.ModelSerializer):
    product = serializers.CharField(source="product.name", read_only=True)
    user_email = serializers.CharField(source="user.email", read_only=True)
    image = serializers.SerializerMethodField()

    class Meta:
        model = Review
        fields = [
            "id",
            "product",
            "user_email",
            "rating",
            "comment",
            "image",
            "created_at",
        ]

    def get_image(self, obj):
        request = self.context.get("request")
        if obj.image and request:
            return request.build_absolute_uri(obj.image.url)
        return None


# =========================================================
# 🔥 ONLY ADD THIS SERIALIZER (FOR ADMIN REVIEWS PAGE)
# =========================================================
class AdminReviewSerializer(serializers.ModelSerializer):
    product = serializers.CharField(source="product.name", read_only=True)
    user_email = serializers.EmailField(source="user.email", read_only=True)

    class Meta:
        model = Review
        fields = [
            "id",
            "product",
            "user_email",
            "rating",
            "comment",
            "image",        # ✅ ADD THIS
            "created_at",
        ]

# =================================================
# ================= ORDER SERIALIZERS ==============
# =================================================
class OrderItemSerializer(serializers.ModelSerializer):
    image = serializers.SerializerMethodField()

    class Meta:
        model = OrderItem
        fields = ["id", "name", "qty", "price", "image"]

    def get_image(self, obj):
        if obj.product and obj.product.image:
            request = self.context.get("request")
            return request.build_absolute_uri(obj.product.image.url)
        return None


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)
    date = serializers.SerializerMethodField()

    class Meta:
        model = Order
        fields = ["id", "total", "payment_status", "date", "items"]

    def get_date(self, obj):
        return obj.created_at.strftime("%d %b %Y, %I:%M %p")
    # ================= CONTACT MESSAGE =================
class ContactMessageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ContactMessage
        fields = "__all__"

