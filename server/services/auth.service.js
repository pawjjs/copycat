import argon2 from "argon2";
import jwt from "jsonwebtoken";
import { getEnv } from "../config/config.js";
import { UserRole } from "../enums/user.role.enum.js";
import * as userRepo from "../repositories/user.repository.js";

const register = async (login, secret, nickname, is_guest, role) => {
	if (!Object.hasOwn(UserRole, role))
		throw Object.assign(new Error("Invalid role specified."), {
			status: 400,
		});

	const cleanLogin = login.trim();
	const cleanNickname = nickname.trim();

	const existingData = await userRepo.findByLoginOrNickname(
		cleanLogin,
		cleanNickname,
	);

	if (existingData) {
		if (existingData.login === cleanLogin) {
			throw Object.assign(new Error("This login is already taken."), {
				status: 409,
			});
		}
		if (existingData.nickname === cleanNickname) {
			throw Object.assign(new Error("This nickname is already taken."), {
				status: 409,
			});
		}
	}
	const passwordHash = await argon2.hash(secret);
	return await userRepo.register(
		cleanLogin,
		passwordHash,
		cleanNickname,
		is_guest,
		role,
	);
};

const login = async (login, secret) => {
	const cleanLogin = login.trim();

	// that's not really a secret so there is absolutely no pressure to hide this one
	const DUMMY_HASH =
		"$argon2i$v=19$m=16,t=2,p=1$MTIzMTIzMTEzNTQ$ozk+gaqd4+In8/B/SnYJvg";
	const user = await userRepo.findByLogin(cleanLogin);

	// we should always perform the comparison
	// this way the login's correctness cannot be guessed by the request exec time
	const hash = user?.password || DUMMY_HASH;

	const isSecretValid = await argon2.verify(hash, secret);

	if (!user || !isSecretValid)
		throw Object.assign(new Error("Invalid credentials provided."), {
			status: 401,
		});

	return { nickname: user.nickname, id: user.id, role: user.role };
};

const generateTokenPair = (data) => {
	const { jwt_secret, jwt_auth_lifetime, jwt_refresh_lifetime } = getEnv("JWT");

	const access_token = jwt.sign(data, jwt_secret, {
		expiresIn: +jwt_auth_lifetime || 3600,
	});

	const refresh_token = jwt.sign(data, jwt_secret, {
		expiresIn: +jwt_refresh_lifetime || 3600 * 1200,
	});

	return { access_token, refresh_token };
};

const validateTokenSignature = (token) => {
	try {
		const { jwt_secret } = getEnv("JWT");
		return !!jwt.verify(token, jwt_secret);
	} catch (_e) {
		throw Object.assign(new Error("Invalid token."), {
			status: 401,
		});
	}
};

const decodeToken = (token) => {
	try {
		const { jwt_secret } = getEnv("JWT");
		return jwt.verify(token, jwt_secret);
	} catch (_e) {
		throw Object.assign(new Error("Invalid token."), {
			status: 401,
		});
	}
};

const validateToken = (token) => {
	const { jwt_secret } = getEnv("JWT");
	let decoded;
	try {
		decoded = jwt.verify(token, jwt_secret);
	} catch (_e) {
		throw Object.assign(new Error("Invalid token."), {
			status: 401,
		});
	}

	if (!decoded.exp) {
		throw Object.assign(new Error("Token has no expiration."), {
			status: 401,
		});
	}

	const now = Math.floor(Date.now() / 1000);
	if (decoded.exp <= now) {
		throw Object.assign(new Error("Token expired."), {
			status: 401,
		});
	}

	return decoded;
};

export {
	decodeToken,
	generateTokenPair,
	login,
	register,
	validateToken,
	validateTokenSignature,
};
