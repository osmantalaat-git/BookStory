import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { imageUrl } from "../api/config";
import { useAuth } from "../auth/AuthContext";
import { useCart } from "../context/CartContext";

function Cart() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { items, total, loading, updateQuantity, removeFromCart } = useCart();

  if (!isAuthenticated) {
    return (
      <div className="mx-auto mt-32 max-w-xl px-4 text-center">
        <h3>Your cart</h3>
        <p className="mt-4 text-gray-600">Please login to view your cart.</p>
        <button type="button" className="mt-6 !w-auto !px-6" onClick={() => navigate("/login")}>
          Login
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto mt-28 max-w-4xl px-4 py-8">
      <h3 className="mb-6">Your cart</h3>

      {loading ? (
        <p className="text-gray-500">Loading cart...</p>
      ) : items.length === 0 ? (
        <div className="rounded-lg border border-dashed p-8 text-center">
          <p className="text-gray-600">Your cart is empty.</p>
          <Link to="/products" className="mt-4 inline-block text-[#F86D72] hover:underline">
            Browse products
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {items.map((item) => (
            <div
              key={item.book._id}
              className="flex flex-col gap-4 rounded-lg border p-4 sm:flex-row sm:items-center"
            >
              <img
                src={imageUrl(item.book.coverImage)}
                alt={item.book.title}
                className="h-28 w-24 rounded object-cover"
              />
              <div className="flex-1">
                <Link to={`/books/${item.book._id}`} className="font-semibold hover:underline">
                  {item.book.title}
                </Link>
                <p className="text-sm text-gray-500">{item.book.author}</p>
                <p className="mt-1 text-[#F86D72]">{item.unitPrice}$ each</p>
              </div>
              <div className="flex items-center gap-3">
                <input
                  type="number"
                  min={1}
                  value={item.quantity}
                  onChange={(e) => updateQuantity(item.book._id, Number(e.target.value) || 1)}
                  className="w-20 rounded border px-2 py-1"
                />
                <strong>{item.lineTotal}$</strong>
                <button
                  type="button"
                  className="!w-auto !bg-slate-700 !px-3"
                  onClick={() => removeFromCart(item.book._id)}
                >
                  Remove
                </button>
              </div>
            </div>
          ))}

          <div className="flex items-center justify-between border-t pt-4">
            <strong className="text-xl">Total: {total}$</strong>
            <button type="button" className="!w-auto !px-6" onClick={() => navigate("/checkout")}>
              Checkout
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default Cart;
