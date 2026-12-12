import { Enum } from "./enum.js";

const WsEvent = Enum([
	// System
	"connected",
	"error",

	// Lobby
	"joinLobby",

	// Chat
	"chatMessage",

	// Game
	"startGame",
	"guess",
	"wordGuessed",
	"startRound",
	"secretWord",
	"wrongGuess",

	// Canvas
]);

export { WsEvent };
