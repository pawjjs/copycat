import jwt from "jsonwebtoken";
import {WebSocket, WebSocketServer} from "ws";
import {getEnv} from "../config/config.js";
import {WsEvent} from "../enums/wsEvents.enum.js";
import * as gameManager from "../game/game.manager.js";

const clients = new Map();
const blackListedTokens = new Map();
const {jwt_secret} = getEnv("JWT");

const rejectUpgrade = (socket, statusCode, message) => {
    socket.write(
        `HTTP/1.1 ${statusCode} ${message}\r\nConnection: close\r\n\r\n`,
    );
    socket.destroy();
};

export const sendToUser = (userId, type, payload) => {
    const client = clients.get(userId);
    sendJson(client, type, payload);
};

export const sendToLobby = (players, type, payload) => {
    for (const player of players) {
        const client = clients.get(player.id);
        sendJson(client, type, payload);
    }
};

const sendJson = (ws, type, payload) => {
    if (ws && ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify({ type, payload }));
    }
};

const sendError = (ws, message) => {
    sendJson(ws, WsEvent.ERROR, { message });
};

const deleteExpiredBlackListedTokens = () => {
    const now = Math.floor(Date.now() / 1000); //expiresAt is in seconds but Date.now() is in miliseconds
    for (const [jti, expiresAt] of blackListedTokens) {
        if (expiresAt > now) break;
        blackListedTokens.delete(jti);
    }
}

const authenticateUpgrade = (req) => {
    const token = req.headers["sec-websocket-protocol"]?.split(",")[0]?.trim();

    if (!token) {
        return {status: 401, message: "Unauthorized"};
    }

    let decodedToken;
    try {
        decodedToken = jwt.verify(token, jwt_secret);
    } catch (e) {
        const status = e.status || 401;
        return {status, message: status === 401 ? "Unauthorized" : "Bad Request"};
    }

    deleteExpiredBlackListedTokens();

    if (
        decodedToken.type !== "ws" ||
        !decodedToken.id ||
        !decodedToken.jti ||
        blackListedTokens.has(decodedToken.jti)
    ) {
        return {status: 401, message: "Unauthorized"};
    }
    blackListedTokens.set(decodedToken.jti, decodedToken.exp); //exp is in seconds
    return {user: decodedToken};
}

const upgradeConnection = (webSocketServer) => (req, socket, head) => {

    const auth = authenticateUpgrade(req);

    if(!auth.user){
        rejectUpgrade(socket, auth.status, auth.message);
        return;
    }

    req.user = auth.user;

    webSocketServer.handleUpgrade(req, socket, head, (ws) => {
        webSocketServer.emit("connection", ws, req);
    });
};

const parseMessage = (rawMessage) => {
    try {
        return JSON.parse(rawMessage.toString());
    } catch {
        return null;
    }
};

const routeMessage = (ws, userId, rawMessage) => {
    const data = parseMessage(rawMessage);

    if(!data) {
        sendError(ws, "Invalid JSON");
        return
    }

    switch (data.type) {
        case WsEvent.CHAT_MESSAGE: {
            sendToUser(data.to, WsEvent.CHAT_MESSAGE, {
                from: userId,
                content: data.content,
            });
            break;
        }

        case WsEvent.GUESS: {
            const result = gameManager.submitGuess(
                data.lobbyId,
                userId,
                data.content,
            );
            if (result.error) {
                sendError(ws, result.error);
            }
            break;
        }

        default: {
            sendError(ws, `Unknown event type: ${data.type}`);
        }
    }
}

const registerClient = (ws, req) => {
    const userId = req.user.id;

    if (clients.get(userId)?.readyState === WebSocket.OPEN) {
        ws.close(4001, "Session already active");
        return;
    }

    clients.set(userId, ws);
    sendJson(ws, WsEvent.CONNECTED, { userId });


    ws.on("message", (rawMessage) => routeMessage(ws, userId, rawMessage));

    ws.on("close", () => {
        if (clients.get(userId) === ws) {
            clients.delete(userId);
        }
    });
};

export function initWebSocket(httpServer) {
    const webSocketServer = new WebSocketServer({
        noServer: true,
    });

    httpServer.on("upgrade", upgradeConnection(webSocketServer));

    webSocketServer.on("connection", registerClient);
}
