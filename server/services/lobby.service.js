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

	if (!lobby || !user) {
		return null;
	}

	const updatedLobby = await lobbyRepo.assignPlayerToLobby(lobbyId, userId);
	return {
		joinedPlayer: { id: user.id, nickname: user.nickname },
		lobby: updatedLobby,
	};
}

export async function leaveLobby(lobbyId, userId) {
	const lobby = await lobbyRepo.findById(lobbyId);
	const user = await userRepo.findById(userId);

	if (!lobby || !user) {
		return null;
	}

	const updatedLobby = await lobbyRepo.assignPlayerToLobby(null, userId);
	return {
		removedPlayer: { id: user.id, nickname: user.nickname },
		lobby: updatedLobby,
	};
}

export async function deleteLobby(lobbyId) {
	return await lobbyRepo.removeLobbyById(lobbyId);
}
