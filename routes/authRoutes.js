const express = require("express");
const jwt = require("jsonwebtoken");
const config = require("../config");

const router = express.Router();

router.post("/login", async (req, res) => {
  const { username, password } = req.body;

  // 🔥 đơn giản (hardcode từ .env)
  if (
    username !== config.adminUsername ||
    password !== config.adminPassword
  ) {
    return res.status(401).json({ message: "Sai tài khoản hoặc mật khẩu" });
  }

  const token = jwt.sign(
    { username },
    config.secretKey,
    { expiresIn: config.jwtExpires }
  );

  res.json({
    message: "Đăng nhập thành công",
    token,
  });
});

module.exports = router;