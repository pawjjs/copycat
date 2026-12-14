import {Game} from "./game.js";
import {WsEvent} from "../enums/wsEvents.enum.js";
import { sendToLobby, sendToUser } from "../ws/ws.js";

const activeGames = new Map();

export function createGame(lobbyId, players) {
    const game = new Game(lobbyId, players);
    activeGames.set(lobbyId, game);
    bindGameEvents(game);
    return game;
}

export function bindGameEvents  (game) {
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

    game.on(WsEvent.ENDROUND, (payload) => {
        sendToLobby(game.players, WsEvent.ENDROUND, payload);
    });

    game.on(WsEvent.ENDGAME, async (payload) => {
        sendToLobby(game.players, WsEvent.ENDGAME, payload);
        removeGame(game.lobbyId);
    });

    game.on(WsEvent.ERROR, ({ userId, message }) => {
        sendToUser(userId, WsEvent.ERROR, { message });
    });
}

export function submitGuess(lobbyId, userId, content) {
    const game = activeGames.get(lobbyId);
    if (!game) {
        return { error: "Game not found" };
    }

    game.emit(WsEvent.GUESS, { userId, content });
    return { ok: true };
}

export function getGame(lobbyId) {
    return activeGames.get(lobbyId) ?? null;
}

export function removeGame(lobbyId) {
    activeGames.delete(lobbyId);
}