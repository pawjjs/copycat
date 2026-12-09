import * as userService from "../services/user.service.js";

export async function leaveLobby(req, res) {
    const userId = req.body?.userId;

    if (!userId) {
        return res.status(400).json({ error: "Valid userId is required" });
    }

    const result = await userService.leaveLobby(userId);
    if (result.error) {
        return res.status(result.status).json({ error: result.error });
    }

    res.json({
        message: `User ${result.leftUser.nickname} left the lobby`,
        leftUser: result.leftUser,
    });
}