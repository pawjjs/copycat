import { LobbyState } from "../enums/lobbystate.enum.js";
import { WsEvent } from "../enums/wsEvents.enum.js";
import * as lobbyService from "../services/lobby.service.js";
import { sendToLobby, sendToUser } from "../ws/ws.js";
import { Game } from "./game.js";

const activeGames = new Map();

export const createGame = (lobbyId, players) => {
	const game = new Game(lobbyId, players);
	activeGames.set(lobbyId, game);
	bindGameEvents(game);
	return game;
};

const endGame = async (game, payload) => {
	try {
		sendToLobby(game.players, WsEvent.END_GAME, payload);
	} finally {
		activeGames.delete(game.lobbyId);
		try {
			await lobbyService.updateLobbyStatus(game.lobbyId, LobbyState.FINISHED);
		} catch (err) {
			console.error(`Failed to mark lobby ${game.lobbyId} as finished:`, err);
		}
	}
};

export const bindGameEvents = (game) => {
	game.on(WsEvent.START_ROUND, (payload) => {
		sendToLobby(game.players, WsEvent.START_ROUND, payload);
	});

	game.on(WsEvent.SECRET_WORD, ({ userId, word }) => {
		sendToUser(userId, WsEvent.SECRET_WORD, { word });
	});
	game.on(WsEvent.WRONG_GUESS, ({ userId, guess }) => {
		sendToUser(userId, WsEvent.WRONG_GUESS, {
			guess,
			message: "Incorrect guess",
		});
	});

	game.on(WsEvent.WORD_GUESSED, (payload) => {
		sendToLobby(game.players, WsEvent.WORD_GUESSED, payload);
	});

	game.on(WsEvent.END_ROUND, (payload) => {
		sendToLobby(game.players, WsEvent.END_ROUND, payload);
	});

	game.on(WsEvent.END_GAME, (payload) => {
		endGame(game, payload);
	});

	game.on(WsEvent.ERROR, ({ userId, message }) => {
		sendToUser(userId, WsEvent.ERROR, { message });
	});
};

export const submitGuess = (lobbyId, userId, content) => {
	const game = activeGames.get(lobbyId);
	if (!game) {
		return { error: "Game not found" };
	}

	game.emit(WsEvent.GUESS, { userId, content });
	return { ok: true };
};
