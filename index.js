const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const morgan = require("morgan");

const config = require("./config");

const candidateRoutes = require("./routes/candidateRoutes");
const settingRoutes = require("./routes/settingRoutes");
const authRoutes = require("./routes/authRoutes");

const app = express();


// 🔥 Middleware
app.use(cors());

app.use(express.json());

// chỉ log khi dev
if (config.nodeEnv === "development") {
  app.use(morgan("dev"));
}


// 🔥 Routes
app.use("/tuyen-sinh-api/candidates", candidateRoutes);
app.use("/tuyen-sinh-api/settings", settingRoutes);
app.use("/tuyen-sinh-api/auth", authRoutes);


// 🔥 Health check (rất nên có)
app.get("/", (req, res) => {
  res.send("API is running...");
});


// 🔥 Global error handler (rất quan trọng)
app.use((err, req, res, next) => {
  console.error(err);

  res.status(err.status || 500).json({
    message: err.message || "Internal Server Error",
  });
});


// 🔥 Connect DB + start server
const startServer = async () => {
  try {
    await mongoose.connect(config.mongoUri);
    console.log("✅ MongoDB connected");

    app.listen(config.port, () => {
      console.log(`🚀 Server running on port ${config.port}`);
    });

  } catch (error) {
    console.error("❌ Failed to start server:", error);
    process.exit(1);
  }
};

startServer();