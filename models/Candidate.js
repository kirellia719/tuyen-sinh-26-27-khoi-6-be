const mongoose = require("mongoose");

const CandidateSchema = new mongoose.Schema(
  {
    sbd: { type: String, required: true, unique: true, trim: true },
    name: { type: String, required: true, uppercase: true },
    grade: { type: Number, enum: [6, 10], required: true },
    dob: { type: String, required: true },
    cccd: { type: String, required: true, trim: true },

    // Điểm gốc
    math: { type: Number, default: 0 },
    literature: { type: Number, default: 0 },
    english: { type: Number, default: 0 },

    bonusPoint: { type: Number, default: 0 },

    // Điểm sau phúc khảo
    mathReview: { type: Number, default: null },
    literatureReview: { type: Number, default: null },
    englishReview: { type: Number, default: null },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Candidate", CandidateSchema);