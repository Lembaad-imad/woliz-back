
export default (sequelize, DataTypes) => {
  const Partenaire = sequelize.define(
    'Partenaire',
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      name: {
        type: DataTypes.STRING(255),
        allowNull: false,
      },
      contact: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      email: {
        type: DataTypes.STRING(255),
        allowNull: true,
        validate: { isEmail: true },
      },
      phone: {
        type: DataTypes.STRING(30),
        allowNull: true,
      },
      status: {
        type: DataTypes.STRING(20),
        allowNull: false,
        defaultValue: 'actif',
      },
    },
    {
      tableName: 'partenaires',
      underscored: true,
      paranoid: true,
      timestamps: true,
      indexes: [{ fields: ['status'] }],
    },
  );

  Partenaire.associate = (models) => {
    Partenaire.hasMany(models.Ville, { foreignKey: 'partenaireId', as: 'villes', onDelete: 'CASCADE' });
  };

  return Partenaire;
};
