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
	if (!user) {
		return { error: "User not found", status: 404 };
	}
	if (user.lobby_id === lobbyId) {
		return { error: "User is already in this lobby", status: 409 };
	}

	const updatedLobby = await lobbyRepo.assignUserToLobby(lobbyId, userId);
	return {
		joinedUser: { id: user.id, nickname: user.nickname },
		lobby: updatedLobby,
	};
}

export async function leaveLobby(lobbyId, userId) {
	const lobby = await lobbyRepo.findById(lobbyId);
	const user = await userRepo.findById(userId);

	if (!lobby) {
		return { error: "Lobby not found", status: 404 };
	}
	if (!user) {
		return { error: "User not found", status: 404 };
	}
	if (user.lobby_id === lobbyId) {
		return { error: "User is already in this lobby", status: 409 };
	}

	if (user.lobby_id === lobbyId) {
		throw Object.assign(new Error("User is already in this lobby"), { status: 409 });
	}

	const updatedLobby = await lobbyRepo.assignUserToLobby(null, userId);
	return {
		removedUser: { id: user.id, nickname: user.nickname },
		lobby: updatedLobby,
	};
}

export async function deleteLobby(lobbyId) {
	return await lobbyRepo.removeLobbyById(lobbyId);
}
