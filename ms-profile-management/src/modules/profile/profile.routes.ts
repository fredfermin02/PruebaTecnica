import { Router } from "express";
import { profileController } from "./profile.controller";
import { apiKeyAuth, jwtAuth } from "../../middleware";
import { validate } from "../../middleware/validate";
import {
  createProfileSchema,
  updateProfileSchema,
  profileIdParamSchema,
} from "./profile.validation";

const router = Router();

/**
 * @openapi
 * /api/v1/profiles:
 *   post:
 *     summary: Create a new profile
 *     tags: [Profiles]
 *     security:
 *       - ApiKeyAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateProfile'
 *     responses:
 *       201:
 *         description: Profile created, token returned
 *       400:
 *         description: Validation error
 *       409:
 *         description: Email already exists
 */
router.post("/", apiKeyAuth, validate(createProfileSchema), (req, res, next) =>
  profileController.create(req, res, next),
);

/**
 * @openapi
 * /api/v1/profiles:
 *   get:
 *     summary: List profiles with pagination
 *     tags: [Profiles]
 *     security:
 *       - ApiKeyAuth: []
 *       - BearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema: { type: integer, default: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 10 }
 *       - in: query
 *         name: search
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Paginated list of profiles
 */
router.get("/", apiKeyAuth, jwtAuth, (req, res, next) =>
  profileController.list(req, res, next),
);

/**
 * @openapi
 * /api/v1/profiles/{id}:
 *   get:
 *     summary: Get a profile by ID
 *     tags: [Profiles]
 *     security:
 *       - ApiKeyAuth: []
 *       - BearerAuth: []
 */
router.get("", apiKeyAuth, jwtAuth, (req, res, next) =>
  profileController.getById(req, res, next),
);

/**
 * @openapi
 * /api/v1/profiles/{id}:
 *   put:
 *     summary: Update a profile
 *     tags: [Profiles]
 *     security:
 *       - ApiKeyAuth: []
 *       - BearerAuth: []
 */
router.put(
  "/:id",
  apiKeyAuth,
  jwtAuth,
  validate(updateProfileSchema),
  (req, res, next) => profileController.update(req, res, next),
);

/**
 * @openapi
 * /api/v1/profiles/{id}:
 *   delete:
 *     summary: Delete a profile
 *     tags: [Profiles]
 *     security:
 *       - ApiKeyAuth: []
 *       - BearerAuth: []
 */
router.delete(
  "/:id",
  apiKeyAuth,
  jwtAuth,
  validate(profileIdParamSchema),
  (req, res, next) => profileController.delete(req, res, next),
);

export default router;
