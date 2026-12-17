import { Router } from "express";
import { authRoute } from "../controllers/auth.controller.js";
import * as lobbyController from "../controllers/lobby.controller.js";
import {createLobbyValidatorChain, validateLobbyAndUserId, validateLobbyId} from "../validators/lobby.validator.js";

const router = Router();

/**
 * @openapi
 * '/lobbies':
 *   get:
 *     tags:
 *       - Lobby
 *     summary: Get all lobbies
 *     responses:
 *       200:
 *         description: Success
 *       400:
 *         description: Bad request
 */
router.get("/", authRoute, lobbyController.getLobbies);

/**
 * @openapi
 * '/lobbies/{id}':
 *   get:
 *     tags:
 *       - Lobby
 *     summary: Get lobby by id
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Success
 *       400:
 *         description: Bad request
 *       404:
 *         description: Not found
 */
router.get("/:id", validateLobbyId, lobbyController.getLobby);

/**
 * @openapi
 * '/lobbies/create':
 *   post:
 *     tags:
 *       - Lobby
 *     summary: create new lobby
 *     responses:
 *       200:
 *         description: Success
 *       400:
 *         description: Bad request
 *       404:
 *         description: Not found
 */
router.post("/create", lobbyController.createLobby);

/**
 * @openapi
 * '/lobbies/{id}/join':
 *   post:
 *     tags:
 *       - Lobby
 *     summary: Join lobby by id
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: integer
 *           example: 1
 *     requestBody:
 *       description: Choose player to join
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
 *         description: Bad request
 *       404:
 *         description: Not found
 */
router.post("/:id/join", validateLobbyAndUserId, lobbyController.joinLobby);

/**
 * @openapi
 * /lobbies/{id}/kick:
 *   delete:
 *     tags:
 *       - Lobby
 *     summary: Kick user from lobby by id
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: integer
 *           example: 1
 *     requestBody:
 *       description: Choose user to kick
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
 *         description: Bad request
 *       404:
 *         description: Not found
 */
router.delete("/:id/kick", validateLobbyAndUserId, lobbyController.kickFromLobby);

/**
 * @openapi
 * '/lobbies/{id}':
 *   delete:
 *     tags:
 *       - Lobby
 *     summary: Remove lobby by id
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Removed
 *       400:
 *         description: Bad request
 *       404:
 *         description: Not Found
 */
router.delete("/:id", validateLobbyId, lobbyController.deleteLobby);

/**
 * @openapi
 * /lobbies/{id}/start:
 *   post:
 *     tags:
 *       - Lobby
 *     summary: Start game in a lobby
 *     description: Starts game in a lobby, needs 2 players
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: integer
 *           example: 1
 *     responses:
 *       200:
 *         description: Game successfully started.
 *       400:
 *         description: Invalid lobby ID or fewer than 2 players in the lobby.
 *       404:
 *         description: Lobby not found.
 *       409:
 *         description: Game has already started or finished.
 */
router.post("/:id/start", validateLobbyId, lobbyController.startGame);

export default router;
