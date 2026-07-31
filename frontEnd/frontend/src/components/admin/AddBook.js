import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../../api/config";

const initialForm = {
  title: "",
  author: "",
  description: "",
  price: "",
  stock: "",
  category: "",
  discountPercent: "0",
  isFeatured: false,
  isOnSale: false,
};

function AddBook() {
  const navigate = useNavigate();
  const [form, setForm] = useState(initialForm);
  const [coverImage, setCoverImage] = useState(null);
  const [categories, setCategories] = useState([]);
  const [newCategory, setNewCategory] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadCategories = async () => {
    const data = await api("/category");
    setCategories(data.categories || []);
  };

  useEffect(() => {
    loadCategories().catch((err) => setError(err.message));
  }, []);

  const onChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({ ...prev, [name]: type === "checkbox" ? checked : value }));
  };

  const createCategory = async () => {
    if (!newCategory.trim()) return;
    setError("");
    try {
      const data = await api("/category/createCategory", {
        method: "POST",
        body: JSON.stringify({ name: newCategory.trim() }),
      });
      setNewCategory("");
      await loadCategories();
      setForm((prev) => ({ ...prev, category: data.category._id }));
    } catch (err) {
      setError(err.message);
    }
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const body = new FormData();
      Object.entries(form).forEach(([key, value]) => body.append(key, value));
      if (coverImage) body.append("coverImage", coverImage);

      await api("/admin/createBook", {
        method: "POST",
        body,
      });

      setSuccess("Book created successfully");
      setForm(initialForm);
      setCoverImage(null);
      setTimeout(() => navigate("/admin"), 800);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mt-6">
      <h3 className="mb-6">Add Book</h3>

      <form onSubmit={onSubmit} className="mx-auto max-w-2xl space-y-4 rounded-lg border bg-white p-6">
        <input className="w-full rounded border px-3 py-2" name="title" placeholder="Title" value={form.title} onChange={onChange} required />
        <input className="w-full rounded border px-3 py-2" name="author" placeholder="Author" value={form.author} onChange={onChange} required />
        <textarea className="min-h-28 w-full rounded border px-3 py-2" name="description" placeholder="Description" value={form.description} onChange={onChange} required />
        <div className="grid gap-3 md:grid-cols-2">
          <input className="w-full rounded border px-3 py-2" name="price" type="number" min="0" step="0.01" placeholder="Price" value={form.price} onChange={onChange} required />
          <input className="w-full rounded border px-3 py-2" name="stock" type="number" min="0" placeholder="Stock" value={form.stock} onChange={onChange} required />
        </div>

        <div className="grid gap-3 md:grid-cols-[1fr_auto]">
          <select className="w-full rounded border px-3 py-2" name="category" value={form.category} onChange={onChange}>
            <option value="">Select category</option>
            {categories.map((cat) => (
              <option key={cat._id} value={cat._id}>
                {cat.name}
              </option>
            ))}
          </select>
          <div className="flex gap-2">
            <input
              className="w-full rounded border px-3 py-2"
              placeholder="New category"
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
            />
            <button type="button" className="!w-auto !px-3" onClick={createCategory}>
              Add
            </button>
          </div>
        </div>

        <input className="w-full rounded border px-3 py-2" name="discountPercent" type="number" min="0" max="100" placeholder="Discount %" value={form.discountPercent} onChange={onChange} />
        <input type="file" accept="image/*" onChange={(e) => setCoverImage(e.target.files?.[0] || null)} />

        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="isFeatured" checked={form.isFeatured} onChange={onChange} />
          Featured
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="isOnSale" checked={form.isOnSale} onChange={onChange} />
          On sale
        </label>

        {error && <p className="text-sm text-red-500">{error}</p>}
        {success && <p className="text-sm text-green-600">{success}</p>}

        <button type="submit" disabled={loading} className="!w-full">
          {loading ? "Saving..." : "Create book"}
        </button>
      </form>
    </div>
  );
}

export default AddBook;
