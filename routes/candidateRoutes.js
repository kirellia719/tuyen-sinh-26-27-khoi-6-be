const express = require('express');
const router = express.Router();
const Candidate = require('../models/Candidate');
const Settings = require('../models/Settings');
const { protectAdmin } = require('../middlewares/authMiddleware');
const CONFIG_KEY = "admission_config";
const normalizeCandidate = (item) => ({
  ...item,

  mathReview:
    item.mathReview === "" ||
      item.mathReview === undefined ||
      Number.isNaN(item.mathReview)
      ? null
      : Number(item.mathReview),

  literatureReview:
    item.literatureReview === "" ||
      item.literatureReview === undefined ||
      Number.isNaN(item.literatureReview)
      ? null
      : Number(item.literatureReview),

  englishReview:
    item.englishReview === "" ||
      item.englishReview === undefined ||
      Number.isNaN(item.englishReview)
      ? null
      : Number(item.englishReview),
});



// 1. Lấy toàn bộ danh sách
router.get("/", protectAdmin, async (req, res) => {
  try {
    const [candidates, settings] = await Promise.all([
      Candidate.find().sort({ createdAt: -1 }),
      Settings.findOne({ configKey: "admission_config" }),
    ]);

    const result = candidates.map((c) => {
      // Ưu tiên điểm phúc khảo nếu có
      const math =
        c.mathReview ?? c.math;

      const literature =
        c.literatureReview ?? c.literature;

      const english =
        c.englishReview ?? c.english;

      const totalScore =
        math * 2 +
        literature +
        english +
        (c.bonusPoint || 0);

      const cutoff =
        c.grade === 6
          ? settings?.cutoffScoreGrade6
          : settings?.cutoffScoreGrade10;

      const baseData = {
        ...c.toObject(),

        // Điểm đang được sử dụng để xét tuyển
        finalMath: math,
        finalLiterature: literature,
        finalEnglish: english,

        totalScore,
      };

      console.log(baseData);

      // Chưa công bố điểm chuẩn
      if (cutoff == null) {
        return baseData;
      }

      return {
        ...baseData,
        cutoff,
        isPass: totalScore >= cutoff,
      };
    });

    res.json(result);
  } catch (err) {
    console.error(err);

    res.status(500).json({
      message: err.message,
    });
  }
});

// 2. Thêm mới thí sinh (Hỗ trợ Bulk Insert từ Excel)
router.post("/", protectAdmin, async (req, res) => {
  const data = req.body;

  try {
    if (Array.isArray(data)) {
      const ops = data.map((item) => ({
        updateOne: {
          filter: {
            sbd: item.sbd,
          },
          update: {
            $set: item,
          },
          upsert: true,
        },
      }));

      const result = await Candidate.bulkWrite(ops);

      return res.status(200).json({
        message: `Xử lý thành công ${data.length} thí sinh.`,
        details: {
          inserted: result.upsertedCount,
          updated: result.modifiedCount,
        },
      });
    }

    const result = await Candidate.findOneAndUpdate(
      {
        sbd: data.sbd,
      },
      {
        $set: data,
      },
      {
        upsert: true,
        new: true,
      }
    );

    return res.status(200).json(result);
  } catch (err) {
    console.error("Lỗi Upsert:", err);

    return res.status(500).json({
      message: "Lỗi hệ thống khi xử lý dữ liệu.",
    });
  }
});

router.put('/:id', protectAdmin, async (req, res) => {
  try {
    const candidate = await Candidate.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );

    res.json(candidate);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.delete('/:id', protectAdmin, async (req, res) => {
  try {
    await Candidate.findByIdAndDelete(req.params.id);
    res.json({ message: "Xóa thành công" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Tìm kiếm 1 thí sinh cụ thể bằng SBD hoặc CCCD
router.get("/search/:query", async (req, res) => {
  try {
    const { query } = req.params;

    if (!query) {
      return res.status(400).json({
        message: "Thiếu dữ liệu tìm kiếm",
      });
    }

    const settings = await Settings.findOne({
      configKey: CONFIG_KEY,
    });

    if (!settings?.isSearchEnabled) {
      return res.status(403).json({
        message: "Hệ thống chưa mở tra cứu",
      });
    }

    const candidate = await Candidate.findOne({
      $or: [
        { sbd: query.trim() },
        { cccd: query.trim() },
      ],
    });

    if (!candidate) {
      return res.status(404).json({
        message: "Không tìm thấy thí sinh",
      });
    }

    // Điểm dùng để xét tuyển (ưu tiên phúc khảo)
    const finalMath =
      candidate.mathReview ?? candidate.math;

    const finalLiterature =
      candidate.literatureReview ?? candidate.literature;

    const finalEnglish =
      candidate.englishReview ?? candidate.english;

    const totalScore =
      finalMath * 2 +
      finalLiterature +
      finalEnglish +
      (candidate.bonusPoint || 0);

    const cutoff =
      candidate.grade === 6
        ? settings?.cutoffScoreGrade6
        : settings?.cutoffScoreGrade10;

    const response = {
      ...candidate.toObject(),

      // Tổng điểm xét tuyển
      totalScore,
    };

    // Nếu đã có điểm chuẩn thì trả luôn kết quả
    if (cutoff != null) {
      response.cutoff = cutoff;
      response.isPass = totalScore >= cutoff;
    }

    res.json(response);
  } catch (err) {
    console.error(err);

    res.status(500).json({
      message: "Lỗi máy chủ khi truy vấn.",
    });
  }
});
module.exports = router;