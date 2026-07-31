const express = require("express");
const router = express.Router();
const path = require("path");
const fs = require("fs");
const multer = require("multer");
const Book = require("../models/bookSchema");
const Order = require("../models/orderSchema");
const { auth } = require("../auth/middleware");

const imagesDir = path.join(__dirname, "..", "images");
if (!fs.existsSync(imagesDir)) {
  fs.mkdirSync(imagesDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, imagesDir),
  filename: (_req, file, cb) => {
    const safe = file.originalname.replace(/\s+/g, "-");
    cb(null, `${Date.now()}-${safe}`);
  },
});

const upload = multer({ storage });
const adminOnly = auth("admin");
const parseBool = (value) => value === true || value === "true" || value === "1" || value === "on";

router.post("/createBook", adminOnly, upload.single("coverImage"), async (req, res) => {
  try {
    const {
      title,
      author,
      description,
      price,
      stock,
      isFeatured,
      isOnSale,
      discountPercent,
      category,
    } = req.body;

    if (!title || !author || !description || price === undefined || stock === undefined) {
      return res.status(400).json({ message: "All required fields must be provided" });
    }

    const book = await Book.create({
      title,
      author,
      description,
      price: Number(price),
      stock: Number(stock),
      isFeatured: parseBool(isFeatured),
      isOnSale: parseBool(isOnSale),
      discountPercent: Number(discountPercent) || 0,
      category: category || undefined,
      coverImage: req.file ? req.file.filename : "",
    });

    return res.status(201).json({ message: "Book created successfully", book });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

router.get("/getBooks", adminOnly, async (req, res) => {
  try {
    const books = await Book.find().populate("category", "name").sort({ createdAt: -1 });
    return res.json(books);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

router.get("/orders", adminOnly, async (_req, res) => {
  try {
    const orders = await Order.find()
      .populate("user", "name email")
      .sort({ createdAt: -1 });
    return res.json({ orders });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

router.get("/:id", adminOnly, async (req, res) => {
  try {
    const book = await Book.findById(req.params.id).populate("category", "name");
    if (!book) {
      return res.status(404).json({ message: "Book not found" });
    }
    return res.json(book);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

router.put("/updateBook/:id", adminOnly, upload.single("coverImage"), async (req, res) => {
  try {
    const updates = { ...req.body };

    if (updates.price !== undefined) updates.price = Number(updates.price);
    if (updates.stock !== undefined) updates.stock = Number(updates.stock);
    if (updates.discountPercent !== undefined) {
      updates.discountPercent = Number(updates.discountPercent) || 0;
    }
    if (updates.isFeatured !== undefined) updates.isFeatured = parseBool(updates.isFeatured);
    if (updates.isOnSale !== undefined) updates.isOnSale = parseBool(updates.isOnSale);
    if (req.file) updates.coverImage = req.file.filename;

    const book = await Book.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    }).populate("category", "name");

    if (!book) {
      return res.status(404).json({ message: "Book not found" });
    }

    return res.json({ message: "Book updated successfully", book });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

router.delete("/deleteBook/:id", adminOnly, async (req, res) => {
  try {
    const book = await Book.findByIdAndDelete(req.params.id);
    if (!book) {
      return res.status(404).json({ message: "Book not found" });
    }
    return res.json({ message: "Book deleted successfully" });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

module.exports = router;
