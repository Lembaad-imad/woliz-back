
export default (sequelize, DataTypes) => {
  const Ville = sequelize.define(
    'Ville',
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      partenaireId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      name: {
        type: DataTypes.STRING(150),
        allowNull: false,
      },
      status: {
        type: DataTypes.STRING(20),
        allowNull: false,
        defaultValue: 'actif',
      },
    },
    {
      tableName: 'villes',
      underscored: true,
      paranoid: true,
      timestamps: true,
      indexes: [
        { fields: ['partenaire_id'] },
        { unique: true, fields: ['partenaire_id', 'name'] },
      ],
    },
  );

  Ville.associate = (models) => {
    Ville.belongsTo(models.Partenaire, { foreignKey: 'partenaireId', as: 'partenaire' });
    Ville.hasMany(models.Zone, { foreignKey: 'villeId', as: 'zones', onDelete: 'CASCADE' });
  };

  return Ville;
};
