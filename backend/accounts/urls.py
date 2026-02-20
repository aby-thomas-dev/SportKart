from django.urls import path
from . import views

urlpatterns = [
    # CART
    path("cart/", views.get_cart),
    path("cart/add/", views.add_to_cart),
    path("cart/item/<int:pk>/remove/", views.remove_cart_item),
    path("cart/item/<int:pk>/update/", views.update_cart_item),
    path("cart/remove/<int:pk>/", views.remove_cart_item),  # ✅ ADDED

    # AUTH
    path("login/", views.user_login),
    path("register/", views.user_register),

    # ADMIN
    path("admin/register/", views.admin_register),
    path("admin/login/", views.admin_login),
    path("admin/products/", views.admin_products),
    path("admin/products/<int:pk>/", views.admin_product_detail),
    path("admin/users/", views.admin_users),
    path("admin/users/<int:pk>/delete/", views.admin_user_delete),

    # PRODUCTS
    path("products/", views.public_products),

    # STRIPE CHECKOUT
    path("checkout/item/<int:item_id>/", views.checkout_single_item),
    path("checkout/cart/", views.checkout_cart),

    # STRIPE WEBHOOK
    path("stripe/webhook/", views.stripe_webhook),

    # REVIEWS
    path("reviews/add/", views.add_review),
    path("reviews/product/<int:product_id>/", views.product_reviews),

    # ADMIN REVIEWS
    path("admin/reviews/", views.admin_all_reviews),

    # ORDERS
    path("orders/", views.get_user_orders),
    path("admin/orders/", views.admin_orders),
        # CONTACT
   # CONTACT
path("contact/", views.contact_create),  # POST (public)
path("admin/contact/messages/", views.admin_contact_messages),  # GET (admin)

]
