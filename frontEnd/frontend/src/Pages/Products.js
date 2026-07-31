import React, { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { api, imageUrl } from "../api/config";

function Products() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [books, setBooks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const q = searchParams.get("q") || "";
  const category = searchParams.get("category") || "";

  useEffect(() => {
    api("/category")
      .then((data) => setCategories(data.categories || []))
      .catch(() => setCategories([]));
  }, []);

  useEffect(() => {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (category) params.set("category", category);

    setLoading(true);
    setError("");
    api(`/books/getBooks?${params.toString()}`)
      .then((data) => setBooks(data.books || []))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [q, category]);

  return (
    <div className="mx-auto mt-28 max-w-6xl px-4 py-8">
      <h3 className="mb-6">All Products</h3>

      <div className="mb-8 flex flex-col gap-3 md:flex-row md:items-center">
        <input
          className="w-full rounded border px-3 py-2 md:max-w-sm"
          placeholder="Search by title or author..."
          value={q}
          onChange={(e) => {
            const next = new URLSearchParams(searchParams);
            if (e.target.value) next.set("q", e.target.value);
            else next.delete("q");
            setSearchParams(next);
          }}
        />
        <select
          className="rounded border px-3 py-2 md:max-w-xs"
          value={category}
          onChange={(e) => {
            const next = new URLSearchParams(searchParams);
            if (e.target.value) next.set("category", e.target.value);
            else next.delete("category");
            setSearchParams(next);
          }}
        >
          <option value="">All categories</option>
          {categories.map((cat) => (
            <option key={cat._id} value={cat._id}>
              {cat.name}
            </option>
          ))}
        </select>
      </div>

      {loading && <p className="text-gray-500">Loading books...</p>}
      {error && <p className="text-red-500">{error}</p>}
      {!loading && !error && books.length === 0 && (
        <p className="text-gray-500">No books found.</p>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3 lg:grid-cols-4">
        {books.map((book) => (
          <Link
            key={book._id}
            to={`/books/${book._id}`}
            className="flex flex-col gap-3 rounded-lg border border-gray-200 p-4 transition hover:shadow-md"
          >
            <img
              src={imageUrl(book.coverImage)}
              alt={book.title}
              className="h-56 w-full rounded object-cover"
            />
            <h6 className="font-semibold">{book.title}</h6>
            <span className="text-sm text-gray-400">{book.author}</span>
            {book.category?.name && (
              <span className="text-xs text-slate-500">{book.category.name}</span>
            )}
            <div className="flex items-center gap-2">
              <strong className="text-[#F86D72]">{book.price}$</strong>
              {book.isOnSale && book.discountPercent > 0 && (
                <span className="text-xs text-green-600">-{book.discountPercent}%</span>
              )}
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

export default Products;
