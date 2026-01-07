const axios = require("axios");
const expect = require("chai").expect;

const dotenv = require("dotenv");
dotenv.config();

const BaseURL = process.env.BACKEND_URL;

describe("Getme API", () => {
    it("should Getme successfully", async () => {
        const response = await axios.get(BaseURL + "/auth/me", {
            headers: {
                Authorization: `Bearer ${process.env.ACCESS_TOKEN}`
            }
        });
        expect(response.status).to.be.oneOf([200, 201]);
    });
}); 