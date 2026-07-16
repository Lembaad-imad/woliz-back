
export default (sequelize, DataTypes) => {
  const ProductVariant = sequelize.define(
    'ProductVariant',
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      productId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      sku: {
        type: DataTypes.STRING(100),
        allowNull: false,
        unique: true,
      },
      price: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: false,
      },
      costPrice: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: true,
      },
      size: {
        type: DataTypes.STRING(100),
        allowNull: true,
      },
      packaging: {
        type: DataTypes.STRING(100),
        allowNull: true,
      },
      stock: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },
      minStock: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      maxStock: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      validFrom: {
        type: DataTypes.DATEONLY,
        allowNull: false,
      },
      validUntil: {
        type: DataTypes.DATEONLY,
        allowNull: true,
      },
      metadata: {
        type: DataTypes.JSONB,
        allowNull: true,
      },
      isActive: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
      status: {
        type: DataTypes.STRING(20),
        allowNull: false,
        defaultValue: 'active',
      },
      createdBy: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      updatedBy: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
    },
    {
      tableName: 'product_variants',
      underscored: true,
      paranoid: true,
      timestamps: true,
      indexes: [
        { unique: true, fields: ['sku'] },
        { fields: ['product_id'] },
        { fields: ['product_id', 'is_active'] },
        { fields: ['status'] },
      ],
    },
  );

  ProductVariant.associate = (models) => {
    ProductVariant.belongsTo(models.Product, { foreignKey: 'productId', as: 'product' });
    ProductVariant.hasMany(models.ProductVariantTranslation, {
      foreignKey: 'variantId',
      as: 'translations',
      onDelete: 'CASCADE',
    });
    ProductVariant.hasMany(models.SkuHistory, { foreignKey: 'variantId', as: 'history' });
  };

  return ProductVariant;
};
