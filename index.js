require("dotenv").config();
const config = require("config");
const logger = require("./logger/logger");
const express = require("express");
const app = express();

require("./startup/db")();
require("./startup/routes")(app);

const port = config.get("port") || 3000;

app.listen(port, () => {
  logger.info(`Listening on port ${port}`);
});
