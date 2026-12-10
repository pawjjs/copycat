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

	res.status(201).json(lobby);
}

export async function joinLobby(req, res) {
	const lobbyId = parseInt(req.params.id, 10);
	const userId = req.body?.userId;

	if (!userId) {
		return res.status(400).json({ error: "userId is required" });
	}

	const result = await lobbyService.joinLobby(lobbyId, userId);
	if (result.error) {
		return res.status(result.status).json({ error: result.error });
	}

	res.json({
		message: `Player ${result.joinedUser.nickname} joined lobby: ${lobbyId}`,
		joinedUser: result.joinedUser,
		lobby: result.lobby,
	});
}

export async function kickFromLobby(req, res) {
	const lobbyId = parseInt(req.params.id, 10);
	const userId = req.body?.userId;

	if (!userId) {
		return res.status(400).json({ error: "userId is required" });
	}

	const result = await lobbyService.kickUserFromLobby(lobbyId, userId);
	if (result.error) {
		return res.status(result.status).json({ error: result.error });
	}

	res.json({
		message: `User ${result.kickedUser.nickname} was kicked from lobby ${lobbyId}`,
		kickedUser: result.kickedUser,
		lobby: result.lobby,
	});
}

export async function deleteLobby(req, res) {
	const lobbyId = parseInt(req.params.id, 10);
	const deletedLobby = await lobbyService.deleteLobby(lobbyId);

	if (!deletedLobby) {
		return res.status(404).json({ error: "Lobby not found" });
	}

	res.json({
		message: `Lobby ${lobbyId} was deleted`,
		lobby: deletedLobby,
	});
}

export async function startGame(req, res) {
	const lobbyId = parseInt(req.params.id, 10);

	const result = await lobbyService.startLobbyGame(lobbyId);
	if (result.error) {
		return res.status(result.status).json({ error: result.error });
	}

	res.json({
		message: `Game started in lobby ${lobbyId}`,
	});
}
