const express = require("express");
const router = require("./routes/product.js");
const userRouter = require("./routes/user.js");
const orderRouter = require("./routes/orders.js");
const sequelize = require("./config/db.js");
require("./models/user.js");
require("./models/product.js");
require("./models/orders.js");
require("./models/orderItem.js");

const app = express();

app.use(express.json());

app.use("/api/", router);
app.use("/api/", userRouter);
app.use("/api/", orderRouter);

const PORT = process.env.PORT || 5000;

app.listen(PORT, async () => {
  try {
    await sequelize.authenticate();
    await sequelize.sync({ alter: true });
    console.log(`Database connection established successfully`);
  } catch (err) {
    console.log(
      `There was an error connecting to the database -------- ${err.message}`,
    );
  }
  console.log(`Server is running on port ${PORT}`);
});

// Cehaguy was here
