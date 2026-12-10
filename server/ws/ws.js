import { WebSocketServer } from "ws";

export function initWebSocket(httpServer) {

    const clients = {};
    const webSocketServer = new WebSocketServer({
        server: httpServer,
    });

    webSocketServer.on("connection", (client) => {
        client.send("Hello Client");
        client.on("message", (message) => {
            const data = JSON.parse(message);

            if (data.type === "AUTH") {
                clients[data.id] = client;
            }

            if (data.type === "MSG") {
                const recipient = clients[data.to];

                if (recipient && recipient.readyState === 1) {
                    recipient.send(data.content);
                }
            }
        });

        client.on("close", () => {
            for (const id in clients) {
                if (clients[id] === client) {
                    delete clients[id];
                }
            }
        });
    });

}