const mongoose = require("mongoose");

const settingSchema = new mongoose.Schema(
  {
    configKey: {
      type: String,
      required: true,
      unique: true,
      default: "admission_config",
    },

    // 🔍 Bật/tắt chức năng tra cứu
    isSearchEnabled: {
      type: Boolean,
      default: false,
    },

    // 🎯 Điểm chuẩn tuyển sinh lớp 6
    cutoffScoreGrade6: {
      type: Number,
      min: 0,
      max: 100,
      default: null,
    },

    // 🎯 Điểm chuẩn tuyển sinh lớp 10
    cutoffScoreGrade10: {
      type: Number,
      min: 0,
      max: 100,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Settings", settingSchema);