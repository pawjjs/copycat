import dotenv from "dotenv";

dotenv.config();

const envVariables = {
	DATABASE_DEVELOPMENT: {
		username: process.env.DB_USER,
		password: process.env.DB_PASSWORD,
		database: process.env.DB_NAME,
		host: process.env.DB_HOST,
		port: process.env.DB_PORT,
		dialect: "postgres",
	},
	JWT: {
		jwt_secret: process.env.JWT_SECRET,
		jwt_auth_lifetime: process.env.JWT_AUTH_LIFETIME_SECONDS,
		jwt_refresh_lifetime: process.env.JWT_REFRESH_LIFETIME_SECONDS,
	},
};

const getEnv = (env) => {
	const envCategory = env || process.env.NODE_ENV;
	return envVariables[envCategory] || {};
};

export { getEnv };
