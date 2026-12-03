import jwt from "jsonwebtoken";
import config from "../config/config.js";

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
		config.development.jwt_secret,
	);

	res.json({ accessToken });
};

export { login };
