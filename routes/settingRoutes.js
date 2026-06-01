require('dotenv').config();
const express = require("express");
const router = express.Router();
const Settings = require("../models/Settings");
const { protectAdmin } = require("../middlewares/authMiddleware");
const config = require("../config");

const CONFIG_KEY = config.configKey;

// =======================
// GET SETTINGS
// =======================
router.get("/", async (req, res) => {
  try {
    let settings = await Settings.findOne({
      configKey: CONFIG_KEY,
    });

    if (!settings) {
      settings = await Settings.create({
        configKey: CONFIG_KEY,

        // Bật/tắt tra cứu
        isSearchEnabled: false,

        // Điểm chuẩn
        cutoffScoreGrade6: null,
        cutoffScoreGrade10: null,
      });
    }

    res.json(settings);
  } catch (err) {
    console.error(err);
    res.status(500).json({
      message: "Lỗi Server",
    });
  }
});


// =======================
// UPDATE SETTINGS
// =======================
router.post("/", protectAdmin, async (req, res) => {
  try {
    const {
      isSearchEnabled,
      cutoffScoreGrade6,
      cutoffScoreGrade10,
    } = req.body;

    let settings = await Settings.findOne({ configKey: CONFIG_KEY });

    if (!settings) {
      settings = new Settings({ configKey: CONFIG_KEY });
    }

    // ===== Toggle Search =====
    if (typeof isSearchEnabled !== "undefined") {
      settings.isSearchEnabled = isSearchEnabled;

      if (isSearchEnabled === false) {
        settings.isResultVisible = false;
      }
    }

    // ===== Update Cutoff (🔥 FIX CHÍNH) =====
    if (typeof cutoffScoreGrade6 !== "undefined") {
      settings.cutoffScoreGrade6 = cutoffScoreGrade6;
    }

    if (typeof cutoffScoreGrade10 !== "undefined") {
      settings.cutoffScoreGrade10 = cutoffScoreGrade10;
    }

    await settings.save();
    res.json(settings);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Lỗi cập nhật cấu hình" });
  }
});

module.exports = router;