import { UserRole } from "../enums/user.role.enum.js";
import * as authService from "../services/auth.service.js";

const login = async (req, res) => {
	try {
		const { login, secret } = req.body;
		const { nickname, role, id } = await authService.login(login, secret);

		const tokens = authService.generateTokenPair({ nickname, role, id });

		res.status(200).json(tokens);
	} catch (e) {
		res
			.status(e.status || 500)
			.json({ error: !e.status ? "Internal server error." : e.message });
	}
};

const register = async (req, res) => {
	try {
		const { login, secret, nickname, is_guest } = req.body;
		await authService.register(
			login,
			secret,
			nickname,
			is_guest,
			UserRole.USER,
		);

		res.status(201).json({ message: "Account registered successfully." });
	} catch (error) {
		res
			.status(error.status || 500)
			.json({ error: error.message || "Internal server error." });
	}
};

const validateTokens = async (req, res) => {
	const { access_token, refresh_token } = req.body;

	let isValid = true;

	try {
		if (!access_token && !refresh_token) {
			throw Object.assign(new Error("No tokens provided."), {
				status: 400,
			});
		}

		if (access_token)
			isValid = isValid && authService.validateTokenSignature(access_token);
		if (refresh_token)
			isValid = isValid && authService.validateTokenSignature(refresh_token);

		if (!isValid)
			throw Object.assign(new Error("Tokens are invalid or expired."), {
				status: 401,
			});

		res.status(204).json({ message: "Token ok." });
	} catch (e) {
		res
			.status(e.status || 500)
			.json({ error: !e.status ? "Internal server error." : e.message });
	}
};

const refreshTokens = (req, res) => {
	const { refresh_token } = req.body;

	// TODO: add blacklisting refresh tokens, currently added on a different branch
	try {
		const { nickname, role, id } = authService.decodeToken(refresh_token);
		const tokens = authService.generateTokenPair({ nickname, role, id });

		res.status(200).json(tokens);
	} catch (e) {
		res
			.status(e.status || 500)
			.json({ error: !e.status ? "Internal server error." : e.message });
	}
};

const authMiddleware = (req, res, next) => {
	const header = req.headers.authorization;

	if (!header) {
		return res.status(401).json({ message: "No tokens provided." });
	}

	const token = header.split(" ")[1];
	if (!token) {
		return res.status(401).json({ message: "Invalid token." });
	}

	try {
		authService.validateTokenSignature(token);
		req.user = authService.validateTokenExpiration(token);
		next();
	} catch {
		res.status(401).json({ message: "Invalid token provided." });
	}
};

export { authMiddleware, login, refreshTokens, register, validateTokens };
