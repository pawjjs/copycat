import { LobbyState } from "../enums/lobbystate.enum.js";
import dbModule from "../models/index.js";

const { lobby: Lobby, user: User } = dbModule;

const lobbyInclude = [
	{
		model: User,
		as: "users",
		attributes: ["id", "nickname"],
	},
];

export async function findAll() {
	return await Lobby.findAll({
		include: lobbyInclude,
	});
}

export async function findById(id) {
	return await Lobby.findByPk(id, {
		include: lobbyInclude,
	});
}

export async function create() {
	const newLobby = await Lobby.create({
		status: LobbyState.WAITING,
	});
	return await findById(newLobby.id);
}

export async function assignUserToLobby(lobbyId, userId) {
	const user = await User.findByPk(userId);
	if (!user) return null;

	user.lobby_id = lobbyId;
	await user.save();
	return await findById(lobbyId);
}

export async function removeUserFromLobby(lobbyId, userId) {
	const [affectedRows] = await User.update(
		{ lobby_id: null },
		{
			where: {
				id: userId,
				lobby_id: lobbyId,
			},
		},
	);

	if (affectedRows === 0) {
		return { removed: false, lobby: null };
	}

	const lobby = await findById(lobbyId);
	return { removed: true, lobby };
}

export async function removeLobbyById(lobbyId) {
	const lobby = await findById(lobbyId);
	if (!lobby) {
		return null;
	}

	await Lobby.destroy({
		where: { id: lobbyId },
	});
	return lobby;
}

export async function updateStatus(lobbyId, status) {
	const [affectedRows] = await Lobby.update(
		{ status },
		{ where: { id: lobbyId } },
	);
	return affectedRows > 0;
}
