import { body, header, validationResult } from "express-validator";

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

const createNicknameValidatorChain = () =>
	body("nickname")
		.exists()
		.isString()
		.notEmpty()
		.withMessage("Valid nickname must be provided");

const createIsGuestValidatorChain = () =>
	body("is_guest")
		.exists()
		.isBoolean()
		.withMessage("Valid isGuest boolean must be provided");

const createTokenValidatorChain = (tokenName) =>
	body(tokenName)
		.optional()
		.isString()
		.notEmpty()
		.withMessage(`Valid ${tokenName} must be provided`);

const createAuthorizationValidatorChain = () =>
	header("authorization")
		.exists()
		.isString()
		.notEmpty()
		.withMessage("Authorization header must be provided");

// TODO: consider exporting it to a more general validator template for reusability
const validationFailureHandler = (req, res, next) => {
	const validationErrors = validationResult(req);
	if (!validationErrors.isEmpty()) {
		// Not too wise to be returning all the validation errors on login
		return res.status(400).json({ message: "Bad request" });
	}

	next();
};

const validateUserCredentials = [
	createLoginValidationChain(),
	createSecretValidatorChain(),
	validationFailureHandler,
];

const validateUserCreationData = [
	createLoginValidationChain(),
	createSecretValidatorChain(),
	createNicknameValidatorChain(),
	createIsGuestValidatorChain(),
	validationFailureHandler,
];

const validateTokenValidationData = [
	createTokenValidatorChain("access_token"),
	createTokenValidatorChain("refresh_token"),
	validationFailureHandler,
];

const validateTokenRefreshData = [
	createTokenValidatorChain("refresh_token"),
	validationFailureHandler,
];

const validateAuthorization = [
	createAuthorizationValidatorChain(),
	validationFailureHandler,
];

export {
	createLoginValidationChain,
	createSecretValidatorChain,
	validateAuthorization,
	validateTokenRefreshData,
	validateTokenValidationData,
	validateUserCreationData,
	validateUserCredentials,
};
