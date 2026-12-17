import {validationResult} from "express-validator";

const validationFailureHandler = (req, res, next) => {
    const validationErrors = validationResult(req);
    if (!validationErrors.isEmpty()) {
        // Not too wise to be returning all the validation errors on login
        return res.status(400).json({ message: "Bad request" });
    }

    next();
};

export { validationFailureHandler }