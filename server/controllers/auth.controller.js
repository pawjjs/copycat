import jwt from "jsonwebtoken";
import { getEnv } from '../config/config.js';

// TODO: add dummy secret to check against in case of a invalid login
const login = async (req, res) => {
	// TODO: add db checks and stuff
	const username = "dummy_username";
	const role = "dummy_role";
	const id = "dummy_id";

	// TODO: add refresh
	// TODO: consider some util for this, idk yet
	const accessToken = jwt.sign(
		{ username, role, id },
        getEnv("JWT").jwt_secret
	);

	res.json({ accessToken });
};

const register = async (req, res) => {
	try{
		const { login, password, nickname, is_guest} = req.body;
		const newUser = await authService.register(login, password, nickname, is_guest, "User");
		const { password: _, ...user } = newUser.toJSON();
		res.status(201).json({ user });
	} catch(error) {
		//console.error('Register error: ', error)
		if (error.status) {
			return res.status(error.status).json({ error: error.message });
		}
		res.status(500).json({ error: 'Internal server error.' });
	}
}

export { login, register };
