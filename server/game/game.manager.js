import {Game} from "./game.js";


const activeGames = new Map();

export function createGame(lobbyId, players) {
    const game = new Game(lobbyId, players);
    activeGames.set(lobbyId, game);
    return game;
}


export function getGame(lobbyId) {
    return activeGames.get(lobbyId) ?? null;
}

export function removeGame(lobbyId) {
    activeGames.delete(lobbyId);
}