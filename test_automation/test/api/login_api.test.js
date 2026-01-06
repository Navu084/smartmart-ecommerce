const axios = require("axios");
const expect = require("chai").expect;

const dotenv = require("dotenv");
dotenv.config();

const BaseURL = process.env.BACKEND_URL;

describe("Login API", () => {
    it("should login successfully", async () => {
        const response = await axios.post(BaseURL + "/auth/login", {
            "email": "john.doe11@example.com",
            "password": "Password123"
        });
        expect(response.status).to.equal(200);
    });
}); 