import { Enum } from "./enum.js";

const LobbyState = Enum([
    "waiting",
    "in_game",
    "finished",
]);

export { LobbyState };