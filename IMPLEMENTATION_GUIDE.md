# SmartMart - Complete Implementation Guide

## 📁 Project Structure

```
SmartMart/
├── backend/                          # Node.js/Express Backend
│   ├── src/
│   │   ├── config/                   # Configuration files
│   │   │   ├── database.js          # MongoDB connection
│   │   │   ├── logger.js            # Winston logger setup
│   │   │   └── stripe.js            # Stripe configuration
│   │   ├── controllers/              # Route controllers
│   │   │   ├── authController.js    # Authentication logic
│   │   │   ├── productController.js # Product CRUD
│   │   │   ├── categoryController.js# Category management
│   │   │   ├── cartController.js    # Cart operations
│   │   │   ├── orderController.js   # Order processing
│   │   │   └── paymentController.js # Payment handling
│   │   ├── middleware/               # Custom middleware
│   │   │   ├── auth.js              # JWT authentication
│   │   │   ├── errorHandler.js      # Error handling
│   │   │   └── validate.js          # Request validation
│   │   ├── models/                   # Mongoose models
│   │   │   ├── User.js              # User schema
│   │   │   ├── Product.js           # Product schema
│   │   │   ├── Category.js          # Category schema
│   │   │   ├── Cart.js              # Cart schema
│   │   │   ├── Order.js             # Order schema
│   │   │   └── Payment.js           # Payment schema
│   │   ├── routes/                   # API routes
│   │   │   ├── authRoutes.js
│   │   │   ├── productRoutes.js
│   │   │   ├── categoryRoutes.js
│   │   │   ├── cartRoutes.js
│   │   │   ├── orderRoutes.js
│   │   │   └── paymentRoutes.js
│   │   ├── validators/               # Joi validation schemas
│   │   │   ├── authValidator.js
│   │   │   ├── productValidator.js
│   │   │   └── orderValidator.js
│   │   └── utils/                    # Utility functions
│   ├── tests/                        # API tests
│   │   ├── auth.test.js
│   │   ├── products.test.js
│   │   ├── orders.test.js
│   │   └── payments.test.js
│   ├── logs/                         # Application logs
│   ├── public/                       # Static files
│   ├── .env                          # Environment variables
│   ├── package.json
│   ├── server.js                     # Entry point
│   └── Dockerfile
├── frontend/                         # Next.js Frontend
│   ├── public/                       # Static assets
│   ├── src/
│   │   ├── components/               # React components
│   │   │   ├── layout/
│   │   │   │   ├── Header.js
│   │   │   │   ├── Footer.js
│   │   │   │   └── Layout.js
│   │   │   ├── products/
│   │   │   │   ├── ProductCard.js
│   │   │   │   ├── ProductList.js
│   │   │   │   └── ProductFilter.js
│   │   │   ├── cart/
│   │   │   │   ├── CartItem.js
│   │   │   │   └── CartSummary.js
│   │   │   └── common/
│   │   │       ├── Button.js
│   │   │       ├── Input.js
│   │   │       └── Loading.js
│   │   ├── contexts/                 # React contexts
│   │   │   ├── AuthContext.js
│   │   │   └── CartContext.js
│   │   ├── hooks/                    # Custom hooks
│   │   │   ├── useAuth.js
│   │   │   └── useCart.js
│   │   ├── pages/                    # Next.js pages
│   │   │   ├── index.js             # Home page
│   │   │   ├── login.js             # Login page
│   │   │   ├── register.js          # Registration
│   │   │   ├── products/
│   │   │   │   ├── index.js         # Product listing
│   │   │   │   └── [id].js          # Product details
│   │   │   ├── cart.js              # Cart page
│   │   │   ├── checkout.js          # Checkout page
│   │   │   ├── orders/
│   │   │   │   ├── index.js         # Order history
│   │   │   │   └── [id].js          # Order details
│   │   │   ├── profile.js           # User profile
│   │   │   └── admin/
│   │   │       ├── dashboard.js
│   │   │       ├── products.js
│   │   │       ├── orders.js
│   │   │       └── users.js
│   │   ├── services/                 # API services
│   │   │   ├── api.js               # Axios instance
│   │   │   └── index.js             # Service methods
│   │   └── styles/                   # CSS files
│   │       └── globals.css
│   ├── .env.local                    # Frontend env vars
│   ├── next.config.js
│   ├── tailwind.config.js
│   ├── package.json
│   └── Dockerfile
├── .env.example                      # Environment template
├── docker-compose.yml                # Docker orchestration
└── README.md                         # Project documentation
```

