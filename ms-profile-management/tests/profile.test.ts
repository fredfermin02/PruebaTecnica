import request from "supertest";
import app from "../src/app";
import "./setup";

const API_HEADERS = {
  "X-API-Key": "dev-api-key",
  "X-API-Secret": "dev-api-secret",
  "Content-Type": "application/json",
};

const testProfile = {
  firstName: "John",
  lastName: "Doe",
  cellphone: "+1234567890",
  email: "john.doe2@example.com",
  address: {
    street: "Avenida Sarasota",
    city: "Santo Domingo",
    state: "DN",
    zipCode: "10000",
    country: "DR",
  },
};

describe("Profile CRUD", () => {
  describe("POST /api/v1/profiles", () => {
    it("should create a profile and return token", async () => {
      const res = await request(app)
        .post("/api/v1/profiles")
        .set(API_HEADERS)
        .send(testProfile);

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.firstName).toBe("John");
      expect(res.body.token).toBeDefined();
    });

    it("should reject duplicate emails", async () => {
      await request(app)
        .post("/api/v1/profiles")
        .set(API_HEADERS)
        .send(testProfile);
      const res = await request(app)
        .post("/api/v1/profiles")
        .set(API_HEADERS)
        .send(testProfile);
      expect(res.status).toBe(409);
    });

    it("should fail without api keys", async () => {
      const res = await request(app)
        .post("/api/v1/profiles")
        .set("Content-Type", "application/json")
        .send(testProfile);
      expect(res.status).toBe(401);
    });

  });

  describe("authenticated routes", () => {
    let token: string;
    let profileId: string;

    beforeEach(async () => {
      const res = await request(app)
        .post("/api/v1/profiles")
        .set(API_HEADERS)
        .send(testProfile);
      token = res.body.token;
      profileId = res.body.data.id;
    });

    it("should get profile by id", async () => {
      const res = await request(app)
        .get(`/api/v1/profiles/${profileId}`)
        .set({ ...API_HEADERS, Authorization: `Bearer ${token}` });

      expect(res.status).toBe(200);
      expect(res.body.data.firstName).toBe("John");
    });

    it("should list profiles", async () => {
      const res = await request(app)
        .get("/api/v1/profiles?page=1&limit=10")
        .set({ ...API_HEADERS, Authorization: `Bearer ${token}` });

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body.data)).toBe(true);
      expect(res.body.pagination).toBeDefined();
    });

    it("should update profile", async () => {
      const res = await request(app)
        .put(`/api/v1/profiles/${profileId}`)
        .set({ ...API_HEADERS, Authorization: `Bearer ${token}` })
        .send({ firstName: "Jane" });

      expect(res.status).toBe(200);
      expect(res.body.data.firstName).toBe("Jane");
    });

    it("should update nested address without overwriting", async () => {
      const res = await request(app)
        .put(`/api/v1/profiles/${profileId}`)
        .set({ ...API_HEADERS, Authorization: `Bearer ${token}` })
        .send({ address: { city: "LA" } });

      expect(res.status).toBe(200);
      expect(res.body.data.address.city).toBe("LA");
      expect(res.body.data.address.street).toBe("Avenida Sarasota");
    });

    it("should delete profile", async () => {
      const res = await request(app)
        .delete(`/api/v1/profiles/${profileId}`)
        .set({ ...API_HEADERS, Authorization: `Bearer ${token}` });
      expect(res.status).toBe(200);

      const getRes = await request(app)
        .get(`/api/v1/profiles/${profileId}`)
        .set({ ...API_HEADERS, Authorization: `Bearer ${token}` });
      expect(getRes.status).toBe(404);
    });

    it("should reject requests without jwt", async () => {
      const res = await request(app)
        .get(`/api/v1/profiles/${profileId}`)
        .set(API_HEADERS);
      expect(res.status).toBe(401);
    });
  });

  it("health check works", async () => {
    const res = await request(app).get("/api/v1/health");
    expect(res.status).toBe(200);
    expect(res.body.status).toBe("healthy");
  });
});
