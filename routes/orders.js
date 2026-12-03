const express = require("express");
const { Op } = require("sequelize");

const router = express.Router();
const sequelize = require("../config/db");
const Order = require("../models/orders");
const OrderItem = require("../models/orderItem");
const Product = require("../models/product");
const User = require("../models/user");
const { authenticate, authorize } = require("../middlewares/auth");

const ORDER_STATUSES = ["pending", "paid", "shipped", "delivered", "cancelled"];

// Reusable "load the order with its lines and products" include
const withItems = {
  include: [
    {
      model: OrderItem,
      as: "items",
      include: [{ model: Product, as: "product" }],
    },
  ],
};

// The authorize middleware only blocks non-admins; it does not tell a handler
// whether the current user IS an admin. This helper answers that question.
const isAdmin = async (req) => {
  const user = await User.findByPk(req.user.id);
  return user?.role === "admin";
};

// Create an order together with its order_items.
// The client sends only productId + quantity; prices and totals come from the DB.
router.post("/orders", authenticate, async (req, res) => {
  const { items, shippingAddress } = req.body;

  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ message: "An order needs at least one item" });
  }

  const transaction = await sequelize.transaction();

  try {
    // 1. Load every requested product in one query
    const productIds = items.map((item) => item.productId);
    const products = await Product.findAll({
      where: { id: { [Op.in]: productIds } },
      transaction,
      lock: transaction.LOCK.UPDATE, // stops two buyers taking the last unit
    });

    const productsById = new Map(products.map((p) => [p.id, p]));
    const orderItems = [];
    let total = 0;

    // 2. Validate and price every line using the DATABASE values
    for (const line of items) {
      const product = productsById.get(line.productId);
      const quantity = Number(line.quantity);

      if (!product) {
        throw Object.assign(new Error(`Product ${line.productId} not found`), {
          status: 404,
        });
      }

      if (!Number.isInteger(quantity) || quantity < 1) {
        throw Object.assign(
          new Error("Each quantity must be a positive whole number"),
          { status: 400 },
        );
      }

      if (!product.isAvailable || product.stock < quantity) {
        throw Object.assign(
          new Error(`Not enough stock for ${product.name}`),
          { status: 409 },
        );
      }

      // DECIMAL columns come back from Postgres as strings, so Number() them
      const unitPrice = Number(product.discountPrice) || Number(product.price);

      orderItems.push({
        productId: product.id,
        name: product.name,
        quantity,
        unitPrice,
      });

      total += unitPrice * quantity;

      // 3. Reserve the stock
      product.stock -= quantity;
      await product.save({ transaction });
    }

    // 4. Create the parent order (userId comes from the JWT, never the body)
    const order = await Order.create(
      {
        userId: req.user.id,
        total: Math.round(total * 100) / 100,
        shippingAddress,
      },
      { transaction },
    );

    // 5. Create the child lines
    await OrderItem.bulkCreate(
      orderItems.map((item) => ({ ...item, orderId: order.id })),
      { transaction },
    );

    await transaction.commit();

    const created = await Order.findByPk(order.id, withItems);
    return res
      .status(201)
      .json({ message: "Order created successfully", order: created });
  } catch (error) {
    await transaction.rollback();
    return res.status(error.status || 500).json({
      message: error.status ? error.message : "Unable to create order",
      error: error.message,
    });
  }
});

// Admins see every order; a normal user only sees their own.
router.get("/orders", authenticate, async (req, res) => {
  try {
    const where = (await isAdmin(req)) ? {} : { userId: req.user.id };

    const orders = await Order.findAll({
      where,
      ...withItems,
      order: [["createdAt", "DESC"]],
    });

    return res.json({ message: "Orders retrieved successfully", orders });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Error retrieving orders: " + error.message });
  }
});

// Owner or admin only.
router.get("/order/:id", authenticate, async (req, res) => {
  try {
    const order = await Order.findByPk(req.params.id, withItems);

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    if (order.userId !== req.user.id && !(await isAdmin(req))) {
      return res
        .status(403)
        .json({ message: "You can only view your own orders" });
    }

    return res.json({ message: "Order found successfully", order });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Error retrieving order: " + error.message });
  }
});

// Admin only: the whole endpoint is gated by authorize.
router.patch("/order/:id/status", authenticate, authorize, async (req, res) => {
  try {
    const { status } = req.body;

    if (!ORDER_STATUSES.includes(status)) {
      return res.status(400).json({
        message: `status must be one of: ${ORDER_STATUSES.join(", ")}`,
      });
    }

    const order = await Order.findByPk(req.params.id);

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    order.status = status;
    await order.save();

    return res.json({ message: "Order status updated", order });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Error updating order: " + error.message });
  }
});

// Owner or admin only. order_items are removed by ON DELETE CASCADE.
router.delete("/order/:id", authenticate, async (req, res) => {
  try {
    const order = await Order.findByPk(req.params.id);

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    if (order.userId !== req.user.id && !(await isAdmin(req))) {
      return res
        .status(403)
        .json({ message: "You can only delete your own orders" });
    }

    await order.destroy();

    return res.json({ message: "Order deleted successfully" });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Error deleting order: " + error.message });
  }
});

module.exports = router;
