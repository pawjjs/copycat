import * as userRepo from "../repositories/user.repository.js";

export async function leaveLobby(userId) {
    const user = await userRepo.findById(userId);
    if (!user) {
        return { error: "User not found", status: 404 };
    }

    if (!user.lobby_id) {
        return { error: "User is not currently in any lobby", status: 400 };
    }

    if (user.is_guest) {
        const deleted = await userRepo.deleteById(userId);
        if (!deleted) {
            return { error: "Failed to remove guest account", status: 409 };
        }
    } else {
        const cleared = await userRepo.leaveLobbyById(userId);
        if (!cleared) {
            return { error: "Failed to leave lobby", status: 409 };
        }
    }

    return {
        leftUser: {
            id: user.id,
            nickname: user.nickname,
        },
    };
}