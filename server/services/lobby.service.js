import { LobbyState } from "../enums/lobbystate.enum.js";
import { createGame } from "../game/game.manager.js";
import * as lobbyRepo from "../repositories/lobby.repository.js";
import * as userRepo from "../repositories/user.repository.js";

export async function getAllLobbies() {
	return await lobbyRepo.findAll();
}

export async function getLobbyById(id) {
	return await lobbyRepo.findById(id);
}

export async function createLobby() {
	return await lobbyRepo.create();
}

export async function joinLobby(lobbyId, userId) {
	const lobby = await lobbyRepo.findById(lobbyId);
	const user = await userRepo.findById(userId);

	if (!lobby) {
		return { error: "Lobby not found", status: 404 };
	}
	if (lobby.status !== LobbyState.WAITING) {
		return {
			error: "Cannot join a lobby that is not waiting for players",
			status: 409,
		};
	}
	if (!user) {
		return { error: "User not found", status: 404 };
	}
	if (user.lobby_id === lobbyId) {
		return { error: "User is already in this lobby", status: 409 };
	}

	const updatedLobby = await lobbyRepo.assignUserToLobby(lobbyId, userId);

	if (!updatedLobby) {
		return { error: "Failed to join lobby", status: 409 };
	}

	return {
		joinedUser: { id: user.id, nickname: user.nickname },
	};
}

// TODO: Later kicking should be only available for admins and lobby owners
export async function kickUserFromLobby(lobbyId, userId) {
	const lobby = await lobbyRepo.findById(lobbyId);

	if (!lobby) {
		return { error: "Lobby not found", status: 404 };
	}

	const user = await userRepo.findById(userId);

	if (!user) {
		return { error: "User not found", status: 404 };
	}
	if (user.lobby_id !== lobbyId) {
		return { error: "User is not in this lobby", status: 409 };
	}

	const { removed, lobby: updatedLobby } = await lobbyRepo.removeUserFromLobby(
		lobbyId,
		userId,
	);

	if (!removed) {
		return { error: "User is no longer in this lobby", status: 409 };
	}

	if (!updatedLobby) {
		return { error: "Lobby was deleted during the operation", status: 404 };
	}

	return {
		kickedUser: { id: user.id, nickname: user.nickname },
		lobby: updatedLobby,
	};
}

export async function deleteLobby(lobbyId) {
	return await lobbyRepo.removeLobbyById(lobbyId);
}

export async function startLobbyGame(lobbyId) {
	const lobby = await lobbyRepo.findById(lobbyId);

	if (!lobby) {
		return { error: "Lobby not found", status: 404 };
	}

	// TODO: needs to be divided later
	if (lobby.status !== LobbyState.WAITING) {
		return { error: "Game already started or finished", status: 409 };
	}

	const users = lobby.users ?? [];
	if (users.length < 2) {
		return { error: "At least 2 players are required to start", status: 400 };
	}

	const statusResult = await updateLobbyStatus(lobbyId, LobbyState.IN_GAME);
	if (statusResult.error) {
		return statusResult;
	}

	const game = createGame(lobbyId, users);
	game.start();

	return {
		lobbyId,
		status: LobbyState.IN_GAME,
	};
}

export async function updateLobbyStatus(lobbyId, status) {
	if (!Object.values(LobbyState).includes(status)) {
		return { error: `Invalid lobby status: ${status}`, status: 400 };
	}

	const updated = await lobbyRepo.updateStatus(lobbyId, status);
	if (!updated) {
		return { error: "Lobby not found", status: 404 };
	}

	return { lobbyId, status };
}
