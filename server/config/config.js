import dotenv from "dotenv";

dotenv.config();

export default {
	development: {
		username: process.env.POSTGRES_USER,
		password: process.env.POSTGRES_PASSWORD,
		database: process.env.POSTGRES_DB,
		host: process.env.DB_HOST,
		port: process.env.DB_PORT,
		dialect: "postgres",
		jwt_secret: process.env.JWT_SECRET,
	},
};
