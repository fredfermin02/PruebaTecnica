import { Router } from "express";
import { profileQueryController } from "./profile.controller";
import { apiKeyAuth, jwtAuth } from "../../middleware";

const router = Router();

/**
 * @openapi
 * /api/v1/get-profile/{id}:
 *   get:
 *     summary: Get a profile by ID
 *     tags: [Profile Query]
 *     security:
 *       - ApiKeyAuth: []
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Profile data
 *       404:
 *         description: Profile not found
 */
router.get("/get-profile", apiKeyAuth, jwtAuth, (req, res, next) =>
  profileQueryController.getProfile(req, res, next),
);

/**
 * @openapi
 * /api/v1/get-profiles:
 *   get:
 *     summary: List profiles with pagination
 *     tags: [Profile Query]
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
router.get("/get-profiles", apiKeyAuth, jwtAuth, (req, res, next) =>
  profileQueryController.listProfiles(req, res, next),
);

export default router;
