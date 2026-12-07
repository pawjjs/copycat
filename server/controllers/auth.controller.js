import jwt from "jsonwebtoken";
import { getEnv } from "../config/config.js";
import * as authService from "../services/auth.service.js";

// TODO: add dummy secret to check against in case of a invalid login
const login = async (_req, res) => {
	// TODO: add db checks and stuff
	const username = "dummy_username";
	const role = "dummy_role";
	const id = "dummy_id";

	// TODO: add refresh
	// TODO: consider some util for this, idk yet
	const accessToken = jwt.sign(
		{ username, role, id },
		getEnv("JWT").jwt_secret,
	);

	res.json({ accessToken });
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
