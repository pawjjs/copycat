import { Router } from "express";
import * as authController from "../controllers/auth.controller.js";

const router = Router();

/**
 * @openapi
 * '/auth/login':
 *   post:
 *     tags:
 *       - Auth
 *       - Login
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
router.get("/login", authController.login);

export default router;
