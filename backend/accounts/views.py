from django.contrib.auth import authenticate
from django.contrib.auth.models import User
from django.conf import settings
from django.core.files.storage import default_storage
from django.core.mail import send_mail
from django.utils.timezone import now

from rest_framework.decorators import (
    api_view,
    permission_classes,
    parser_classes,
    authentication_classes,
)
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response
from rest_framework.parsers import MultiPartParser, FormParser
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.authentication import JWTAuthentication

from .models import Cart, CartItem, Product, Review, Order, OrderItem
from .serializers import (
    CartItemSerializer,
    ProductSerializer,
    ReviewSerializer,
    AdminReviewSerializer,   # ✅ ADD THIS
)


import stripe
stripe.api_key = settings.STRIPE_SECRET_KEY
from .models import ContactMessage
from .serializers import ContactMessageSerializer


# =========================================================
# HELPERS
# =========================================================
def _get_or_create_cart(user):
    cart, _ = Cart.objects.get_or_create(user=user)
    return cart


def _save_image_and_get_url(file_obj):
    folder = "products"
    stamp = now().strftime("%Y%m%d%H%M%S")
    safe_name = f"{stamp}_{file_obj.name}"
    path = f"{folder}/{safe_name}"
    saved_path = default_storage.save(path, file_obj)
    return f"{settings.MEDIA_URL}{saved_path}"


# =========================================================
# CART
# =========================================================
@api_view(["GET"])
@authentication_classes([JWTAuthentication])
@permission_classes([IsAuthenticated])
def get_cart(request):
    cart = _get_or_create_cart(request.user)
    return Response(CartItemSerializer(cart.items.all(), many=True).data)


@api_view(["POST"])
@authentication_classes([JWTAuthentication])
@permission_classes([IsAuthenticated])
def add_to_cart(request):
    cart = _get_or_create_cart(request.user)
    data = request.data

    item, created = CartItem.objects.get_or_create(
        cart=cart,
        product_id=data.get("product_id"),
        defaults={
            "name": data.get("name", ""),
            "brand": data.get("brand", ""),
            "price": int(data.get("price", 0)),
            "quantity": int(data.get("quantity", 1)),
            "image": data.get("image", ""),
            "description": data.get("description", ""),
        },
    )

    return Response(
        CartItemSerializer(item).data,
        status=201 if created else 200,
    )


@api_view(["DELETE"])
@authentication_classes([JWTAuthentication])
@permission_classes([IsAuthenticated])
def remove_cart_item(request, pk):
    try:
        CartItem.objects.get(id=pk, cart__user=request.user).delete()
        return Response({"message": "Item removed"})
    except CartItem.DoesNotExist:
        return Response({"error": "Item not found"}, status=404)


@api_view(["PUT"])
@authentication_classes([JWTAuthentication])
@permission_classes([IsAuthenticated])
def update_cart_item(request, pk):
    try:
        item = CartItem.objects.get(id=pk, cart__user=request.user)
        qty = int(request.data.get("quantity", 1))
        if qty < 1:
            return Response({"error": "Invalid quantity"}, status=400)
        item.quantity = qty
        item.save()
        return Response(CartItemSerializer(item).data)
    except CartItem.DoesNotExist:
        return Response({"error": "Item not found"}, status=404)


# =========================================================
# USER AUTH
# =========================================================
@api_view(["POST"])
@permission_classes([AllowAny])
def user_register(request):
    email = request.data.get("email")
    password = request.data.get("password")

    if not email or not password:
        return Response({"error": "Email and password required"}, status=400)

    if User.objects.filter(username=email).exists():
        return Response({"error": "User already exists"}, status=400)

    User.objects.create_user(username=email, email=email, password=password)
    return Response({"message": "User registered"}, status=201)


