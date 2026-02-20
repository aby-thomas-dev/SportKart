from django.contrib import admin
from .models import (
    UserProfile,
    Product,     # ✅ ADDED
    Cart,
    CartItem,
)


@admin.register(UserProfile)
class UserProfileAdmin(admin.ModelAdmin):
    """
    Admin config that EXACTLY matches UserProfile model
    """
    list_display = (
        "user",
        "phone",
        "city",
        "state",
        "country",
    )

    list_filter = (
        "country",
        "state",
    )

    search_fields = (
        "user__username",
        "user__email",
        "phone",
        "city",
        "state",
        "country",
    )


# ✅ REQUIRED: Product must be registered
@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = (
        "name",
        "brand",
        "price",
        "stock",
        "is_active",
    )

    list_filter = (
        "brand",
        "is_active",
    )

    search_fields = (
        "name",
        "brand",
    )


@admin.register(Cart)
class CartAdmin(admin.ModelAdmin):
    list_display = (
        "user",
        "created_at",
    )

    search_fields = (
        "user__username",
        "user__email",
    )


@admin.register(CartItem)
class CartItemAdmin(admin.ModelAdmin):
    list_display = (
        "cart",
        "product_id",
        "name",
        "brand",
        "quantity",
        "price",
    )

    search_fields = (
        "name",
        "brand",
        "product_id",
    )

    list_filter = (
        "brand",
    )
