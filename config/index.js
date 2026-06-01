require("dotenv").config();

module.exports = {
  port: process.env.PORT || 5000,
  mongoUri: process.env.MONGO_URI,
  nodeEnv: process.env.NODE_ENV || "development",
  configKey: process.env.CONFIG_KEY,
  adminUsername: process.env.ADMIN_USERNAME,
  adminPassword: process.env.ADMIN_PASSWORD,
  secretKey: process.env.JWT_SECRET,
  jwtExpires: process.env.JWT_EXPIRES,
};
