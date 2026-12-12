import { Model } from "sequelize";

export default (sequelize, DataTypes) => {
	class user extends Model {
		/**
		 * Helper method for defining associations.
		 * This method is not a part of Sequelize lifecycle.
		 * The `models/index` file will call this method automatically.
		 */
		static associate(_models) {
			user.belongsTo(_models.lobby, {
				foreignKey: "lobby_id",
			});
		}
	}

	user.init(
		{
			id: {
				type: DataTypes.UUID,
				primaryKey: true,
				defaultValue: DataTypes.UUIDV4,
			},
			login: DataTypes.STRING,
			password: DataTypes.STRING,
			nickname: DataTypes.STRING,
			is_guest: DataTypes.BOOLEAN,
			role: DataTypes.STRING,
			lobby_id: {
				type: DataTypes.INTEGER,
				allowNull: true,
			},
		},
		{
			sequelize,
			modelName: "user",
		},
	);
	return user;
};
