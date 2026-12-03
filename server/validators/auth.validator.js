import { body, validationResult } from "express-validator";

// TODO: add length checks to both, not agreed upon yet
const createLoginValidationChain = () =>
	body("login")
		.exists()
		.isString()
		.notEmpty()
		.withMessage("Valid login must be provided");

const createSecretValidatorChain = () =>
	body("secret")
		.exists()
		.isString()
		.notEmpty()
		.withMessage("Valid secret must be provided");

const validateUserCredentials = [
	createLoginValidationChain(),
	createSecretValidatorChain(),
	(req, res, next) => {
		const validationErrors = validationResult(req);
		if (!validationErrors.isEmpty()) {
			const errorMessages = validationErrors
				.array()
				.map((error) => ({ msg: error.msg }));

			// Not too wise to be returning all the validation errors on login,
			// TODO: reconsider just returning a bad req, leaving it due to debugging reasons
			// TODO: consider exporting it to a more general validator template for reusability
			return res.status(400).json({ errors: errorMessages });
		}

		next();
	},
];

export {
	createLoginValidationChain,
	createSecretValidatorChain,
	validateUserCredentials,
};
