import { Router } from "express";
import * as authController from "../controllers/auth.controller.js";
import {
	validateUserCreationData,
	validateUserCredentials,
} from "../validators/auth.validator.js";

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

/**
 * @openapi
 * /auth/register:
 *   post:
 *     tags:
 *       - Auth
 *       - Register
 *     summary: Register new user
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - login
 *               - password
 *               - nickname
 *             properties:
 *               login:
 *                 type: string
 *                 example: jan_kowalski
 *               secret:
 *                 type: string
 *                 example: TajneHaslo123!
 *               nickname:
 *                 type: string
 *                 example: Janek
 *               is_guest:
 *                 type: boolean
 *                 example: false
 *     responses:
 *       201:
 *         description: User created
 *       409:
 *         description: Login or nickname is taken
 */
router.post("/register", validateUserCreationData, authController.register);

export default router;
