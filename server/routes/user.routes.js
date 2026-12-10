import { Router } from "express";
import * as userController from "../controllers/user.controller.js";

const router = Router();

/**
 * @openapi
 * /users/lobby:
 *   delete:
 *     tags:
 *       - User
 *     summary: Leave current lobby
 *     description: Remove a user from their lobby (and delete the account if it is a guest).
 *     requestBody:
 *       description: UUID of the user leaving the lobby.
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - userId
 *             properties:
 *               userId:
 *                 type: string
 *                 format: uuid
 *                 example: 550e8400-e29b-41d4-a716-446655440000
 *     responses:
 *       200:
 *         description: Success
 *       400:
 *         description: Bad request.
 *       404:
 *         description: User not found.
 *       409:
 *         description: Conflict while updating user state.
 */
router.delete("/lobby", userController.leaveLobby);

export default router;
