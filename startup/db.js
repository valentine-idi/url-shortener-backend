const config = require("config");
const mongoose = require("mongoose");
const logger = require("../logger/logger");

function dbConnect() {
  const db = config.get("db");
  mongoose
    .connect(db)
    .then(() => logger.info(`Connected to database: ${db}`))
    .catch((err) =>
      logger.error("Error Connecting to MongoDB", {
        message: err.message,
        stack: err.stack,
      }),
    );
}

module.exports = dbConnect;
