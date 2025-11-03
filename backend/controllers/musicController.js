import { v2 as cloudinary } from "cloudinary";
import multer from "multer";
import Music from "../models/Music.js";
import dotenv from "dotenv";

// ✅ Load .env sớm để Cloudinary có thể đọc biến môi trường
dotenv.config();

// ✅ Cấu hình Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUD_NAME,
  api_key: process.env.CLOUD_KEY,
  api_secret: process.env.CLOUD_SECRET,
});

// Dùng multer để xử lý file upload
const storage = multer.diskStorage({});
const upload = multer({ storage });

// ✅ Hàm upload nhạc
export const uploadMusic = (io) => [
  upload.single("music"),
  async (req, res) => {
    try {
      console.log("===== DEBUG UPLOAD =====");
      console.log("req.body:", req.body);
      console.log("req.file:", req.file);
      console.log("========================");

      if (!req.file) {
        return res.status(400).json({ error: "File not received by server" });
      }

      const result = await cloudinary.uploader.upload(req.file.path, {
        resource_type: "video",
        folder: "music_uploads",
      });

      const newMusic = await Music.create({
        title: req.body.title,
        artist: req.body.artist,
        cloudinaryUrl: result.secure_url,
      });

      io.emit("newMusic", newMusic);
      res.json(newMusic);
    } catch (err) {
      console.error("❌ Upload lỗi:", err.message);
      res.status(500).json({ error: err.message });
    }
  },
];

// ✅ Lấy danh sách tất cả bài nhạc
export const getAllMusic = async (req, res) => {
  const musics = await Music.find().sort({ createdAt: -1 });
  res.json(musics);
};
