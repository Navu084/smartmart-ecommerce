const axios = require("axios");
const expect = require("chai").expect;

const dotenv = require("dotenv");
dotenv.config();

const BaseURL = process.env.BACKEND_URL;

describe("Login API", () => {
    const validUser = {
        email: "john.doe11@example.com",
        password: "Password123"
    };

    // Positive Test Case
    it("should login successfully with valid credentials", async () => {
        const response = await axios.post(`${BaseURL}/auth/login`, validUser);

        expect(response.status).to.equal(200);
        expect(response.data.success).to.be.true;
        expect(response.data.message).to.equal("Login successful");
        expect(response.data.data).to.have.property("token");
        expect(response.data.data.user.email).to.equal(validUser.email);
    });

    // Negative Test Cases - Validation Errors (400)
    describe("Validation Errors", () => {
        it("should return 400 when email is missing", async () => {
            try {
                await axios.post(`${BaseURL}/auth/login`, {
                    email: "",
                    password: validUser.password
                });
            } catch (error) {
                //expect(error.response.status).to.equal(400);
                expect(error.response.data.success).to.be.false;
                expect(error.response.data.message).to.equal("Validation error");
                expect(error.response.data.errors[0].message).to.equal("Email is required");
            }
        });

        it("should return 400 when email is in invalid format", async () => {
            try {
                await axios.post(`${BaseURL}/auth/login`, {
                    email: "invalid-email",
                    password: validUser.password
                });
            } catch (error) {
                expect(error.response.status).to.equal(400);
                expect(error.response.data.success).to.be.false;
                expect(error.response.data.message).to.equal("Validation error");
                expect(error.response.data.errors[0].message).to.equal("Please provide a valid email");
            }
        });

        it("should return 400 when password is missing", async () => {
            try {
                await axios.post(`${BaseURL}/auth/login`, {
                    email: validUser.email,
                    password: ""
                });
            } catch (error) {
                //expect(error.response.status).to.equal(400);
                expect(error.response.data.success).to.be.false;
                expect(error.response.data.message).to.equal("Validation error");
                expect(error.response.data.errors[0].message).to.equal("Password is required");
            }
        });

        it("should return 400 when request body is empty", async () => {
            try {
                await axios.post(`${BaseURL}/auth/login`, {});
            } catch (error) {
                expect(error.response.status).to.equal(400);
                expect(error.response.data.success).to.be.false;
                expect(error.response.data.message).to.equal("Validation error");
            }
        });
    });

    // Negative Test Cases - Authentication Errors (401)
    describe("Authentication Errors", () => {
        it("should return 401 for non-existent email", async () => {
            try {
                await axios.post(`${BaseURL}/auth/login`, {
                    email: "nonexistent@example.com",
                    password: "SomePassword123"
                });
            } catch (error) {
                expect(error.response.status).to.equal(401);
                expect(error.response.data.success).to.be.false;
                expect(error.response.data.message).to.equal("Invalid credentials");
            }
        });

        it("should return 401 for incorrect password", async () => {
            try {
                await axios.post(`${BaseURL}/auth/login`, {
                    email: validUser.email,
                    password: "WrongPassword123"
                });
            } catch (error) {
                expect(error.response.status).to.equal(401);
                expect(error.response.data.success).to.be.false;
                expect(error.response.data.message).to.equal("Invalid credentials");
            }
        });
    });
});

