const chai = require('chai');
const chaiHttp = require('chai-http');
const app = require('../server');
const User = require('../src/models/User');

const { expect } = chai;
chai.use(chaiHttp);

describe('Authentication API Tests', () => {
    let authToken;
    let userId;

    // Clean up before tests
    before(async () => {
        await User.deleteMany({ email: { $regex: /test.*@example\.com/ } });
    });

    describe('POST /api/auth/register', () => {
        it('should register a new user successfully', (done) => {
            const newUser = {
                firstName: 'Test',
                lastName: 'User',
                email: 'test.user@example.com',
                password: 'Test@12345',
                phone: '1234567890',
            };

            chai
                .request(app)
                .post('/api/auth/register')
                .send(newUser)
                .end((err, res) => {
                    expect(res).to.have.status(201);
                    expect(res.body).to.have.property('success', true);
                    expect(res.body).to.have.property('data');
                    expect(res.body.data).to.have.property('user');
                    expect(res.body.data).to.have.property('token');
                    expect(res.body.data.user).to.have.property('email', newUser.email);
                    authToken = res.body.data.token;
                    userId = res.body.data.user._id;
                    done();
                });
        });

        it('should not register user with existing email', (done) => {
            const duplicateUser = {
                firstName: 'Test',
                lastName: 'Duplicate',
                email: 'test.user@example.com',
                password: 'Test@12345',
            };

            chai
                .request(app)
                .post('/api/auth/register')
                .send(duplicateUser)
                .end((err, res) => {
                    expect(res).to.have.status(400);
                    expect(res.body).to.have.property('success', false);
                    expect(res.body).to.have.property('message');
                    done();
                });
        });

        it('should not register user with invalid email', (done) => {
            const invalidUser = {
                firstName: 'Test',
                lastName: 'Invalid',
                email: 'invalid-email',
                password: 'Test@12345',
            };

            chai
                .request(app)
                .post('/api/auth/register')
                .send(invalidUser)
                .end((err, res) => {
                    expect(res).to.have.status(400);
                    expect(res.body).to.have.property('success', false);
                    done();
                });
        });

        it('should not register user with short password', (done) => {
            const shortPasswordUser = {
                firstName: 'Test',
                lastName: 'Short',
                email: 'test.short@example.com',
                password: '123',
            };

            chai
                .request(app)
                .post('/api/auth/register')
                .send(shortPasswordUser)
                .end((err, res) => {
                    expect(res).to.have.status(400);
                    expect(res.body).to.have.property('success', false);
                    done();
                });
        });
    });

    describe('POST /api/auth/login', () => {
        it('should login user with correct credentials', (done) => {
            const credentials = {
                email: 'test.user@example.com',
                password: 'Test@12345',
            };

            chai
                .request(app)
                .post('/api/auth/login')
                .send(credentials)
                .end((err, res) => {
                    expect(res).to.have.status(200);
                    expect(res.body).to.have.property('success', true);
                    expect(res.body).to.have.property('data');
                    expect(res.body.data).to.have.property('token');
                    expect(res.body.data).to.have.property('user');
                    done();
                });
        });

        it('should not login with incorrect password', (done) => {
            const wrongCredentials = {
                email: 'test.user@example.com',
                password: 'WrongPassword',
            };

            chai
                .request(app)
                .post('/api/auth/login')
                .send(wrongCredentials)
                .end((err, res) => {
                    expect(res).to.have.status(401);
                    expect(res.body).to.have.property('success', false);
                    done();
                });
        });

        it('should not login with non-existent email', (done) => {
            const nonExistentCredentials = {
                email: 'nonexistent@example.com',
                password: 'Test@12345',
            };

            chai
                .request(app)
                .post('/api/auth/login')
                .send(nonExistentCredentials)
                .end((err, res) => {
                    expect(res).to.have.status(401);
                    expect(res.body).to.have.property('success', false);
                    done();
                });
        });
    });

    describe('GET /api/auth/me', () => {
        it('should get current user with valid token', (done) => {
            chai
                .request(app)
                .get('/api/auth/me')
                .set('Authorization', `Bearer ${authToken}`)
                .end((err, res) => {
                    expect(res).to.have.status(200);
                    expect(res.body).to.have.property('success', true);
                    expect(res.body).to.have.property('data');
                    expect(res.body.data).to.have.property('email', 'test.user@example.com');
                    done();
                });
        });

        it('should not get user without token', (done) => {
            chai
                .request(app)
                .get('/api/auth/me')
                .end((err, res) => {
                    expect(res).to.have.status(401);
                    expect(res.body).to.have.property('success', false);
                    done();
                });
        });

        it('should not get user with invalid token', (done) => {
            chai
                .request(app)
                .get('/api/auth/me')
                .set('Authorization', 'Bearer invalid-token')
                .end((err, res) => {
                    expect(res).to.have.status(401);
                    expect(res.body).to.have.property('success', false);
                    done();
                });
        });
    });

    describe('PUT /api/auth/profile', () => {
        it('should update user profile', (done) => {
            const updates = {
                firstName: 'Updated',
                lastName: 'Name',
                phone: '9876543210',
            };

            chai
                .request(app)
                .put('/api/auth/profile')
                .set('Authorization', `Bearer ${authToken}`)
                .send(updates)
                .end((err, res) => {
                    expect(res).to.have.status(200);
                    expect(res.body).to.have.property('success', true);
                    expect(res.body.data).to.have.property('firstName', 'Updated');
                    expect(res.body.data).to.have.property('lastName', 'Name');
                    done();
                });
        });
    });

    describe('POST /api/auth/addresses', () => {
        it('should add new address', (done) => {
            const newAddress = {
                addressType: 'home',
                street: '123 Main St',
                city: 'New York',
                state: 'NY',
                zipCode: '10001',
                country: 'USA',
                isDefault: true,
            };

            chai
                .request(app)
                .post('/api/auth/addresses')
                .set('Authorization', `Bearer ${authToken}`)
                .send(newAddress)
                .end((err, res) => {
                    expect(res).to.have.status(201);
                    expect(res.body).to.have.property('success', true);
                    expect(res.body.data.addresses).to.have.lengthOf(1);
                    done();
                });
        });
    });

    describe('POST /api/auth/forgot-password', () => {
        it('should send password reset email', (done) => {
            chai
                .request(app)
                .post('/api/auth/forgot-password')
                .send({ email: 'test.user@example.com' })
                .end((err, res) => {
                    expect(res).to.have.status(200);
                    expect(res.body).to.have.property('success', true);
                    done();
                });
        });

        it('should return error for non-existent email', (done) => {
            chai
                .request(app)
                .post('/api/auth/forgot-password')
                .send({ email: 'nonexistent@example.com' })
                .end((err, res) => {
                    expect(res).to.have.status(404);
                    expect(res.body).to.have.property('success', false);
                    done();
                });
        });
    });

    // Clean up after tests
    after(async () => {
        await User.deleteMany({ email: { $regex: /test.*@example\.com/ } });
    });
});
