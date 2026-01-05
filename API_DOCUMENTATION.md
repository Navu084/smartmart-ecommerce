# SmartMart API Documentation

## Base URL
```
Development: http://localhost:5000/api
Production: https://api.yourdomain.com/api
```

## Authentication
Most endpoints require authentication using JWT tokens. Include the token in the Authorization header:
```
Authorization: Bearer <your_jwt_token>
```

---

## 🔐 Authentication Endpoints

### Register User
**POST** `/auth/register`

Create a new user account.

**Request Body:**
```json
{
  "firstName": "John",
  "lastName": "Doe",
  "email": "john@example.com",
  "password": "Password123",
  "phone": "1234567890"
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "_id": "user_id",
      "firstName": "John",
      "lastName": "Doe",
      "email": "john@example.com",
      "role": "customer"
    },
    "token": "jwt_token_here"
  }
}
```

### Login
**POST** `/auth/login`

Authenticate user and get JWT token.

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "Password123"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": { /* user object */ },
    "token": "jwt_token_here"
  }
}
```

### Get Current User
**GET** `/auth/me`

Get currently authenticated user details.

**Headers:** `Authorization: Bearer <token>`

**Response (200):**
```json
{
  "success": true,
  "data": {
    "_id": "user_id",
    "firstName": "John",
    "lastName": "Doe",
    "email": "john@example.com",
    "role": "customer",
    "addresses": []
  }
}
```

### Update Profile
**PUT** `/auth/profile`

Update user profile information.

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "firstName": "John",
  "lastName": "Smith",
  "phone": "9876543210"
}
```

### Change Password
**PUT** `/auth/change-password`

Change user password.

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "currentPassword": "OldPassword123",
  "newPassword": "NewPassword123",
  "confirmPassword": "NewPassword123"
}
```

### Forgot Password
**POST** `/auth/forgot-password`

Request password reset email.

**Request Body:**
```json
{
  "email": "john@example.com"
}
```

### Reset Password
**POST** `/auth/reset-password/:token`

Reset password using token from email.

**Request Body:**
```json
{
  "password": "NewPassword123",
  "confirmPassword": "NewPassword123"
}
```

---

## 📦 Product Endpoints

### Get All Products
**GET** `/products`

Get paginated list of products with optional filters.

**Query Parameters:**
- `page` (number): Page number (default: 1)
- `limit` (number): Items per page (default: 10, max: 100)
- `sort` (string): Sort field (e.g., 'price', '-price', 'name', '-createdAt')
- `category` (string): Filter by category ID
- `subcategory` (string): Filter by subcategory ID
- `minPrice` (number): Minimum price filter
- `maxPrice` (number): Maximum price filter
- `search` (string): Search in name, description, tags
- `isFeatured` (boolean): Filter featured products
- `isAvailable` (boolean): Filter available products

**Example:**
```
GET /products?page=1&limit=10&category=cat_id&minPrice=10&maxPrice=100&sort=-price
```

**Response (200):**
```json
{
  "success": true,
  "count": 10,
  "total": 50,
  "page": 1,
  "pages": 5,
  "data": [
    {
      "_id": "product_id",
      "name": "Product Name",
      "description": "Product description",
      "sku": "SKU-001",
      "price": 29.99,
      "discount": 10,
      "finalPrice": 26.99,
      "stock": 100,
      "category": {
        "_id": "cat_id",
        "name": "Category Name"
      },
      "images": [
        {
          "url": "image_url",
          "alt": "Product image"
        }
      ],
      "ratings": {
        "average": 4.5,
        "count": 10
      }
    }
  ]
}
```

### Get Single Product
**GET** `/products/:id`

Get detailed information about a specific product.

**Response (200):**
```json
{
  "success": true,
  "data": {
    "_id": "product_id",
    "name": "Product Name",
    "description": "Detailed description",
    "sku": "SKU-001",
    "price": 29.99,
    "finalPrice": 26.99,
    "stock": 100,
    "reviews": [
      {
        "user": {
          "firstName": "John",
          "lastName": "Doe"
        },
        "rating": 5,
        "comment": "Great product!",
        "createdAt": "2024-01-01T00:00:00.000Z"
      }
    ]
  }
}
```

### Create Product
**POST** `/products`

Create a new product (Admin/StoreManager only).

**Headers:** `Authorization: Bearer <admin_token>`

**Request Body:**
```json
{
  "name": "New Product",
  "description": "Product description",
  "shortDescription": "Short desc",
  "sku": "SKU-NEW-001",
  "category": "category_id",
  "price": 49.99,
  "stock": 50,
  "unit": "piece",
  "discount": 0,
  "brand": "Brand Name",
  "tags": ["tag1", "tag2"]
}
```

### Update Product
**PUT** `/products/:id`

Update product details (Admin/StoreManager only).

**Headers:** `Authorization: Bearer <admin_token>`

**Request Body:**
```json
{
  "price": 54.99,
  "stock": 75,
  "discount": 10
}
```

### Delete Product
**DELETE** `/products/:id`

Soft delete a product (Admin only).

**Headers:** `Authorization: Bearer <admin_token>`

### Add Product Review
**POST** `/products/:id/reviews`

Add a review to a product.

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "rating": 5,
  "comment": "Excellent product!"
}
```

---

## 🛒 Cart Endpoints

### Get Cart
**GET** `/cart`

Get current user's cart.

**Headers:** `Authorization: Bearer <token>`

