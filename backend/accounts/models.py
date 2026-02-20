from django.db import models
from django.contrib.auth.models import User
from django.core.validators import RegexValidator


# ================= USER PROFILE =================
class UserProfile(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name="profile")
    phone = models.CharField(
        max_length=15,
        blank=True,
        validators=[RegexValidator(r"^\+?1?\d{9,15}$")]
    )
    address = models.TextField(blank=True)
    city = models.CharField(max_length=100, blank=True)
    state = models.CharField(max_length=100, blank=True)
    postal_code = models.CharField(max_length=20, blank=True)
    country = models.CharField(max_length=100, blank=True)

    def __str__(self):
        return f"{self.user.username} Profile"


# ================= PRODUCT =================
class Product(models.Model):
    name = models.CharField(max_length=150)
    brand = models.CharField(max_length=150)
    price = models.PositiveIntegerField()
    stock = models.PositiveIntegerField(default=0)

    rating = models.FloatField(default=0)
    reviews = models.PositiveIntegerField(default=0)

    image = models.CharField(max_length=255, blank=True)
    description = models.TextField(blank=True)

    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.name} ({self.brand})"


# ================= PRODUCT REVIEW =================
class Review(models.Model):
    product = models.ForeignKey(Product, on_delete=models.CASCADE)
    user = models.ForeignKey(User, on_delete=models.CASCADE)
    rating = models.IntegerField()
    comment = models.TextField()
    image = models.ImageField(upload_to="reviews/", null=True, blank=True)  # ✅ ADD
    created_at = models.DateTimeField(auto_now_add=True)




# ================= CART =================
class Cart(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name="cart")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"Cart({self.user.username})"


# ================= CART ITEM =================
class CartItem(models.Model):
    cart = models.ForeignKey(Cart, on_delete=models.CASCADE, related_name="items")

    product_ref = models.ForeignKey(
        Product,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="cart_items"
    )

    product_id = models.IntegerField()
    name = models.CharField(max_length=150)
    brand = models.CharField(max_length=150, blank=True, default="")
    price = models.PositiveIntegerField()
    quantity = models.PositiveIntegerField(default=1)
    image = models.CharField(max_length=255, blank=True, default="")
    description = models.TextField(blank=True, default="")

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        unique_together = ("cart", "product_id")

    def __str__(self):
        return f"{self.name} x {self.quantity}"


# ================= ORDER =================
class Order(models.Model):

    PAYMENT_STATUS_CHOICES = (
        ("Paid", "Paid"),
        ("Pending", "Pending"),
        ("Failed", "Failed"),
    )

    ORDER_STATUS_CHOICES = (
        ("Pending", "Pending"),
        ("Shipped", "Shipped"),
        ("Delivered", "Delivered"),
    )

    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="orders"
    )
    total = models.PositiveIntegerField()

    stripe_session_id = models.CharField(
        max_length=255,
        blank=True,
        null=True
    )

    payment_status = models.CharField(
        max_length=20,
        choices=PAYMENT_STATUS_CHOICES,
        default="Paid"
    )

    status = models.CharField(
        max_length=20,
        choices=ORDER_STATUS_CHOICES,
        default="Pending"
    )

    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Order #{self.id} - {self.user.email}"


# ================= ORDER ITEM =================
class OrderItem(models.Model):
    order = models.ForeignKey(
        Order,
        on_delete=models.CASCADE,
        related_name="items"
    )
    name = models.CharField(max_length=150)
    brand = models.CharField(max_length=150, blank=True)
    price = models.PositiveIntegerField()
    quantity = models.PositiveIntegerField()
    image = models.CharField(max_length=255, blank=True)
    description = models.TextField(blank=True, default="")

    def __str__(self):
        return f"{self.name} x {self.quantity}"
# ================= CONTACT MESSAGE =================c# accounts/models.py

class ContactMessage(models.Model):
    name = models.CharField(max_length=100)
    email = models.EmailField()
    subject = models.CharField(max_length=200)
    message = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.name} - {self.subject}"

