import * as authService from "../services/auth.service.js"; // not a fan but i think it must be this way

export const verifyAccessToken = (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({ error: "Access token is missing." });
    }

    const token = authHeader.slice(7).trim();
    if (!token) {
        return res.status(401).json({ error: "Access token is missing." });
    }

    try {
        const decoded = authService.validateTokenSignature(token);

        if (decoded.type === "ws") {
            return res.status(401).json({ error: "Invalid token type." });
        }

        req.user = decoded;
        next();
    } catch {
        return res.status(401).json({ error: "Invalid or expired access token." });
    }
};