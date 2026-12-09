import { Enum } from "./enum.js";

// In case any roles are to be added, please remember to update them here
const UserRole = Enum(["admin", "user"]);

export { UserRole };
