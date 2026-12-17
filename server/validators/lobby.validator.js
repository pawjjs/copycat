import {body, param, validationResult} from "express-validator";
import {validationFailureHandler} from "./validator.js";

const createLobbyValidatorChain = () =>
    param("id")
        .exists()
        .isNumeric()
        .toInt()
        .withMessage("Valid lobby id must be provided");


const createUserValidatorChain = () =>
    body("userId")
        .exists()
        .isUUID()
        .notEmpty()
        .withMessage("Valid user id must be provided");


const validateLobbyId = [
    createLobbyValidatorChain(),
    validationFailureHandler
]

const validateLobbyAndUserId = [
    createLobbyValidatorChain(),
    createUserValidatorChain(),
    validationFailureHandler
]
export {validateLobbyAndUserId, validateLobbyId}