@api_view(["POST"])
@permission_classes([AllowAny])
def user_login(request):
    user = authenticate(
        username=request.data.get("email"),
        password=request.data.get("password"),
    )

    if not user or user.is_staff:
        return Response({"error": "Invalid credentials"}, status=401)

    refresh = RefreshToken.for_user(user)
    return Response({
        "access": str(refresh.access_token),
        "refresh": str(refresh),
        "email": user.email,
        "role": "user",
    })


# =========================================================
# ADMIN AUTH
# =========================================================
@api_view(["POST"])
@permission_classes([AllowAny])
def admin_register(request):
    email = request.data.get("email")
    password = request.data.get("password")

    if not email or not password:
        return Response({"error": "Email and password required"}, status=400)

    if User.objects.filter(username=email).exists():
        return Response({"error": "Admin already exists"}, status=400)

    admin = User.objects.create_user(
        username=email,
        email=email,
        password=password,
    )
    admin.is_staff = True
    admin.is_superuser = True
    admin.is_active = True
    admin.save()

    return Response({"message": "Admin registered"}, status=201)


@api_view(["POST"])
@permission_classes([AllowAny])
def admin_login(request):
    user = authenticate(
        username=request.data.get("email"),
        password=request.data.get("password"),
    )

    if not user or not user.is_staff:
        return Response({"error": "Not admin"}, status=403)

    refresh = RefreshToken.for_user(user)
    return Response({
        "access": str(refresh.access_token),
        "refresh": str(refresh),
        "email": user.email,
        "role": "admin",
    })


# =========================================================
# ADMIN PRODUCTS ✅ GUARANTEED ADD WORKS
# =========================================================
@api_view(["GET", "POST"])
@authentication_classes([JWTAuthentication])
@permission_classes([IsAuthenticated])
@parser_classes([MultiPartParser, FormParser])
def admin_products(request):

    if not request.user.is_staff:
        return Response({"error": "Admin only"}, status=403)

    # ---------- GET ----------
    if request.method == "GET":
        products = Product.objects.filter(is_active=True)
        return Response(ProductSerializer(products, many=True).data)

    # ---------- POST ----------
    data = request.data.copy()
    data["is_active"] = True

    # 🔑 CRITICAL FIX: brand is REQUIRED by model
    if not data.get("brand"):
        data["brand"] = "Unknown"

    try:
        data["price"] = int(data.get("price"))
        data["stock"] = int(data.get("stock"))
    except Exception:
        return Response({"error": "Invalid price or stock"}, status=400)

    if "image" in request.FILES:
        data["image"] = _save_image_and_get_url(request.FILES["image"])
    else:
        data["image"] = ""

    serializer = ProductSerializer(data=data)

    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data, status=201)

    return Response(serializer.errors, status=400)


@api_view(["PUT", "PATCH", "DELETE"])
@authentication_classes([JWTAuthentication])
@permission_classes([IsAuthenticated])
@parser_classes([MultiPartParser, FormParser])
def admin_product_detail(request, pk):

    if not request.user.is_staff:
        return Response({"error": "Admin only"}, status=403)

    try:
        product = Product.objects.get(pk=pk)
    except Product.DoesNotExist:
        return Response({"error": "Not found"}, status=404)

    if request.method in ["PUT", "PATCH"]:
        data = request.data.copy()

        if not data.get("brand"):
            data["brand"] = product.brand or "Unknown"

        if "price" in data:
            data["price"] = int(data["price"])
        if "stock" in data:
            data["stock"] = int(data["stock"])

        if "image" in request.FILES:
            data["image"] = _save_image_and_get_url(request.FILES["image"])

        serializer = ProductSerializer(product, data=data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)

        return Response(serializer.errors, status=400)

    product.is_active = False
    product.save()
    return Response({"message": "Deleted"})


# =========================================================
# PUBLIC PRODUCTS
# =========================================================
@api_view(["GET"])
@permission_classes([AllowAny])
def public_products(request):
    products = Product.objects.filter(is_active=True)
    return Response(ProductSerializer(products, many=True).data)


