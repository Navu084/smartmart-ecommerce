const axios = require("axios");
const expect = require("chai").expect;

const dotenv = require("dotenv");
dotenv.config();

const BaseURL = process.env.BACKEND_URL;

describe("Register API", () => {
    it("should Register successfully", async () => {
        const response = await axios.post(BaseURL + "/auth/register", {
            "firstName": "John",
            "lastName": "Doe",
            "email": "john.doe13@example.com",
            "password": "Password123",
            "phone": "1234567890"
        });
        expect(response.status).to.be.oneOf([200, 201]);
    });
});