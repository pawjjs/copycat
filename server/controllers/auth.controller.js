import * as authService from "../services/auth.service.js";

const login = async (req, res) => {
	res.json({});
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
