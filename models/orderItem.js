const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");

const OrderItem = sequelize.define(
  "OrderItem",
  {
    id: {
      primaryKey: true,
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
    },
    // Which order this line belongs to (matches Order.id, a UUID)
    orderId: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    // Which product was bought (matches Product.id, a UUID)
    productId: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    // Snapshot of the name at purchase time, so order history survives
    // even if the product is renamed later
    name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    quantity: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: { min: 1 },
    },
    // Price at purchase time (snapshot, not a live lookup)
    unitPrice: {
      type: DataTypes.DECIMAL(9, 2),
      allowNull: false,
    },
  },
  {
    tableName: "order_items",
    timestamps: true,
  },
);

module.exports = OrderItem;
