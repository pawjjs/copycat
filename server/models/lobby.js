import { Model } from "sequelize";
import { LobbyState } from "../enums/lobbystate.enum.js";

export default (sequelize, DataTypes) => {
	class lobby extends Model {
		/**
		 * Helper method for defining associations.
		 * This method is not a part of Sequelize lifecycle.
		 * The `models/index` file will call this method automatically.
		 */
		static associate(models) {
			lobby.hasMany(models.user, {
				foreignKey: "lobby_id",
				as: "users",
			});
		}
	}
	// TODO: need to change lobby id how it works, maybe UUID
	lobby.init(
		{
			id: {
				type: DataTypes.INTEGER,
				primaryKey: true,
				autoIncrement: true,
			},
			status: {
				type: DataTypes.STRING,
				allowNull: false,
				defaultValue: LobbyState.WAITING,
			},
		},
		{
			sequelize,
			modelName: "lobby",
		},
	);
	return lobby;
};