# =========================================================
# ADMIN USERS
# =========================================================
@api_view(["GET"])
@authentication_classes([JWTAuthentication])
@permission_classes([IsAuthenticated])
def admin_users(request):
    if not request.user.is_staff:
        return Response({"error": "Admin only"}, status=403)

    return Response([
        {
            "id": u.id,
            "email": u.email,
            "date_joined": u.date_joined.strftime("%Y-%m-%d"),
            "is_active": u.is_active,
        }
        for u in User.objects.filter(is_staff=False)
    ])


@api_view(["DELETE"])
@authentication_classes([JWTAuthentication])
@permission_classes([IsAuthenticated])
def admin_user_delete(request, pk):
    if not request.user.is_staff:
        return Response({"error": "Admin only"}, status=403)

    try:
        User.objects.get(pk=pk, is_staff=False).delete()
        return Response({"message": "User deleted"})
    except User.DoesNotExist:
        return Response({"error": "User not found"}, status=404)


# =========================================================
# REVIEWS
# =========================================================
@api_view(["POST"])
@authentication_classes([JWTAuthentication])
@permission_classes([IsAuthenticated])
def add_review(request):
    product = Product.objects.get(id=request.data["product_id"])
    review = Review.objects.create(
        product=product,
        user=request.user,
        rating=int(request.data["rating"]),
        comment=request.data["comment"],
    )
    return Response(ReviewSerializer(review).data, status=201)


@api_view(["GET"])
@permission_classes([AllowAny])
def product_reviews(request, product_id):
    reviews = Review.objects.filter(product_id=product_id)
    return Response(ReviewSerializer(reviews, many=True).data)


@api_view(["GET"])
@authentication_classes([JWTAuthentication])
@permission_classes([IsAuthenticated])
def admin_all_reviews(request):
    if not request.user.is_staff:
        return Response({"error": "Admin only"}, status=403)

    reviews = Review.objects.select_related("product", "user").order_by("-created_at")
    return Response(ReviewSerializer(reviews, many=True).data)


# =========================================================
# STRIPE CHECKOUT
# =========================================================
from django.contrib.auth import authenticate
from django.contrib.auth.models import User
from django.conf import settings
from django.core.files.storage import default_storage
from django.utils.timezone import now

from rest_framework.decorators import (
    api_view,
    permission_classes,
    parser_classes,
    authentication_classes,
)
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response
from rest_framework.parsers import MultiPartParser, FormParser
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.authentication import JWTAuthentication

from .models import Cart, CartItem, Product, Review, Order, OrderItem
from .serializers import CartItemSerializer, ProductSerializer, ReviewSerializer

import stripe
stripe.api_key = settings.STRIPE_SECRET_KEY


# =========================================================
# HELPERS
# =========================================================
def _get_or_create_cart(user):
    cart, _ = Cart.objects.get_or_create(user=user)
    return cart


def _save_image_and_get_url(file_obj):
    folder = "products"
    stamp = now().strftime("%Y%m%d%H%M%S")
    safe_name = f"{stamp}_{file_obj.name}"
    path = f"{folder}/{safe_name}"
    saved_path = default_storage.save(path, file_obj)
    return f"{settings.MEDIA_URL}{saved_path}"


# =========================================================
# CART
# =========================================================
@api_view(["GET"])
@authentication_classes([JWTAuthentication])
@permission_classes([IsAuthenticated])
def get_cart(request):
    cart = _get_or_create_cart(request.user)
    return Response(CartItemSerializer(cart.items.all(), many=True).data)


@api_view(["POST"])
@authentication_classes([JWTAuthentication])
@permission_classes([IsAuthenticated])
def add_to_cart(request):
    cart = _get_or_create_cart(request.user)
    data = request.data

    item, created = CartItem.objects.get_or_create(
        cart=cart,
        product_id=data.get("product_id"),
        defaults={
            "name": data.get("name", ""),
            "brand": data.get("brand", ""),
            "price": int(data.get("price", 0)),
            "quantity": int(data.get("quantity", 1)),
            "image": data.get("image", ""),
            "description": data.get("description", ""),
        },
    )

    return Response(
        CartItemSerializer(item).data,
        status=201 if created else 200,
    )


