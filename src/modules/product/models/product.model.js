
export default (sequelize, DataTypes) => {
  const Product = sequelize.define(
    'Product',
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      sku: {
        type: DataTypes.STRING(50),
        allowNull: false,
        unique: true,
      },
      barcode: {
        type: DataTypes.STRING(64),
        allowNull: true,
        unique: true,
      },
      unit: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      price: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: false,
      },
      unitPrice: {
        type: DataTypes.VIRTUAL,
        get() {
          const unit = this.getDataValue('unit');
          const price = this.getDataValue('price');
          if (!unit || Number(unit) <= 0 || price === null || price === undefined) return null;
          return Math.round((Number(price) / Number(unit)) * 100) / 100;
        },
      },
      brandId: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      categoryId: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      type: {
        type: DataTypes.STRING(100),
        allowNull: true,
      },
      image: {
        type: DataTypes.STRING(500),
        allowNull: true,
      },
      imageMediaId: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      images: {
        type: DataTypes.JSONB,
        allowNull: true,
      },
      stock: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },
      minStock: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },
      status: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
      createdBy: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      createdByType: {
        type: DataTypes.STRING(20),
        allowNull: false,
        defaultValue: 'admin',
      },
      nanostoreId: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      zoneId: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
    },
    {
      tableName: 'products',
      underscored: true,
      paranoid: true,
      timestamps: true,
      indexes: [
        { unique: true, fields: ['sku'] },
        { unique: true, fields: ['barcode'] },
        { fields: ['nanostore_id'] },
        { fields: ['zone_id'] },
        { fields: ['category_id'] },
        { fields: ['brand_id'] },
        { fields: ['created_by'] },
      ],
    },
  );

  Product.associate = (models) => {
    Product.belongsTo(models.User, { foreignKey: 'createdBy', as: 'creator' });
    Product.belongsTo(models.Zone, { foreignKey: 'zoneId', as: 'zone' });
    Product.hasMany(models.ProductTranslation, { foreignKey: 'productId', as: 'translations', onDelete: 'CASCADE' });
    Product.hasMany(models.ProductVariant, { foreignKey: 'productId', as: 'variants', onDelete: 'CASCADE' });
    Product.hasMany(models.SkuHistory, { foreignKey: 'productId', as: 'history' });
  };

  return Product;
};
