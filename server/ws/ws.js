import jwt from "jsonwebtoken";
import { WebSocket, WebSocketServer } from "ws";
import { getEnv } from "../config/config.js";
import { WsEvent } from "../enums/wsEvents.enum.js";
import {getGame} from "../game/game.manager.js";

const clients = new Map();

const rejectUpgrade = (socket, statusCode, message) => {
	socket.write(
		`HTTP/1.1 ${statusCode} ${message}\r\nConnection: close\r\n\r\n`,
	);
	socket.destroy();
};

const sendToUser = (userId, type, payload) => {
	const client = clients.get(userId);
	if (client && client.readyState === WebSocket.OPEN) {
		client.send(JSON.stringify({ type, payload }));
	}
};

const sendToLobby = (players, type, payload) => {
	const frame = JSON.stringify({ type, payload });
	for (const player of players) {
		const client = clients.get(player.id);
		if (client && client.readyState === WebSocket.OPEN) {
			client.send(frame);
		}
	}
};

export function attachGameToWs(game) {
	game.on(WsEvent.STARTROUND, (payload) => {
		sendToLobby(game.players, WsEvent.STARTROUND, payload);
	});

	game.on(WsEvent.SECRETWORD, ({ userId, word }) => {
		sendToUser(userId, WsEvent.SECRETWORD, { word });
	});
	game.on(WsEvent.WRONGGUESS, ({ userId, guess }) => {
		sendToUser(userId, WsEvent.WRONGGUESS, {
			guess,
			message: "Incorrect guess",
		});
	});

	game.on(WsEvent.WORDGUESSED, (payload) => {
		sendToLobby(game.players, WsEvent.WORDGUESSED, payload);
	});
}

export function initWebSocket(httpServer) {
	const { jwt_secret } = getEnv("JWT");
	const blackListedTickets = new Map();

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
			for (const [jti, expiresAt] of blackListedTickets) {
				if (expiresAt > now) break;
				blackListedTickets.delete(jti);
			}

			if (
				decodedToken.type !== "ws" ||
				!decodedToken.id ||
				!decodedToken.jti ||
				blackListedTickets.has(decodedToken.jti)
			) {
				throw Object.assign(new Error("Invalid ticket."), { status: 401 });
			}
			blackListedTickets.set(decodedToken.jti, decodedToken.exp * 1000); //from sec to millisecond so  *1000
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
					const game = getGame(data.lobbyId);
					if (!game) {
						ws.send(
							JSON.stringify({
								type: WsEvent.ERROR,
								payload: { message: "Game not found" },
							}),
						);
						break;
					}

					if (userId === game.drawerId) {
						ws.send(JSON.stringify({
							type: WsEvent.ERROR,
							payload: { message: "You are drawing right now, you cannot guess." },
						}));
						break;
					}

					game.emit(WsEvent.GUESS, {userId, content: data.content});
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
