import jwt from "jsonwebtoken";
import { getEnv } from "../config/config.js";
import * as authService from "../services/auth.service.js";

const generateTokenPair = (data) => {
	const { jwt_secret, jwt_auth_lifetime, jwt_refresh_lifetime } = getEnv("JWT");

	const accessToken = jwt.sign(data, jwt_secret, {
		expiresIn: jwt_auth_lifetime,
	});

	const refreshToken = jwt.sign({}, jwt_secret, {
		expiresIn: jwt_refresh_lifetime,
	});

	return { accessToken, refreshToken };
};

const login = async (req, res) => {
	try {
		const { login, secret } = req.body;
		const { nickname, role, id } = await authService.login(login, secret);

		const tokens = generateTokenPair({ nickname, role, id });

		res.json(tokens);
	} catch (e) {
		return res
			.status(e.status || 500)
			.json({ error: !e.status ? "Internal server error." : e.message });
	}
};

const register = async (req, res) => {
	try {
		const { login, secret, nickname, is_guest } = req.body;
		await authService.register(login, secret, nickname, is_guest, "User");

		res.status(201).json({ message: "Account registered successfully" });
	} catch (error) {
		return res
			.status(error.status || 500)
			.json({ error: error.message || "Internal server error." });
	}
};

export { login, register };
