const chai = require('chai');
const chaiHttp = require('chai-http');
const app = require('../server');
const Order = require('../src/models/Order');
const Product = require('../src/models/Product');
const User = require('../src/models/User');

const { expect } = chai;
chai.use(chaiHttp);

describe('Order API Tests', () => {
    let customerToken;
    let adminToken;
    let productId;
    let orderId;

    before(async () => {
        // Cleanup
        await Order.deleteMany({ 'shippingAddress.email': { $regex: /test.*@example\.com/ } });
        await Product.deleteMany({ sku: 'TEST-ORDER-PROD' });
        await User.deleteMany({ email: { $regex: /test.*order@example\.com/ } });

        // Create Users
        const customer = await User.create({
            firstName: 'Order',
            lastName: 'Customer',
            email: 'test.customer.order@example.com',
            password: 'Password123',
            role: 'customer'
        });
        customerToken = customer.generateAuthToken();

        const admin = await User.create({
            firstName: 'Order',
            lastName: 'Admin',
            email: 'test.admin.order@example.com',
            password: 'Password123',
            role: 'admin'
        });
        adminToken = admin.generateAuthToken();

        // Create Product
        const product = await Product.create({
            name: 'Test Order Product',
            description: 'Test Desc',
            sku: 'TEST-ORDER-PROD',
            price: 50.00,
            stock: 100
        });
        productId = product._id;
    });

    describe('POST /api/orders', () => {
        it('should create a new order', (done) => {
            const orderData = {
                items: [
                    { product: productId, quantity: 2 }
                ],
                shippingAddress: {
                    firstName: 'John',
                    lastName: 'Doe',
                    email: 'test.customer.order@example.com',
                    street: '123 Main St',
                    city: 'New York',
                    state: 'NY',
                    zipCode: '10001',
                    country: 'USA'
                },
                paymentMethod: 'card'
            };

            chai.request(app)
                .post('/api/orders')
                .set('Authorization', `Bearer ${customerToken}`)
                .send(orderData)
                .end((err, res) => {
                    expect(res).to.have.status(201);
                    expect(res.body.success).to.be.true;
                    expect(res.body.data).to.have.property('orderNumber');
                    expect(res.body.data.totals.total).to.equal(115); // (50*2) + 10 tax + 5 shipping
                    orderId = res.body.data._id;
                    done();
                });
        });
    });

    describe('GET /api/orders/:id', () => {
        it('should get order details', (done) => {
            chai.request(app)
                .get(`/api/orders/${orderId}`)
                .set('Authorization', `Bearer ${customerToken}`)
                .end((err, res) => {
                    expect(res).to.have.status(200);
                    expect(res.body.data._id).to.equal(orderId);
                    done();
                });
        });
    });

    describe('PUT /api/orders/:id/status', () => {
        it('should update order status (admin)', (done) => {
            chai.request(app)
                .put(`/api/orders/${orderId}/status`)
                .set('Authorization', `Bearer ${adminToken}`)
                .send({ status: 'processing', note: 'Processing order' })
                .end((err, res) => {
                    expect(res).to.have.status(200);
                    expect(res.body.data.orderStatus).to.equal('processing');
                    done();
                });
        });
    });

    after(async () => {
        await Order.deleteMany({ 'shippingAddress.email': { $regex: /test.*@example\.com/ } });
        await Product.deleteMany({ sku: 'TEST-ORDER-PROD' });
        await User.deleteMany({ email: { $regex: /test.*order@example\.com/ } });
    });
});
