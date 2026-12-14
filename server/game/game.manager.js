import {Game} from "./game.js";
import {WsEvent} from "../enums/wsEvents.enum.js";
import { sendToLobby, sendToUser } from "../ws/ws.js";
import * as lobbyService from "../services/lobby.service.js";
import {LobbyState} from "../enums/lobbystate.enum.js";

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
        try {
            sendToLobby(game.players, WsEvent.ENDGAME, payload);
        } finally {
            endGame(game.lobbyId);
            try {
                await lobbyService.updateLobbyStatus(game.lobbyId, LobbyState.FINISHED);
            } catch (err) {
                console.error(`Failed to mark lobby ${game.lobbyId} as finished:`, err);
            }
        }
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

export function endGame(lobbyId) {
    activeGames.delete(lobbyId);
}