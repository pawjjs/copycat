import express from "express";
import http from "http";
import swaggerJsdoc from "swagger-jsdoc";
import swaggerUi from "swagger-ui-express";
import { initWebSocket } from "./ws/ws.js";
import authRoutes from "./routes/auth.routes.js";
import lobbyRoutes from "./routes/lobby.routes.js";
import userRoutes from "./routes/user.routes.js";

const app = express();
const PORT = 3000;

const server = http.createServer(app);
initWebSocket(server);

app.use(express.json());

const swaggerSpec = swaggerJsdoc({
	definition: {
		openapi: "3.2.1",
		info: {
			title: "API",
			version: "1.0.0",
			description: "API",
		},
		servers: [{ url: "http://localhost:3000" }],
		components: {
			securitySchemes: {
				bearerAuth: {
					type: "http",
					scheme: "bearer",
					bearerFormat: "JWT",
				},
			},
		},
	},
	apis: ["./routes/*.js"],
});

app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.use("/lobbies", lobbyRoutes);
app.use("/auth", authRoutes);
app.use("/users", userRoutes);

server.listen(PORT);

// Kocham js!
