import * as lobbyService from "../services/lobby.service.js";

export async function getLobbies(_req, res) {
	const lobbies = await lobbyService.getAllLobbies();
	res.json(lobbies);
}

export async function getLobby(req, res) {
	const lobbyId = parseInt(req.params.id, 10);
	const lobby = await lobbyService.getLobbyById(lobbyId);

	if (!lobby) {
		return res.status(404).json({ error: "Lobby not found" });
	}
	res.json(lobby);
}

export async function createLobby(_req, res) {
	const lobby = await lobbyService.createLobby();

	res.json(lobby);
}

export async function joinLobby(req, res) {
	const lobbyId = parseInt(req.params.id, 10);
	const { playerId } = req.body ?? {};

	const result = await lobbyService.joinLobby(lobbyId, parseInt(playerId, 10));
	if (!result) {
		return res.status(404).json({ error: "Lobby or Player not found" });
	}
	res.json({
		message: `Player ${result.joinedPlayer.name} joined lobby: ${lobbyId}`,
		joinedPlayer: result.joinedPlayer,
		lobby: result.lobby,
	});
}

export async function leaveLobby(req, res) {
	const lobbyId = parseInt(req.params.id, 10);
	const { playerId } = req.body ?? {};

	const result = await lobbyService.leaveLobby(lobbyId, parseInt(playerId, 10));
	if (!result) {
		return res.status(404).json({ error: "Lobby or Player not found" });
	}

	res.json({
		message: `Player ${result.removedPlayer.name} leaved lobby ${lobbyId}`,
		removedPlayer: result.removedPlayerPlayer,
		lobby: result.lobby,
	});
}

export async function deleteLobby(req, res) {
	const lobbyId = parseInt(req.params.id, 10);
	const deletedLobby = await lobbyService.deleteLobby(lobbyId);

	if (!deletedLobby) {
		return res.status(404).json({ error: "'Lobby not found'y" });
	}

	res.json({
		message: `Lobby ${lobbyId} was deleted`,
		lobby: deletedLobby,
	});
}