**Response (200):**
```json
{
  "success": true,
  "data": {
    "_id": "cart_id",
    "user": "user_id",
    "items": [
      {
        "product": {
          "_id": "product_id",
          "name": "Product Name",
          "price": 29.99
        },
        "quantity": 2,
        "price": 29.99,
        "finalPrice": 26.99,
        "subtotal": 53.98
      }
    ],
    "totals": {
      "subtotal": 53.98,
      "discount": 6.00,
      "tax": 5.40,
      "shipping": 5.00,
      "total": 58.38
    }
  }
}
```

### Add to Cart
**POST** `/cart/items`

Add item to cart.

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "productId": "product_id",
  "quantity": 2
}
```

### Update Cart Item
**PUT** `/cart/items/:productId`

Update item quantity in cart.

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "quantity": 3
}
```

### Remove from Cart
**DELETE** `/cart/items/:productId`

Remove item from cart.

**Headers:** `Authorization: Bearer <token>`

### Clear Cart
**DELETE** `/cart`

Remove all items from cart.

**Headers:** `Authorization: Bearer <token>`

---

## 📋 Order Endpoints

### Create Order
**POST** `/orders`

Create a new order from cart items.

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "items": [
    {
      "product": "product_id",
      "quantity": 2
    }
  ],
  "shippingAddress": {
    "firstName": "John",
    "lastName": "Doe",
    "email": "john@example.com",
    "phone": "1234567890",
    "street": "123 Main St",
    "city": "New York",
    "state": "NY",
    "zipCode": "10001",
    "country": "USA"
  },
  "sameAsShipping": true,
  "paymentMethod": "card",
  "notes": {
    "customer": "Please deliver after 5 PM"
  }
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "Order created successfully",
  "data": {
    "_id": "order_id",
    "orderNumber": "ORD-20240101-0001",
    "user": "user_id",
    "items": [ /* order items */ ],
    "totals": {
      "subtotal": 100.00,
      "tax": 10.00,
      "shipping": 5.00,
      "total": 115.00
    },
    "orderStatus": "pending",
    "paymentStatus": "pending"
  }
}
```

### Get My Orders
**GET** `/orders/my-orders`

Get current user's orders.

**Headers:** `Authorization: Bearer <token>`

**Query Parameters:**
- `page`, `limit`, `sort`, `status`

### Get Order Details
**GET** `/orders/:id`

Get specific order details.

**Headers:** `Authorization: Bearer <token>`

### Cancel Order
**PUT** `/orders/:id/cancel`

Cancel an order.

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "reason": "Changed my mind"
}
```

### Update Order Status (Admin)
**PUT** `/orders/:id/status`

Update order status (Admin/StoreManager only).

**Headers:** `Authorization: Bearer <admin_token>`

**Request Body:**
```json
{
  "status": "shipped",
  "note": "Order shipped via FedEx",
  "tracking": {
    "carrier": "FedEx",
    "trackingNumber": "1234567890",
    "trackingUrl": "https://fedex.com/track/1234567890",
    "estimatedDelivery": "2024-01-10"
  }
}
```

---

## 💳 Payment Endpoints

### Create Payment Intent
**POST** `/payments/create-intent`

Create Stripe payment intent for an order.

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "orderId": "order_id"
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "clientSecret": "pi_xxx_secret_xxx",
    "paymentIntentId": "pi_xxx",
    "paymentId": "payment_id"
  }
}
```

### Confirm Payment
**POST** `/payments/confirm`

Confirm payment after Stripe processing.

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "paymentIntentId": "pi_xxx"
}
```

### Get My Payments
**GET** `/payments/my-payments`

Get user's payment history.

**Headers:** `Authorization: Bearer <token>`

---

## 🏷️ Category Endpoints

### Get All Categories
**GET** `/categories`

Get all categories.

**Query Parameters:**
- `parentOnly` (boolean): Get only parent categories

**Response (200):**
```json
{
  "success": true,
  "count": 5,
  "data": [
    {
      "_id": "cat_id",
      "name": "Electronics",
      "slug": "electronics",
      "description": "Electronic items",
      "image": "category_image_url",
      "parentCategory": null
    }
  ]
}
```

### Get Category
**GET** `/categories/:id`

Get category with subcategories.

---

## ❌ Error Responses

All endpoints may return these error responses:

**400 Bad Request:**
```json
{
  "success": false,
  "message": "Validation error",
  "errors": [
    {
      "field": "email",
      "message": "Please provide a valid email"
    }
  ]
}
```

**401 Unauthorized:**
```json
{
  "success": false,
  "message": "Not authorized to access this route"
}
```

**403 Forbidden:**
```json
{
  "success": false,
  "message": "User role 'customer' is not authorized"
}
```

**404 Not Found:**
```json
{
  "success": false,
  "message": "Resource not found"
}
```

**500 Server Error:**
```json
{
  "success": false,
  "message": "Server Error"
}
```

---

## 📊 Rate Limiting

- **Window**: 15 minutes
- **Max Requests**: 100 per window
- **Response when exceeded**:
```json
{
  "message": "Too many requests from this IP, please try again later."
}
```

---

## 🔗 Webhook Endpoints

### Stripe Webhook
**POST** `/payments/webhook`

Stripe webhook for payment events (No authentication required).

**Headers:**
- `stripe-signature`: Webhook signature

---

**API Version**: 1.0.0  
**Last Updated**: January 2024
