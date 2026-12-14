import jwt from "jsonwebtoken";
import { WebSocket, WebSocketServer } from "ws";
import { getEnv } from "../config/config.js";
import { WsEvent } from "../enums/wsEvents.enum.js";
import * as gameManager from "../game/game.manager.js";

const clients = new Map();

const rejectUpgrade = (socket, statusCode, message) => {
	socket.write(
		`HTTP/1.1 ${statusCode} ${message}\r\nConnection: close\r\n\r\n`,
	);
	socket.destroy();
};

export const sendToUser = (userId, type, payload) => {
	const client = clients.get(userId);
	if (client && client.readyState === WebSocket.OPEN) {
		client.send(JSON.stringify({ type, payload }));
	}
};

export const sendToLobby = (players, type, payload) => {
	const frame = JSON.stringify({ type, payload });
	for (const player of players) {
		const client = clients.get(player.id);
		if (client && client.readyState === WebSocket.OPEN) {
			client.send(frame);
		}
	}
};



export function initWebSocket(httpServer) {
	const { jwt_secret } = getEnv("JWT");
	const blackListedTokens = new Map();

	const webSocketServer = new WebSocketServer({
		noServer: true,
	});

	httpServer.on("upgrade", (req, socket, head) => {
		const token = req.headers["sec-websocket-protocol"]?.split(",")[0]?.trim();

		if (!token) {
			rejectUpgrade(socket, 401, "Unauthorized");
			return;
		}

		try {
			const decodedToken = jwt.verify(token, jwt_secret);

			const now = Date.now();
			for (const [jti, expiresAt] of blackListedTokens) {
				if (expiresAt > now) break;
				blackListedTokens.delete(jti);
			}

			if (
				decodedToken.type !== "ws" ||
				!decodedToken.id ||
				!decodedToken.jti ||
				blackListedTokens.has(decodedToken.jti)
			) {
				throw Object.assign(new Error("Invalid ticket."), { status: 401 });
			}
			blackListedTokens.set(decodedToken.jti, decodedToken.exp * 1000); //from sec to millisecond so  *1000
			req.user = decodedToken;
		} catch (e) {
			const status = e.status || 401;
			rejectUpgrade(
				socket,
				status,
				status === 401 ? "Unauthorized" : "Bad Request",
			);
			return;
		}

		webSocketServer.handleUpgrade(req, socket, head, (ws) => {
			webSocketServer.emit("connection", ws, req);
		});
	});

	webSocketServer.on("connection", (ws, req) => {
		const userId = req.user.id;

		if (clients.get(userId)?.readyState === WebSocket.OPEN) {
			ws.close(4001, "Session already active");
			return;
		}

		clients.set(userId, ws);
		ws.send(JSON.stringify({ type: WsEvent.CONNECTED, payload: { userId } }));

		ws.on("message", (rawMessage) => {
			let data;
			try {
				data = JSON.parse(rawMessage.toString());
			} catch {
				ws.send(
					JSON.stringify({
						type: WsEvent.ERROR,
						payload: { message: "Invalid JSON" },
					}),
				);
				return;
			}

			switch (data.type) {
				case WsEvent.CHATMESSAGE: {
					const client = clients.get(data.to);
					if (client && client.readyState === WebSocket.OPEN) {
						client.send(
							JSON.stringify({
								type: WsEvent.CHATMESSAGE,
								payload: { from: userId, content: data.content },
							}),
						);
					}
					break;
				}

				case WsEvent.GUESS: {
					const result = gameManager.submitGuess(
						data.lobbyId,
						userId,
						data.content,
					);
					if (result.error) {
						ws.send(
							JSON.stringify({
								type: WsEvent.ERROR,
								payload: { message: result.error },
							}),
						);
					}
					break;
				}

				default: {
					ws.send(
						JSON.stringify({
							type: WsEvent.ERROR,
							payload: { message: `Unknown event type: ${data.type}` },
						}),
					);
				}
			}
		});

		ws.on("close", () => {
			if (clients.get(userId) === ws) {
				clients.delete(userId);
			}
		});
	});
}
