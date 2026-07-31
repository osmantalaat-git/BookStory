import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { api, imageUrl } from "../../api/config";

function UpdateBook() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState(null);
  const [categories, setCategories] = useState([]);
  const [coverImage, setCoverImage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([api(`/admin/${id}`), api("/category")])
      .then(([book, cats]) => {
        setForm({
          title: book.title || "",
          author: book.author || "",
          description: book.description || "",
          price: book.price ?? "",
          stock: book.stock ?? "",
          category: book.category?._id || book.category || "",
          discountPercent: book.discountPercent ?? 0,
          isFeatured: Boolean(book.isFeatured),
          isOnSale: Boolean(book.isOnSale),
          coverImage: book.coverImage || "",
        });
        setCategories(cats.categories || []);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  const onChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({ ...prev, [name]: type === "checkbox" ? checked : value }));
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const body = new FormData();
      ["title", "author", "description", "price", "stock", "category", "discountPercent", "isFeatured", "isOnSale"].forEach(
        (key) => body.append(key, form[key])
      );
      if (coverImage) body.append("coverImage", coverImage);

      await api(`/admin/updateBook/${id}`, { method: "PUT", body });
      navigate("/admin");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const onDelete = async () => {
    if (!window.confirm("Delete this book?")) return;
    try {
      await api(`/admin/deleteBook/${id}`, { method: "DELETE" });
      navigate("/admin");
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) return <div className="mt-10">Loading...</div>;
  if (error && !form) return <div className="mt-10 text-red-500">{error}</div>;
  if (!form) return null;

  return (
    <div className="mt-6">
      <h3 className="mb-6">Update Book</h3>
      <form onSubmit={onSubmit} className="mx-auto max-w-2xl space-y-4 rounded-lg border bg-white p-6">
        {form.coverImage && (
          <img src={imageUrl(form.coverImage)} alt={form.title} className="h-40 w-32 rounded object-cover" />
        )}
        <input className="w-full rounded border px-3 py-2" name="title" value={form.title} onChange={onChange} required />
        <input className="w-full rounded border px-3 py-2" name="author" value={form.author} onChange={onChange} required />
        <textarea className="min-h-28 w-full rounded border px-3 py-2" name="description" value={form.description} onChange={onChange} required />
        <div className="grid gap-3 md:grid-cols-2">
          <input className="w-full rounded border px-3 py-2" name="price" type="number" min="0" step="0.01" value={form.price} onChange={onChange} required />
          <input className="w-full rounded border px-3 py-2" name="stock" type="number" min="0" value={form.stock} onChange={onChange} required />
        </div>
        <select className="w-full rounded border px-3 py-2" name="category" value={form.category} onChange={onChange}>
          <option value="">Select category</option>
          {categories.map((cat) => (
            <option key={cat._id} value={cat._id}>
              {cat.name}
            </option>
          ))}
        </select>
        <input className="w-full rounded border px-3 py-2" name="discountPercent" type="number" min="0" max="100" value={form.discountPercent} onChange={onChange} />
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
        <div className="flex gap-3">
          <button type="submit" disabled={saving} className="!w-auto !px-6">
            {saving ? "Saving..." : "Save changes"}
          </button>
          <button type="button" className="!w-auto !bg-red-600 !px-6" onClick={onDelete}>
            Delete
          </button>
        </div>
      </form>
    </div>
  );
}

export default UpdateBook;