@api_view(["DELETE"])
@authentication_classes([JWTAuthentication])
@permission_classes([IsAuthenticated])
def remove_cart_item(request, pk):
    try:
        CartItem.objects.get(id=pk, cart__user=request.user).delete()
        return Response({"message": "Item removed"})
    except CartItem.DoesNotExist:
        return Response({"error": "Item not found"}, status=404)


@api_view(["PUT"])
@authentication_classes([JWTAuthentication])
@permission_classes([IsAuthenticated])
def update_cart_item(request, pk):
    try:
        item = CartItem.objects.get(id=pk, cart__user=request.user)
        qty = int(request.data.get("quantity", 1))
        if qty < 1:
            return Response({"error": "Invalid quantity"}, status=400)
        item.quantity = qty
        item.save()
        return Response(CartItemSerializer(item).data)
    except CartItem.DoesNotExist:
        return Response({"error": "Item not found"}, status=404)


# =========================================================
# USER AUTH
# =========================================================
@api_view(["POST"])
@permission_classes([AllowAny])
def user_register(request):
    email = request.data.get("email")
    password = request.data.get("password")

    if not email or not password:
        return Response({"error": "Email and password required"}, status=400)

    if User.objects.filter(username=email).exists():
        return Response({"error": "User already exists"}, status=400)

    User.objects.create_user(username=email, email=email, password=password)
    return Response({"message": "User registered"}, status=201)


@api_view(["POST"])
@permission_classes([AllowAny])
def user_login(request):
    user = authenticate(
        username=request.data.get("email"),
        password=request.data.get("password"),
    )

    if not user or user.is_staff:
        return Response({"error": "Invalid credentials"}, status=401)

    refresh = RefreshToken.for_user(user)
    return Response({
        "access": str(refresh.access_token),
        "refresh": str(refresh),
        "email": user.email,
        "role": "user",
    })


# =========================================================
# ADMIN AUTH
# =========================================================
@api_view(["POST"])
@permission_classes([AllowAny])
def admin_register(request):
    email = request.data.get("email")
    password = request.data.get("password")

    if not email or not password:
        return Response({"error": "Email and password required"}, status=400)

    if User.objects.filter(username=email).exists():
        return Response({"error": "Admin already exists"}, status=400)

    admin = User.objects.create_user(
        username=email,
        email=email,
        password=password,
    )
    admin.is_staff = True
    admin.is_superuser = True
    admin.is_active = True
    admin.save()

    return Response({"message": "Admin registered"}, status=201)


@api_view(["POST"])
@permission_classes([AllowAny])
def admin_login(request):
    user = authenticate(
        username=request.data.get("email"),
        password=request.data.get("password"),
    )

    if not user or not user.is_staff:
        return Response({"error": "Not admin"}, status=403)

    refresh = RefreshToken.for_user(user)
    return Response({
        "access": str(refresh.access_token),
        "refresh": str(refresh),
        "email": user.email,
        "role": "admin",
    })


# =========================================================
# ADMIN PRODUCTS ✅ GUARANTEED ADD WORKS
# =========================================================
@api_view(["GET", "POST"])
@authentication_classes([JWTAuthentication])
@permission_classes([IsAuthenticated])
@parser_classes([MultiPartParser, FormParser])
def admin_products(request):

    if not request.user.is_staff:
        return Response({"error": "Admin only"}, status=403)

    # ---------- GET ----------
    if request.method == "GET":
        products = Product.objects.filter(is_active=True)
        return Response(ProductSerializer(products, many=True).data)

    # ---------- POST ----------
    data = request.data.copy()
    data["is_active"] = True

    # 🔑 CRITICAL FIX: brand is REQUIRED by model
    if not data.get("brand"):
        data["brand"] = "Unknown"

    try:
        data["price"] = int(data.get("price"))
        data["stock"] = int(data.get("stock"))
    except Exception:
        return Response({"error": "Invalid price or stock"}, status=400)

    if "image" in request.FILES:
        data["image"] = _save_image_and_get_url(request.FILES["image"])
    else:
        data["image"] = ""

    serializer = ProductSerializer(data=data)

    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data, status=201)

    return Response(serializer.errors, status=400)


