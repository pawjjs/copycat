import {body, param, validationResult} from "express-validator";
import {validationFailureHandler} from "./validator.js";

const createLobbyValidatorChain = () =>
    param("id")
        .exists()
        .isNumeric()
        .toInt()




const validateLobbyId = [
    createLobbyValidatorChain(),
    validationFailureHandler
]
export {validateLobbyId}