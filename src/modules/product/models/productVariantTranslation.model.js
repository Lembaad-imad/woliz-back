
export default (sequelize, DataTypes) => {
  const ProductVariantTranslation = sequelize.define(
    'ProductVariantTranslation',
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      variantId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      locale: {
        type: DataTypes.STRING(5),
        allowNull: false,
      },
      name: {
        type: DataTypes.STRING(255),
        allowNull: false,
      },
      description: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      packagingLabel: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
    },
    {
      tableName: 'product_variant_translations',
      underscored: true,
      paranoid: false,
      timestamps: true,
      indexes: [
        { unique: true, fields: ['variant_id', 'locale'] },
      ],
    },
  );

  ProductVariantTranslation.associate = (models) => {
    ProductVariantTranslation.belongsTo(models.ProductVariant, { foreignKey: 'variantId', as: 'variant' });
  };

  return ProductVariantTranslation;
};
