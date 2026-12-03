import { Router } from "express";
import * as authController from "../controllers/auth.controller.js";
import { validateUserCredentials } from "../validators/auth.validator.js";

const router = Router();

/**
 * @openapi
 * '/auth/login':
 *   post:
 *     tags:
 *       - Auth
 *     summary:
 *          Endpoint to receive tokens from
 *     responses:
 *       200:
 *         description: Success
 *       400:
 *         description: Bad request
 *       401:
 *         description: Unauthorized
 */
router.post("/login", validateUserCredentials, authController.login);

export default router;