## 🚀 Quick Start Guide

### Prerequisites

- **Node.js**: v18.0.0 or higher
- **MongoDB**: v5.0 or higher
- **npm**: v9.0.0 or higher
- **Docker** (optional): Latest version

### Step 1: Clone and Setup

```bash
# Clone the repository
git clone <repository-url>
cd SmartMart

# Copy environment file
cp .env.example .env
```

### Step 2: Configure Environment Variables

Edit `.env` file with your configuration:

```env
# Database
MONGODB_URI=mongodb://localhost:27017/smartmart

# JWT
JWT_SECRET=your-super-secret-key-min-32-characters-long

# Stripe (Get from https://stripe.com/docs/keys)
STRIPE_SECRET_KEY=sk_test_your_key
STRIPE_PUBLISHABLE_KEY=pk_test_your_key
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret

# Email (Gmail example)
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-password

# Frontend URL
FRONTEND_URL=http://localhost:3000
```

### Step 3: Install Dependencies

```bash
# Backend dependencies
cd backend
npm install

# Frontend dependencies
cd ../frontend
npm install
```

### Step 4: Start MongoDB

**Option A: Local MongoDB**
```bash
mongod
```

**Option B: Docker**
```bash
docker run -d -p 27017:27017 --name smartmart-mongo mongo:latest
```

### Step 5: Run the Application

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

**Access the application:**
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000
- API Health: http://localhost:5000/health

## 🐳 Docker Deployment

### Development Environment

```bash
# Build and start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down

# Rebuild after changes
docker-compose up -d --build
```

### Production Environment

```bash
# Use production compose file
docker-compose -f docker-compose.prod.yml up -d

# Scale backend instances
docker-compose -f docker-compose.prod.yml up -d --scale backend=3
```

## 🧪 Testing

### Run Backend Tests

```bash
cd backend

# Run all tests
npm test

# Run with coverage
npm run test:coverage

# Run specific test file
npm test -- tests/auth.test.js
```

### Test Coverage

The test suite includes:
- ✅ Authentication (register, login, password reset)
- ✅ Product CRUD operations
- ✅ Order management
- ✅ Payment processing
- ✅ Cart operations

## 📊 Database Schema

### User Collection
```javascript
{
  firstName: String,
  lastName: String,
  email: String (unique),
  password: String (hashed),
  phone: String,
  role: ['customer', 'admin', 'storeManager'],
  addresses: [{
    addressType: String,
    street: String,
    city: String,
    state: String,
    zipCode: String,
    country: String,
    isDefault: Boolean
  }],
  isActive: Boolean,
  createdAt: Date,
  updatedAt: Date
}
```

### Product Collection
```javascript
{
  name: String,
  slug: String (auto-generated),
  description: String,
  sku: String (unique),
  category: ObjectId (ref: Category),
  price: Number,
  discount: Number,
  finalPrice: Number (calculated),
  stock: Number,
  images: [{ url: String, alt: String }],
  ratings: { average: Number, count: Number },
  reviews: [{
    user: ObjectId,
    rating: Number,
    comment: String
  }],
  isActive: Boolean,
  createdAt: Date,
  updatedAt: Date
}
```

