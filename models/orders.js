const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");
const User = require("./user");

const Order = sequelize.define(
  "Order",
  {
    id: {
      primaryKey: true,
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
    },
    userId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    // [{ productId, name, quantity, unitPrice }]
    items: {
      type: DataTypes.JSONB,
      allowNull: false,
      defaultValue: [],
    },
    total: {
      type: DataTypes.DECIMAL(9, 2),
      allowNull: false,
    },
    status: {
      type: DataTypes.ENUM(
        "pending",
        "paid",
        "shipped",
        "delivered",
        "cancelled",
      ),
      allowNull: false,
      defaultValue: "pending",
    },
    shippingAddress: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
  },
  {
    tableName: "orders",
    timestamps: true,
  },
);

User.hasMany(Order, { foreignKey: "userId", as: "orders" });
Order.belongsTo(User, { foreignKey: "userId", as: "user" });

module.exports = Order;