@api_view(["PUT", "PATCH", "DELETE"])
@authentication_classes([JWTAuthentication])
@permission_classes([IsAuthenticated])
@parser_classes([MultiPartParser, FormParser])
def admin_product_detail(request, pk):

    if not request.user.is_staff:
        return Response({"error": "Admin only"}, status=403)

    try:
        product = Product.objects.get(pk=pk)
    except Product.DoesNotExist:
        return Response({"error": "Not found"}, status=404)

    if request.method in ["PUT", "PATCH"]:
        data = request.data.copy()

        if not data.get("brand"):
            data["brand"] = product.brand or "Unknown"

        if "price" in data:
            data["price"] = int(data["price"])
        if "stock" in data:
            data["stock"] = int(data["stock"])

        if "image" in request.FILES:
            data["image"] = _save_image_and_get_url(request.FILES["image"])

        serializer = ProductSerializer(product, data=data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)

        return Response(serializer.errors, status=400)

    product.is_active = False
    product.save()
    return Response({"message": "Deleted"})


# =========================================================
# PUBLIC PRODUCTS
# =========================================================
@api_view(["GET"])
@permission_classes([AllowAny])
def public_products(request):
    products = Product.objects.filter(is_active=True)
    return Response(ProductSerializer(products, many=True).data)


# =========================================================
# ADMIN USERS
# =========================================================
@api_view(["GET"])
@authentication_classes([JWTAuthentication])
@permission_classes([IsAuthenticated])
def admin_users(request):
    if not request.user.is_staff:
        return Response({"error": "Admin only"}, status=403)

    return Response([
        {
            "id": u.id,
            "email": u.email,
            "date_joined": u.date_joined.strftime("%Y-%m-%d"),
            "is_active": u.is_active,
        }
        for u in User.objects.filter(is_staff=False)
    ])


@api_view(["DELETE"])
@authentication_classes([JWTAuthentication])
@permission_classes([IsAuthenticated])
def admin_user_delete(request, pk):
    if not request.user.is_staff:
        return Response({"error": "Admin only"}, status=403)

    try:
        User.objects.get(pk=pk, is_staff=False).delete()
        return Response({"message": "User deleted"})
    except User.DoesNotExist:
        return Response({"error": "User not found"}, status=404)
# =========================================================
# REVIEWS
# =========================================================
@api_view(["POST"])
@authentication_classes([JWTAuthentication])
@permission_classes([IsAuthenticated])
@parser_classes([MultiPartParser, FormParser])
def add_review(request):
    try:
        product = Product.objects.get(id=request.data.get("product_id"))
    except Product.DoesNotExist:
        return Response({"error": "Product not found"}, status=404)

    review = Review.objects.create(
        product=product,
        user=request.user,
        rating=int(request.data.get("rating", 5)),
        comment=request.data.get("comment", ""),
        image=request.FILES.get("image"),  # ✅ FILE, NOT URL
    )

    return Response(ReviewSerializer(review).data, status=201)




@api_view(["GET"])
@permission_classes([AllowAny])
def product_reviews(request, product_id):
    reviews = Review.objects.filter(product_id=product_id).order_by("-created_at")

    serializer = ReviewSerializer(
        reviews,
        many=True,
        context={"request": request}  # ✅ REQUIRED
    )

    return Response(serializer.data)



