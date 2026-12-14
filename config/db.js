const { Sequelize } = require("sequelize");
require("dotenv").config();

const sequelize = new Sequelize(
  process.env.DATABASE_NAME || process.env.DB_NAME,
  process.env.DATABASE_USER || process.env.DB_USER,
  process.env.DATABASE_PASSWORD || process.env.DB_PASSWORD,
  {
    host: process.env.DATABASE_HOST || process.env.DB_HOST,
    dialect: process.env.DB_DIALECT || "postgres",
    port: process.env.DATABASE_PORT || process.env.DB_PORT || 5433,
  }
);

module.exports = sequelize;
