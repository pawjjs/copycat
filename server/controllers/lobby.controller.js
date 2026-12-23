import * as lobbyService from "../services/lobby.service.js";

export async function getLobbies(_req, res) {
	const lobbies = await lobbyService.getAllLobbies();
	res.json(
		lobbies.map((lobby) => ({
			id: lobby.id,
			status: lobby.status,
			playersCount: lobby.users.length,
		})),
	);
}

export async function getLobby(req, res) {
	const lobbyId = parseInt(req.params.id, 10);
	const lobby = await lobbyService.getLobbyById(lobbyId);

	if (!lobby) {
		return res.status(404).json({ error: "Lobby not found" });
	}
	res.json({
		id: lobby.id,
		status: lobby.status,
		playersCount: lobby.users.length,
	});
}

export async function createLobby(_req, res) {
	const lobby = await lobbyService.createLobby();

	res.status(201).json({
		id: lobby.id,
		status: lobby.status,
	});
}

export async function joinLobby(req, res) {
	const lobbyId = parseInt(req.params.id, 10);
	const userId = req.body?.userId;

	const result = await lobbyService.joinLobby(lobbyId, userId);
	if (result.error) {
		return res.status(result.status).json({ error: result.error });
	}

	res.json({
		message: `Player ${result.joinedUser.nickname} joined lobby: ${lobbyId}`,
		userId: result.joinedUser.id,
		nickname: result.joinedUser.nickname,
		lobbyId: lobbyId,
	});
}

export async function kickFromLobby(req, res) {
	const lobbyId = parseInt(req.params.id, 10);
	const userId = req.body?.userId;

	const result = await lobbyService.kickUserFromLobby(lobbyId, userId);
	if (result.error) {
		return res.status(result.status).json({ error: result.error });
	}

	res.json({
		message: `User ${result.kickedUser.nickname} was kicked from lobby ${lobbyId}`,
		userId: result.kickedUser.id,
		nickname: result.kickedUser.nickname,
		lobbyId: lobbyId,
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
		lobbyId: lobbyId,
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
		lobbyId: lobbyId,
	});
}
