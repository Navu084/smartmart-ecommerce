<<<<<<< HEAD
# smartmart-ecommerce
Full-stack MERN e-commerce platform for grocery/retail
=======
# SmartMart - Complete Retail Management System

## 🚀 Overview

SmartMart is a production-ready, full-stack retail management application designed for both online and in-store operations. Built with modern technologies and best practices, it provides a scalable solution for grocery and retail businesses.

## 📋 Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Architecture](#architecture)
- [Getting Started](#getting-started)
- [API Documentation](#api-documentation)
- [Testing](#testing)
- [Deployment](#deployment)
- [Security](#security)
- [Contributing](#contributing)

## ✨ Features

### Customer Features
- 🔐 User authentication (signup, login, password reset)
- 🛍️ Product browsing by categories
- 🔍 Advanced product search
- 🛒 Shopping cart management
- 💳 Secure online payments (Stripe)
- 📦 Order tracking and history
- 👤 Profile management
- ⭐ Product reviews and ratings

### Admin Features
- 📊 Comprehensive dashboard with analytics
- 👥 User management
- 📦 Product & inventory management
- 🏷️ Category management
- 📋 Order management
- 💰 Payment tracking
- 📈 Sales reports and analytics
- 🚨 Low stock alerts

### Store Manager Features
- 📦 Inventory updates
- 📋 Order fulfillment
- 📊 Store-level reports

## 🛠️ Tech Stack

### Frontend
- **Framework**: React.js with Next.js
- **Styling**: Tailwind CSS
- **State Management**: React Context API + Hooks
- **HTTP Client**: Axios
- **Form Validation**: React Hook Form + Yup
- **UI Components**: Custom components with Headless UI

### Backend
- **Runtime**: Node.js (v18+)
- **Framework**: Express.js
- **Authentication**: JWT (JSON Web Tokens)
- **Validation**: Joi
- **Security**: Helmet, CORS, Rate Limiting
- **File Upload**: Multer
- **Email**: Nodemailer

### Database
- **Database**: MongoDB
- **ODM**: Mongoose
- **Caching**: Redis (optional)

### Payment
- **Gateway**: Stripe (Test Mode)

### Testing
- **API Testing**: Mocha + Chai + Supertest
- **Coverage**: NYC/Istanbul

### DevOps
- **Containerization**: Docker + Docker Compose
- **Environment**: dotenv
- **Process Manager**: PM2
- **Logging**: Winston + Morgan

## 🏗️ Architecture

```
SmartMart/
├── backend/                 # Node.js/Express backend
│   ├── src/
│   │   ├── config/         # Configuration files
│   │   ├── controllers/    # Route controllers
│   │   ├── middleware/     # Custom middleware
│   │   ├── models/         # Mongoose models
│   │   ├── routes/         # API routes
│   │   ├── services/       # Business logic
│   │   ├── utils/          # Utility functions
│   │   └── validators/     # Request validators
│   ├── tests/              # API tests
│   └── server.js           # Entry point
├── frontend/               # React/Next.js frontend
│   ├── public/             # Static assets
│   ├── src/
│   │   ├── components/     # React components
│   │   ├── contexts/       # React contexts
│   │   ├── hooks/          # Custom hooks
│   │   ├── pages/          # Next.js pages
│   │   ├── services/       # API services
│   │   ├── styles/         # CSS files
│   │   └── utils/          # Utility functions
│   └── next.config.js      # Next.js config
├── docker-compose.yml      # Docker orchestration
├── .env.example           # Environment template
└── README.md              # This file
```

## 🚀 Getting Started

### Prerequisites

- Node.js (v18 or higher)
- MongoDB (v5 or higher)
- npm or yarn
- Docker (optional)

### Local Development Setup

1. **Clone the repository**
```bash
git clone <repository-url>
cd SmartMart
```

2. **Environment Configuration**
```bash
# Copy environment template
cp .env.example .env

# Edit .env with your configuration
```

3. **Install Dependencies**
```bash
# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

4. **Start MongoDB**
```bash
# Using Docker
docker run -d -p 27017:27017 --name smartmart-mongo mongo:latest

# Or use local MongoDB installation
mongod
```

5. **Run the Application**
```bash
# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Frontend
cd frontend
npm run dev
```

6. **Access the Application**
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000
- API Docs: http://localhost:5000/api-docs

### Docker Setup

```bash
# Build and start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

## 📚 API Documentation

### Authentication Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/api/auth/register` | Register new user | No |
| POST | `/api/auth/login` | User login | No |
| POST | `/api/auth/forgot-password` | Request password reset | No |
| POST | `/api/auth/reset-password` | Reset password | No |
| GET | `/api/auth/me` | Get current user | Yes |

### Product Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/api/products` | Get all products | No |
| GET | `/api/products/:id` | Get product by ID | No |
| POST | `/api/products` | Create product | Admin |
| PUT | `/api/products/:id` | Update product | Admin |
| DELETE | `/api/products/:id` | Delete product | Admin |

### Order Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/api/orders` | Get user orders | Yes |
| GET | `/api/orders/:id` | Get order by ID | Yes |
| POST | `/api/orders` | Create order | Yes |
| PUT | `/api/orders/:id` | Update order status | Admin |
| DELETE | `/api/orders/:id` | Cancel order | Yes |

[See full API documentation](./docs/API.md)

## 🧪 Testing

### Running Tests

```bash
# Run all tests
cd backend
npm test

# Run with coverage
npm run test:coverage

# Run specific test suite
npm test -- --grep "Auth"
```

### Test Structure

```
tests/
├── auth.test.js          # Authentication tests
├── products.test.js      # Product CRUD tests
├── orders.test.js        # Order management tests
├── payments.test.js      # Payment integration tests
└── helpers/              # Test utilities
```

## 🐳 Deployment

### Production Checklist

- [ ] Update environment variables
- [ ] Enable HTTPS/SSL
- [ ] Configure CORS properly
- [ ] Set up MongoDB Atlas or managed database
- [ ] Configure Stripe production keys
- [ ] Set up email service (SendGrid/AWS SES)
- [ ] Enable rate limiting
- [ ] Set up monitoring (PM2/New Relic)
- [ ] Configure CDN for static assets
- [ ] Set up backup strategy
- [ ] Enable logging aggregation

### Docker Production Deployment

```bash
# Build production images
docker-compose -f docker-compose.prod.yml build

# Start services
docker-compose -f docker-compose.prod.yml up -d

# Scale services
docker-compose -f docker-compose.prod.yml up -d --scale backend=3
```

## 🔒 Security

- **Authentication**: JWT with HTTP-only cookies
- **Password Hashing**: bcrypt with salt rounds
- **Input Validation**: Joi schemas for all inputs
- **SQL Injection**: Mongoose ODM prevents injection
- **XSS Protection**: Helmet.js security headers
- **CSRF Protection**: CSRF tokens for state-changing operations
- **Rate Limiting**: Express rate limit middleware
- **CORS**: Configured for specific origins
- **Environment Variables**: Sensitive data in .env files

## 📊 Database Schema

### User Schema
- Email, password (hashed), role, profile info
- Addresses, phone numbers
- Created/updated timestamps

### Product Schema
- Name, description, price, discount
- Category, subcategory
- Stock quantity, SKU
- Images, ratings

### Order Schema
- User reference, items array
- Shipping address, billing address
- Payment info, status
- Tracking information

### Category Schema
- Name, description, slug
- Parent category (for subcategories)
- Image, display order

[See detailed schema documentation](./docs/DATABASE.md)

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 👥 Support

For support, email support@smartmart.com or join our Slack channel.

## 🙏 Acknowledgments

- Stripe for payment processing
- MongoDB for database
- All open-source contributors

---

**Built with ❤️ by the SmartMart Team**
>>>>>>> dev
