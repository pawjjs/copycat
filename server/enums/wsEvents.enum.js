import { Enum } from "./enum.js";

const WsEvent = Enum([
	// System
	"CONNECTED",
	"ERROR",

	// Lobby
	"JOIN_LOBBY",

	// Chat
	"CHAT_MESSAGE",

	// Game
	"START_GAME",
	"GUESS",
	"WORD_GUESSED",
	"START_ROUND",
	"END_ROUND",
	"END_GAME",
	"SECRET_WORD",
	"WRONG_GUESS",
	"TIMEOUT",

	// Canvas
]);

export { WsEvent };