@api_view(["GET"])
@authentication_classes([JWTAuthentication])
@permission_classes([IsAuthenticated])
def admin_all_reviews(request):
    if not request.user.is_staff:
        return Response({"error": "Admin only"}, status=403)

    reviews = Review.objects.select_related("product", "user").order_by("-created_at")
    return Response(
    AdminReviewSerializer(
        reviews,
        many=True,
        context={"request": request}
    ).data
)



# =========================================================
# STRIPE CHECKOUT
# ========================================================
@api_view(["POST"])
@authentication_classes([JWTAuthentication])
@permission_classes([IsAuthenticated])
def checkout_single_item(request, item_id):
    cart, _ = Cart.objects.get_or_create(user=request.user)

    try:
        item = CartItem.objects.get(id=item_id, cart=cart)
    except CartItem.DoesNotExist:
        return Response({"error": "Item not found"}, status=404)

    session = stripe.checkout.Session.create(
        mode="payment",
        payment_method_types=["card"],
        line_items=[
            {
                "price_data": {
                    "currency": "inr",
                    "product_data": {"name": item.name},
                    "unit_amount": int(item.price * 100),
                },
                "quantity": item.quantity,
            }
        ],
        success_url="http://localhost:5174/orders?success=true&session_id={CHECKOUT_SESSION_ID}",
        cancel_url="http://localhost:5174/cart?cancel=true",
        metadata={
            "user_id": request.user.id,
            "checkout_type": "single",
            "item_id": str(item.id),
        },
    )

    return Response({"url": session.url})


@api_view(["POST"])
@authentication_classes([JWTAuthentication])
@permission_classes([IsAuthenticated])
def checkout_cart(request):
    cart = Cart.objects.get(user=request.user)
    items = cart.items.all()

    if not items.exists():
        return Response({"error": "Cart empty"}, status=400)

    line_items = []
    for item in items:
        line_items.append(
            {
                "price_data": {
                    "currency": "inr",
                    "product_data": {"name": item.name},
                    "unit_amount": int(item.price * 100),
                },
                "quantity": item.quantity,
            }
        )

    session = stripe.checkout.Session.create(
        mode="payment",
        payment_method_types=["card"],
        line_items=line_items,
        success_url="http://localhost:5174/orders?success=true&session_id={CHECKOUT_SESSION_ID}",
        cancel_url="http://localhost:5174/cart?cancel=true",
        metadata={
            "user_id": request.user.id,
            "checkout_type": "cart",
        },
    )

    return Response({"url": session.url})


@api_view(["POST"])
@permission_classes([AllowAny])
def stripe_webhook(request):
    payload = request.body
    sig_header = request.META.get("HTTP_STRIPE_SIGNATURE")

    try:
        event = stripe.Webhook.construct_event(
            payload,
            sig_header,
            settings.STRIPE_WEBHOOK_SECRET,
        )
    except Exception:
        return Response(status=400)

    if event["type"] != "checkout.session.completed":
        return Response(status=200)

    session = event["data"]["object"]

    if Order.objects.filter(stripe_session_id=session["id"]).exists():
        return Response(status=200)

    user = User.objects.get(id=session["metadata"]["user_id"])
    checkout_type = session["metadata"].get("checkout_type")

    order = Order.objects.create(
        user=user,
        total=session["amount_total"] // 100,
        payment_status="Paid",
        stripe_session_id=session["id"],
    )

    cart = Cart.objects.get(user=user)

    if checkout_type == "single":
        item = CartItem.objects.get(
            id=session["metadata"]["item_id"],
            cart=cart,
        )
        OrderItem.objects.create(
            order=order,
            name=item.name,
            brand=item.brand,
            price=item.price,
            quantity=item.quantity,
            image=item.image,
        )
        item.delete()
    else:
        for item in cart.items.all():
            OrderItem.objects.create(
                order=order,
                name=item.name,
                brand=item.brand,
                price=item.price,
                quantity=item.quantity,
                image=item.image,
            )
        cart.items.all().delete()

    return Response(status=200)
