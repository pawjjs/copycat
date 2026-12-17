import { Router } from "express";
import * as authController from "../controllers/auth.controller.js";
import { verifyAccessToken } from "../middlewares/auth.middleware.js";
import {
	validateTokenRefreshData,
	validateTokenValidationData,
	validateUserCreationData,
	validateUserCredentials,
} from "../validators/auth.validator.js";

const router = Router();

/**
 * @openapi
 * /auth/login:
 *   post:
 *     tags:
 *       - Auth
 *     summary: Log in a user
 *     description: Authenticate a user and receive access and refresh tokens.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - login
 *               - secret
 *             properties:
 *               login:
 *                 type: string
 *                 example: jan_kowalski
 *               secret:
 *                 type: string
 *                 format: password
 *                 example: TajneHaslo123!
 *     responses:
 *       200:
 *         description: Successfully authenticated. Returns authentication tokens.
 *       400:
 *         description: Bad request. Invalid input data.
 *       401:
 *         description: Invalid login or password.
 */
router.post("/login", validateUserCredentials, authController.login);

/**
 * @openapi
 * /auth/token/validate:
 *   post:
 *     tags:
 *       - Auth
 *     summary: Validate authentication tokens
 *     description: Validate the provided access and refresh tokens.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - access_token
 *               - refresh_token
 *             properties:
 *               access_token:
 *                 type: string
 *                 description: JWT access token.
 *               refresh_token:
 *                 type: string
 *                 description: JWT refresh token.
 *     responses:
 *       204:
 *         description: Token ok.
 *       400:
 *         description: No tokens provided.
 *       401:
 *         description: Tokens are invalid or expired.
 */ router.post(
	"/token/validate",
	validateTokenValidationData,
	authController.validateTokens,
);

/**
 * @openapi
 * /auth/register:
 *   post:
 *     tags:
 *       - Auth
 *     summary: Register a new user
 *     description: Create a new user account.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - login
 *               - secret
 *               - nickname
 *               - is_guest
 *             properties:
 *               login:
 *                 type: string
 *                 example: jan_kowalski
 *               secret:
 *                 type: string
 *                 format: password
 *                 example: TajneHaslo123!
 *               nickname:
 *                 type: string
 *                 example: Janek
 *               is_guest:
 *                 type: boolean
 *                 example: false
 *     responses:
 *       201:
 *         description: User successfully created.
 *       400:
 *         description: Bad request. Invalid registration data.
 *       409:
 *         description: Login or nickname is already taken.
 */ router.post("/register", validateUserCreationData, authController.register);

/**
 * @openapi
 * /auth/ws-token:
 *   post:
 *     tags:
 *       - Auth
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Success (returned ws token).
 *       401:
 *         description: Missing, invalid, or expired access token.
 *       500:
 *         description: Internal server error.
 */
router.post("/ws-token", verifyAccessToken, authController.issueWsToken);

/**
 * @openapi
 * /auth/refresh:
 *   post:
 *     tags:
 *       - Auth
 *     summary: Obtain new tokens
 *     description: Receive refresh tokens and return a fresh pair of access and refresh tokens
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - refresh_token
 *             properties:
 *               refresh_token:
 *                 type: string
 *                 example: token
 *     responses:
 *       200:
 *         description: Successfully refreshed. Returns authentication tokens.
 *       400:
 *         description: Bad request. Invalid input data.
 *       401:
 *         description: Invalid signature or expired token.
 */
router.get("/refresh", validateTokenRefreshData, authController.refreshTokens);

export default router;
