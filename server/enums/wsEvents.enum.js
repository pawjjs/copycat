import { Enum } from "./enum.js";

const WsEvent = Enum([
    "connected",
    "error",

    // Lobby
    "join_lobby",

    // Chat
    "chat_message",

    // Game
    "start_game",

    // Canvas

]);

export { WsEvent };