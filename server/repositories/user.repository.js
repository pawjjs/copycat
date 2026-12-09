import { Op } from "sequelize";
import dbModule from "../models/index.js";

const { user: User } = dbModule;

export async function register(
	login,
	password_hash,
	nickname,
	is_guest,
	role = "User",
) {
	return await User.create({
		login: login,
		password: password_hash,
		nickname: nickname,
		is_guest: is_guest,
		role: role,
	});
}

export async function findById(id) {
	return User.findByPk(id);
}

export async function findByLoginOrNickname(login, nickname) {
	return User.findOne({
		where: {
			[Op.or]: [{ login: login }, { nickname: nickname }],
		},
	});
}

export async function findByLogin(login) {
	return User.findOne({
		where: {
			login: login,
		},
	});
}
