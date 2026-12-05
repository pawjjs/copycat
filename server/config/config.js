import dotenv from "dotenv";

dotenv.config();

const envVariables={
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
    }
};

const getEnv = (env) => {
    const envCategory = env || process.env.NODE_ENV;
    return envVariables[envCategory] || {};
}

export { getEnv };
