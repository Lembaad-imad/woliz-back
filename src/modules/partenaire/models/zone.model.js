export default (sequelize, DataTypes) => {
  const Zone = sequelize.define(
    'Zone',
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      villeId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      name: {
        type: DataTypes.STRING(150),
        allowNull: false,
      },
      endpoint: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      status: {
        type: DataTypes.STRING(20),
        allowNull: false,
        defaultValue: 'actif',
      },
    },
    {
      tableName: 'zones',
      underscored: true,
      paranoid: true,
      timestamps: true,
      indexes: [
        { fields: ['ville_id'] },
        { unique: true, fields: ['ville_id', 'name'] },
      ],
    },
  );

  Zone.associate = (models) => {
    Zone.belongsTo(models.Ville, { foreignKey: 'villeId', as: 'ville' });
    Zone.hasMany(models.Product, { foreignKey: 'zoneId', as: 'products' });
  };

  return Zone;
};
