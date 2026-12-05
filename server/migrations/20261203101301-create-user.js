/** @type {import('sequelize-cli').Migration} */
export default {
	async up(queryInterface, _Sequelize) {
		await queryInterface.createTable("users", {
			id: {
				allowNull: false,
				defaultValue: Sequelize.UUIDV4,
				primaryKey: true,
				type: Sequelize.UUID,
			},
			login: {
				allowNull: false,
				unique: true,
				type: Sequelize.STRING,
			},
			password: {
				allowNull: false,
				type: Sequelize.STRING,
			},
			nickname: {
				allowNull: false,
				unique: true,
				type: Sequelize.STRING,
			},
			is_guest: {
				allowNull: false,
				type: Sequelize.BOOLEAN,
			},
			role: {
				allowNull: false,
				type: Sequelize.STRING,
			},
			createdAt: {
				allowNull: false,
				type: Sequelize.DATE,
			},
			updatedAt: {
				allowNull: false,
				type: Sequelize.DATE,
			},
		});
	},
	async down(queryInterface, _Sequelize) {
		await queryInterface.dropTable("Users");
	},
};