# =========================================================
# ORDERS (USER)
# =========================================================
@api_view(["GET"])
@authentication_classes([JWTAuthentication])
@permission_classes([IsAuthenticated])
def get_user_orders(request):
    orders = Order.objects.filter(user=request.user).order_by("-created_at")

    data = []
    for order in orders:
        data.append({
            "id": order.id,
            "total": order.total,
            "payment_status": order.payment_status,
            "status": order.status,
            "date": order.created_at,   # ✅ FIXED
            "items": [
                {
                    "name": item.name,
                    "price": item.price,
                    "qty": item.quantity,
                    "image": item.image,
                }
                for item in order.items.all()
            ],
        })

    return Response(data)

# GET all orders (admin)
# GET all orders (admin)
@api_view(["GET", "PATCH"])
@authentication_classes([JWTAuthentication])
@permission_classes([IsAuthenticated])
def admin_orders(request):
    if not request.user.is_staff:
        return Response({"error": "Admin only"}, status=403)

    if request.method == "GET":
        orders = Order.objects.all().order_by("-created_at")

        data = []
        for o in orders:
            items = []
            for i in o.items.all():
                image_url = None
                if i.image:
                    image_url = request.build_absolute_uri(i.image)

                items.append({
                    "name": i.name,
                    "qty": i.quantity,
                    "price": i.price,
                    "image": image_url,   # ✅ FULL URL
                })

            data.append({
                "id": o.id,
                "user": o.user.email,
                "total": o.total,
                "payment_status": o.payment_status,
                "status": o.status,
                "created_at": o.created_at,
                "items": items,
            })

        return Response(data)

    # ---------- PATCH (UPDATE STATUS) ----------
    order = Order.objects.get(id=request.data["order_id"])
    new_status = request.data["status"]

    order.status = new_status
    order.save()

    # 📧 EMAIL NOTIFICATIONS
    if new_status == "Shipped":
        send_mail(
            subject=f"Your  Ordered Product  has been shipped 🚚",
            message=(
                f"Dear {order.user.email},\n\n"
                f"We’re happy to inform you that your SportKart order #{order.id} "
                f"has been successfully shipped.\n\n"
                f"Your package is on its way and will be delivered shortly.\n\n"
                f"Warm regards,\n"
                f"SportKart Team"
            ),
            from_email=None,
            recipient_list=[order.user.email],
            fail_silently=False,
        )

    elif new_status == "Delivered":
        send_mail(
            subject=f"Your Ordered Product  has been delivered ✅",
            message=(
                f"Dear {order.user.email},\n\n"
                f"We’re pleased to let you know that your SportKart order #{order.id} "
                f"has been successfully delivered.\n\n"
                f"We hope you enjoy your purchase.\n\n"
                f"Thank you for shopping with SportKart.\n\n"
                f"Warm regards,\n"
                f"SportKart Team"
            ),
            from_email=None,
            recipient_list=[order.user.email],
            fail_silently=False,
        )

    return Response({"message": "Order updated"})
# ================= CONTACT (PUBLIC) =================
@api_view(["POST"])
@permission_classes([AllowAny])
def contact_create(request):
    serializer = ContactMessageSerializer(data=request.data)
    if serializer.is_valid():
        serializer.save()
        return Response({"message": "Message sent successfully"}, status=201)

    return Response(serializer.errors, status=400)


# ================= CONTACT (ADMIN) =================
@api_view(["GET"])
@authentication_classes([JWTAuthentication])
@permission_classes([IsAuthenticated])
def admin_contact_messages(request):
    if not request.user.is_staff:
        return Response({"error": "Admin only"}, status=403)

    messages = ContactMessage.objects.all().order_by("-created_at")
    serializer = ContactMessageSerializer(messages, many=True)
    return Response(serializer.data)
