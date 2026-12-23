if (process.env.NODE_ENV !== "test") require("dotenv").config();
const config = require("config");
const logger = require("./logger/logger");
const express = require("express");
const app = express();

require("./startup/db")();
require("./startup/routes")(app);

const port = config.get("port") || 3000;

const server = app.listen(port, () => {
  logger.info(`Listening on port ${port}`);
});

module.exports = server;
