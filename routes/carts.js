const express = require("express");
const router = express.Router();
const Cart = require("../models/cartSchema");
const Book = require("../models/bookSchema");
const Order = require("../models/orderSchema");
const { cookieAuth } = require("../auth/middleware");

const getFinalPrice = (book) => {
  if (book.isOnSale && book.discountPercent > 0) {
    return Number((book.price * (1 - book.discountPercent / 100)).toFixed(2));
  }
  return book.price;
};

const getOrCreateCart = async (userId) => {
  let cart = await Cart.findOne({ user: userId }).populate({
    path: "items.book",
    populate: { path: "category", select: "name" },
  });

  if (!cart) {
    cart = await Cart.create({ user: userId, items: [] });
    cart = await Cart.findById(cart._id).populate({
      path: "items.book",
      populate: { path: "category", select: "name" },
    });
  }

  return cart;
};

const serializeCart = (cart) => {
  const items = (cart.items || [])
    .filter((item) => item.book)
    .map((item) => {
      const unitPrice = getFinalPrice(item.book);
      return {
        book: item.book,
        quantity: item.quantity,
        unitPrice,
        lineTotal: Number((unitPrice * item.quantity).toFixed(2)),
      };
    });

  const total = Number(items.reduce((sum, item) => sum + item.lineTotal, 0).toFixed(2));
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  return { cartId: cart._id, items, total, itemCount };
};

router.get("/orders/mine", cookieAuth, async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user.id }).sort({ createdAt: -1 });
    return res.json({ orders });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

router.get("/", cookieAuth, async (req, res) => {
  try {
    const cart = await getOrCreateCart(req.user.id);
    return res.json(serializeCart(cart));
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

router.post("/items", cookieAuth, async (req, res) => {
  try {
    const { bookId, quantity = 1 } = req.body;
    const qty = Math.max(1, Number(quantity) || 1);

    const book = await Book.findById(bookId);
    if (!book) {
      return res.status(404).json({ message: "Book not found" });
    }
    if (book.stock < qty) {
      return res.status(400).json({ message: "Not enough stock" });
    }

    const cart = await getOrCreateCart(req.user.id);
    const existing = cart.items.find((item) => String(item.book?._id || item.book) === String(bookId));

    if (existing) {
      const nextQty = existing.quantity + qty;
      if (book.stock < nextQty) {
        return res.status(400).json({ message: "Not enough stock" });
      }
      existing.quantity = nextQty;
    } else {
      cart.items.push({ book: bookId, quantity: qty });
    }

    await cart.save();
    const refreshed = await getOrCreateCart(req.user.id);
    return res.status(201).json(serializeCart(refreshed));
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

router.put("/items/:bookId", cookieAuth, async (req, res) => {
  try {
    const qty = Number(req.body.quantity);
    if (!Number.isFinite(qty) || qty < 1) {
      return res.status(400).json({ message: "Quantity must be at least 1" });
    }

    const book = await Book.findById(req.params.bookId);
    if (!book) {
      return res.status(404).json({ message: "Book not found" });
    }
    if (book.stock < qty) {
      return res.status(400).json({ message: "Not enough stock" });
    }

    const cart = await getOrCreateCart(req.user.id);
    const item = cart.items.find(
      (entry) => String(entry.book?._id || entry.book) === String(req.params.bookId)
    );

    if (!item) {
      return res.status(404).json({ message: "Item not in cart" });
    }

    item.quantity = qty;
    await cart.save();

    const refreshed = await getOrCreateCart(req.user.id);
    return res.json(serializeCart(refreshed));
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

router.delete("/items/:bookId", cookieAuth, async (req, res) => {
  try {
    const cart = await getOrCreateCart(req.user.id);
    cart.items = cart.items.filter(
      (item) => String(item.book?._id || item.book) !== String(req.params.bookId)
    );
    await cart.save();

    const refreshed = await getOrCreateCart(req.user.id);
    return res.json(serializeCart(refreshed));
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

router.delete("/", cookieAuth, async (req, res) => {
  try {
    const cart = await getOrCreateCart(req.user.id);
    cart.items = [];
    await cart.save();
    return res.json(serializeCart(cart));
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

router.post("/checkout", cookieAuth, async (req, res) => {
  try {
    const { fullName, phone, address, city } = req.body || {};
    if (!fullName || !phone || !address || !city) {
      return res.status(400).json({ message: "Shipping details are required" });
    }

    const cart = await getOrCreateCart(req.user.id);
    const validItems = cart.items.filter((item) => item.book);

    if (!validItems.length) {
      return res.status(400).json({ message: "Cart is empty" });
    }

    for (const item of validItems) {
      if (item.book.stock < item.quantity) {
        return res.status(400).json({
          message: `Not enough stock for "${item.book.title}"`,
        });
      }
    }

    const orderItems = validItems.map((item) => {
      const price = getFinalPrice(item.book);
      return {
        book: item.book._id,
        title: item.book.title,
        author: item.book.author,
        price,
        quantity: item.quantity,
      };
    });

    const total = Number(
      orderItems.reduce((sum, item) => sum + item.price * item.quantity, 0).toFixed(2)
    );

    const order = await Order.create({
      user: req.user.id,
      items: orderItems,
      total,
      shippingAddress: { fullName, phone, address, city },
      paymentMethod: "cash_on_delivery",
      status: "pending",
    });

    for (const item of validItems) {
      item.book.stock -= item.quantity;
      await item.book.save();
    }

    cart.items = [];
    await cart.save();

    return res.status(201).json({
      message: "Order placed successfully",
      order,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

module.exports = router;
