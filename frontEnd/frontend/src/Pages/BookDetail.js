import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api, imageUrl } from "../api/config";
import { useAuth } from "../auth/AuthContext";
import { useCart } from "../context/CartContext";

function BookDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { addToCart } = useCart();
  const [book, setBook] = useState(null);
  const [qty, setQty] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    setLoading(true);
    api(`/books/${id}`)
      .then((data) => setBook(data.book))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  const finalPrice =
    book?.isOnSale && book?.discountPercent > 0
      ? Number((book.price * (1 - book.discountPercent / 100)).toFixed(2))
      : book?.price;

  const handleAdd = async () => {
    setMessage("");
    if (!isAuthenticated) {
      navigate("/login", { state: { from: `/books/${id}` } });
      return;
    }

    setAdding(true);
    try {
      await addToCart(book._id, qty);
      setMessage("Added to cart");
    } catch (err) {
      setMessage(err.message);
    } finally {
      setAdding(false);
    }
  };

  if (loading) {
    return <div className="mt-32 px-4 text-center text-gray-500">Loading...</div>;
  }

  if (error || !book) {
    return <div className="mt-32 px-4 text-center text-red-500">{error || "Book not found"}</div>;
  }

  return (
    <div className="mx-auto mt-28 max-w-5xl px-4 py-8">
      <Link to="/products" className="text-sm text-[#F86D72] hover:underline">
        ← Back to products
      </Link>

      <div className="mt-6 grid gap-8 md:grid-cols-2">
        <img
          src={imageUrl(book.coverImage)}
          alt={book.title}
          className="h-[420px] w-full rounded-lg object-cover"
        />

        <div className="space-y-4">
          <h1 className="text-3xl font-bold">{book.title}</h1>
          <p className="text-gray-500">By {book.author}</p>
          {book.category?.name && (
            <p className="text-sm text-slate-500">Category: {book.category.name}</p>
          )}
          <p className="text-gray-700 leading-relaxed">{book.description}</p>

          <div className="flex items-center gap-3">
            <strong className="text-2xl text-[#F86D72]">{finalPrice}$</strong>
            {book.isOnSale && book.discountPercent > 0 && (
              <span className="text-sm text-gray-400 line-through">{book.price}$</span>
            )}
          </div>

          <p className="text-sm text-slate-600">
            Stock: {book.stock > 0 ? book.stock : "Out of stock"}
          </p>

          <div className="flex items-center gap-3">
            <input
              type="number"
              min={1}
              max={book.stock || 1}
              value={qty}
              onChange={(e) => setQty(Math.max(1, Number(e.target.value) || 1))}
              className="w-20 rounded border px-2 py-2"
            />
            <button
              type="button"
              disabled={adding || book.stock < 1}
              onClick={handleAdd}
              className="!w-auto !px-6"
            >
              {adding ? "Adding..." : "Add to cart"}
            </button>
          </div>

          {message && <p className="text-sm text-slate-700">{message}</p>}
        </div>
      </div>
    </div>
  );
}

export default BookDetail;
