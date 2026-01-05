const chai = require('chai');
const chaiHttp = require('chai-http');
const app = require('../server');
const Product = require('../src/models/Product');
const Category = require('../src/models/Category');
const User = require('../src/models/User');

const { expect } = chai;
chai.use(chaiHttp);

describe('Product API Tests', () => {
    let adminToken;
    let customerToken;
    let categoryId;
    let productId;

    before(async () => {
        // Clean up
        await Product.deleteMany({ sku: { $regex: /TEST/ } });
        await Category.deleteMany({ name: { $regex: /Test/ } });
        await User.deleteMany({ email: { $regex: /test.*product@example\.com/ } });

        // Create admin user
        const admin = await User.create({
            firstName: 'Admin',
            lastName: 'User',
            email: 'test.admin.product@example.com',
            password: 'Admin@12345',
            role: 'admin',
        });
        adminToken = admin.generateAuthToken();

        // Create customer user
        const customer = await User.create({
            firstName: 'Customer',
            lastName: 'User',
            email: 'test.customer.product@example.com',
            password: 'Customer@12345',
            role: 'customer',
        });
        customerToken = customer.generateAuthToken();

        // Create test category
        const category = await Category.create({
            name: 'Test Category',
            description: 'Test category for products',
        });
        categoryId = category._id;
    });

    describe('POST /api/products', () => {
        it('should create a new product (admin)', (done) => {
            const newProduct = {
                name: 'Test Product',
                description: 'This is a test product description',
                shortDescription: 'Test product',
                sku: 'TEST-001',
                category: categoryId,
                price: 29.99,
                stock: 100,
                unit: 'piece',
            };

            chai
                .request(app)
                .post('/api/products')
                .set('Authorization', `Bearer ${adminToken}`)
                .send(newProduct)
                .end((err, res) => {
                    expect(res).to.have.status(201);
                    expect(res.body).to.have.property('success', true);
                    expect(res.body.data).to.have.property('name', 'Test Product');
                    expect(res.body.data).to.have.property('sku', 'TEST-001');
                    productId = res.body.data._id;
                    done();
                });
        });

        it('should not create product without admin role', (done) => {
            const newProduct = {
                name: 'Unauthorized Product',
                description: 'This should fail',
                sku: 'TEST-002',
                category: categoryId,
                price: 19.99,
                stock: 50,
            };

            chai
                .request(app)
                .post('/api/products')
                .set('Authorization', `Bearer ${customerToken}`)
                .send(newProduct)
                .end((err, res) => {
                    expect(res).to.have.status(403);
                    expect(res.body).to.have.property('success', false);
                    done();
                });
        });

        it('should not create product with duplicate SKU', (done) => {
            const duplicateProduct = {
                name: 'Duplicate Product',
                description: 'This has duplicate SKU',
                sku: 'TEST-001',
                category: categoryId,
                price: 39.99,
                stock: 75,
            };

            chai
                .request(app)
                .post('/api/products')
                .set('Authorization', `Bearer ${adminToken}`)
                .send(duplicateProduct)
                .end((err, res) => {
                    expect(res).to.have.status(400);
                    expect(res.body).to.have.property('success', false);
                    done();
                });
        });
    });

    describe('GET /api/products', () => {
        it('should get all products', (done) => {
            chai
                .request(app)
                .get('/api/products')
                .end((err, res) => {
                    expect(res).to.have.status(200);
                    expect(res.body).to.have.property('success', true);
                    expect(res.body).to.have.property('data');
                    expect(res.body.data).to.be.an('array');
                    done();
                });
        });

        it('should filter products by category', (done) => {
            chai
                .request(app)
                .get(`/api/products?category=${categoryId}`)
                .end((err, res) => {
                    expect(res).to.have.status(200);
                    expect(res.body).to.have.property('success', true);
                    expect(res.body.data).to.be.an('array');
                    done();
                });
        });

        it('should filter products by price range', (done) => {
            chai
                .request(app)
                .get('/api/products?minPrice=20&maxPrice=40')
                .end((err, res) => {
                    expect(res).to.have.status(200);
                    expect(res.body).to.have.property('success', true);
                    done();
                });
        });

        it('should search products', (done) => {
            chai
                .request(app)
                .get('/api/products?search=Test')
                .end((err, res) => {
                    expect(res).to.have.status(200);
                    expect(res.body).to.have.property('success', true);
                    done();
                });
        });
    });

    describe('GET /api/products/:id', () => {
        it('should get single product by ID', (done) => {
            chai
                .request(app)
                .get(`/api/products/${productId}`)
                .end((err, res) => {
                    expect(res).to.have.status(200);
                    expect(res.body).to.have.property('success', true);
                    expect(res.body.data).to.have.property('_id', productId);
                    done();
                });
        });

        it('should return 404 for non-existent product', (done) => {
            chai
                .request(app)
                .get('/api/products/507f1f77bcf86cd799439011')
                .end((err, res) => {
                    expect(res).to.have.status(404);
                    expect(res.body).to.have.property('success', false);
                    done();
                });
        });
    });

    describe('PUT /api/products/:id', () => {
        it('should update product (admin)', (done) => {
            const updates = {
                price: 34.99,
                stock: 150,
            };

            chai
                .request(app)
                .put(`/api/products/${productId}`)
                .set('Authorization', `Bearer ${adminToken}`)
                .send(updates)
                .end((err, res) => {
                    expect(res).to.have.status(200);
                    expect(res.body).to.have.property('success', true);
                    expect(res.body.data).to.have.property('price', 34.99);
                    expect(res.body.data).to.have.property('stock', 150);
                    done();
                });
        });

        it('should not update product without admin role', (done) => {
            chai
                .request(app)
                .put(`/api/products/${productId}`)
                .set('Authorization', `Bearer ${customerToken}`)
                .send({ price: 99.99 })
                .end((err, res) => {
                    expect(res).to.have.status(403);
                    expect(res.body).to.have.property('success', false);
                    done();
                });
        });
    });

    describe('POST /api/products/:id/reviews', () => {
        it('should add review to product', (done) => {
            const review = {
                rating: 5,
                comment: 'Great product!',
            };

            chai
                .request(app)
                .post(`/api/products/${productId}/reviews`)
                .set('Authorization', `Bearer ${customerToken}`)
                .send(review)
                .end((err, res) => {
                    expect(res).to.have.status(201);
                    expect(res.body).to.have.property('success', true);
                    done();
                });
        });

        it('should not add duplicate review', (done) => {
            const review = {
                rating: 4,
                comment: 'Another review',
            };

            chai
                .request(app)
                .post(`/api/products/${productId}/reviews`)
                .set('Authorization', `Bearer ${customerToken}`)
                .send(review)
                .end((err, res) => {
                    expect(res).to.have.status(400);
                    expect(res.body).to.have.property('success', false);
                    done();
                });
        });
    });

    describe('DELETE /api/products/:id', () => {
        it('should delete product (admin)', (done) => {
            chai
                .request(app)
                .delete(`/api/products/${productId}`)
                .set('Authorization', `Bearer ${adminToken}`)
                .end((err, res) => {
                    expect(res).to.have.status(200);
                    expect(res.body).to.have.property('success', true);
                    done();
                });
        });
    });

    after(async () => {
        await Product.deleteMany({ sku: { $regex: /TEST/ } });
        await Category.deleteMany({ name: { $regex: /Test/ } });
        await User.deleteMany({ email: { $regex: /test.*product@example\.com/ } });
    });
});
