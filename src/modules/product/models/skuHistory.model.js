
export default (sequelize, DataTypes) => {
  const SkuHistory = sequelize.define(
    'SkuHistory',
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      productId: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      variantId: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      sku: {
        type: DataTypes.STRING(100),
        allowNull: false,
      },
      
      changeType: {
        type: DataTypes.STRING(30),
        allowNull: false,
      },
      changeData: {
        type: DataTypes.JSONB,
        allowNull: true,
      },
      changedBy: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      changeSource: {
        type: DataTypes.STRING(20),
        allowNull: false,
        defaultValue: 'manual',
      },
      changedAt: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
      },
    },
    {
      tableName: 'sku_history',
      underscored: true,
      paranoid: false,
      timestamps: false,
      indexes: [
        { fields: ['product_id'] },
        { fields: ['variant_id'] },
        { fields: ['sku'] },
        { fields: ['changed_at'] },
      ],
    },
  );

  SkuHistory.associate = (models) => {
    SkuHistory.belongsTo(models.Product, { foreignKey: 'productId', as: 'product' });
    SkuHistory.belongsTo(models.ProductVariant, { foreignKey: 'variantId', as: 'variant' });
  };

  return SkuHistory;
};
