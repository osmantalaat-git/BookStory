import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import { useCart } from "../context/CartContext";

function Checkout() {
  const navigate = useNavigate();
  const { isAuthenticated, loading: authLoading } = useAuth();
  const { items, total, checkout } = useCart();
  const [form, setForm] = useState({
    fullName: "",
    phone: "",
    address: "",
    city: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      navigate("/login", { state: { from: "/checkout" }, replace: true });
    }
  }, [authLoading, isAuthenticated, navigate]);

  if (authLoading) {
    return <div className="mt-32 text-center text-gray-500">Loading...</div>;
  }

  if (!isAuthenticated) {
    return null;
  }

  if (!items.length && !success) {
    return (
      <div className="mx-auto mt-32 max-w-xl px-4 text-center">
        <h3>Checkout</h3>
        <p className="mt-4 text-gray-600">Your cart is empty.</p>
        <button type="button" className="mt-6 !w-auto !px-6" onClick={() => navigate("/products")}>
          Browse products
        </button>
      </div>
    );
  }

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const data = await checkout(form);
      setSuccess(`Order placed successfully. Total: ${data.order.total}$`);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto mt-28 max-w-3xl px-4 py-8">
      <h3 className="mb-6">Checkout</h3>

      {success ? (
        <div className="rounded-lg border border-green-200 bg-green-50 p-6">
          <p className="text-green-700">{success}</p>
          <p className="mt-2 text-sm text-gray-600">Payment method: Cash on delivery</p>
          <button type="button" className="mt-6 !w-auto !px-6" onClick={() => navigate("/products")}>
            Continue shopping
          </button>
        </div>
      ) : (
        <div className="grid gap-8 md:grid-cols-2">
          <div className="rounded-lg border p-4">
            <h4 className="mb-3 font-semibold">Order summary</h4>
            <ul className="space-y-2 text-sm">
              {items.map((item) => (
                <li key={item.book._id} className="flex justify-between gap-3">
                  <span>
                    {item.book.title} × {item.quantity}
                  </span>
                  <span>{item.lineTotal}$</span>
                </li>
              ))}
            </ul>
            <p className="mt-4 font-bold">Total: {total}$</p>
          </div>

          <form onSubmit={onSubmit} className="space-y-3 rounded-lg border p-4">
            <h4 className="mb-2 font-semibold">Shipping details</h4>
            {["fullName", "phone", "address", "city"].map((field) => (
              <input
                key={field}
                className="w-full rounded border px-3 py-2"
                placeholder={field === "fullName" ? "Full name" : field[0].toUpperCase() + field.slice(1)}
                value={form[field]}
                onChange={(e) => setForm((s) => ({ ...s, [field]: e.target.value }))}
                required
              />
            ))}
            {error && <p className="text-sm text-red-500">{error}</p>}
            <button type="submit" disabled={loading} className="!w-full">
              {loading ? "Placing order..." : "Place order"}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

export default Checkout;