### Order Collection
```javascript
{
  orderNumber: String (auto-generated),
  user: ObjectId (ref: User),
  items: [{
    product: ObjectId,
    name: String,
    quantity: Number,
    price: Number,
    finalPrice: Number
  }],
  shippingAddress: Object,
  totals: {
    subtotal: Number,
    tax: Number,
    shipping: Number,
    total: Number
  },
  paymentStatus: String,
  orderStatus: String,
  statusHistory: Array,
  createdAt: Date,
  updatedAt: Date
}
```

## 🔐 API Authentication

### Getting a Token

```bash
# Register
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "John",
    "lastName": "Doe",
    "email": "john@example.com",
    "password": "Password123"
  }'

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "Password123"
  }'
```

### Using the Token

```bash
curl -X GET http://localhost:5000/api/auth/me \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

## 📝 API Endpoints Summary

### Authentication (`/api/auth`)
- `POST /register` - Register new user
- `POST /login` - User login
- `GET /me` - Get current user (Protected)
- `PUT /profile` - Update profile (Protected)
- `POST /forgot-password` - Request password reset
- `POST /reset-password/:token` - Reset password

### Products (`/api/products`)
- `GET /` - Get all products (Public)
- `GET /:id` - Get single product (Public)
- `POST /` - Create product (Admin)
- `PUT /:id` - Update product (Admin)
- `DELETE /:id` - Delete product (Admin)
- `POST /:id/reviews` - Add review (Protected)

### Cart (`/api/cart`)
- `GET /` - Get cart (Protected)
- `POST /items` - Add to cart (Protected)
- `PUT /items/:productId` - Update quantity (Protected)
- `DELETE /items/:productId` - Remove item (Protected)
- `DELETE /` - Clear cart (Protected)

### Orders (`/api/orders`)
- `POST /` - Create order (Protected)
- `GET /my-orders` - Get user orders (Protected)
- `GET /:id` - Get order details (Protected)
- `PUT /:id/cancel` - Cancel order (Protected)
- `GET /admin/all` - Get all orders (Admin)
- `PUT /:id/status` - Update status (Admin)

### Payments (`/api/payments`)
- `POST /create-intent` - Create payment intent (Protected)
- `POST /confirm` - Confirm payment (Protected)
- `GET /my-payments` - Get user payments (Protected)
- `POST /:id/refund` - Refund payment (Admin)

## 🔒 Security Features

1. **Password Hashing**: bcrypt with 10 salt rounds
2. **JWT Authentication**: Secure token-based auth
3. **Input Validation**: Joi schemas for all inputs
4. **Rate Limiting**: 100 requests per 15 minutes
5. **CORS**: Configured for specific origins
6. **Helmet.js**: Security headers
7. **MongoDB Sanitization**: Prevents injection
8. **XSS Protection**: Input sanitization

## 🎯 User Roles & Permissions

### Customer
- Browse products
- Add to cart
- Place orders
- Track orders
- Manage profile
- Add reviews

### Store Manager
- All customer permissions
- Update inventory
- View store reports
- Manage orders

### Admin
- All permissions
- Manage users
- Manage products
- Manage categories
- View analytics
- Process refunds

## 📈 Performance Optimization

1. **Database Indexing**: Optimized queries
2. **Pagination**: Limit results per page
3. **Caching**: Redis (optional)
4. **Image Optimization**: Next.js Image component
5. **Code Splitting**: Automatic with Next.js
6. **Lazy Loading**: Components and images

## 🐛 Troubleshooting

### MongoDB Connection Error
```bash
# Check if MongoDB is running
mongod --version

# Start MongoDB
mongod

# Or use Docker
docker start smartmart-mongo
```

### Port Already in Use
```bash
# Find process using port 5000
lsof -i :5000

# Kill the process
kill -9 <PID>
```

### Module Not Found
```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

## 📞 Support & Contact

For issues and questions:
- Email: support@smartmart.com
- GitHub Issues: [Create an issue]
- Documentation: [Full docs]

## 📄 License

This project is licensed under the MIT License.

---

**Built with ❤️ for production use**
