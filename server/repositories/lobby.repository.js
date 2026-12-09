import dbModule from "../models/index.js";

const { lobby: Lobby, user: User } = dbModule;

const lobbyInclude = [
	{
		model: User,
		as: "players",
		attributes: ["id", "nickname", "is_guest"],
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
		status: "waiting",
	});
	return await findById(newLobby.id);
}

export async function assignPlayerToLobby(lobbyId, userId) {
	const user = await User.findByPk(userId);
	if (!user) return null;

	user.lobby_id = lobbyId;
	await user.save();
	return await findById(lobbyId);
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
