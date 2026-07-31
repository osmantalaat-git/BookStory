import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api, imageUrl } from "../../api/config";
import { useAuth } from "../../auth/AuthContext";

function AllBook() {
  const [bookList, setBookList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();
  const { isAuthenticated, isAdmin, loading: authLoading } = useAuth();

  useEffect(() => {
    if (authLoading) return;

    if (!isAuthenticated || !isAdmin) {
      navigate("/", { replace: true });
      return;
    }

    const fetchBooks = async () => {
      try {
        const data = await api("/admin/getBooks");
        setBookList(Array.isArray(data) ? data : []);
      } catch (err) {
        setError(err.message);
        if (err.message.toLowerCase().includes("access") || err.message.toLowerCase().includes("token")) {
          navigate("/", { replace: true });
        }
      } finally {
        setLoading(false);
      }
    };

    fetchBooks();
  }, [navigate, isAuthenticated, isAdmin, authLoading]);

  if (authLoading || loading) {
    return <div className="mt-10">Loading...</div>;
  }

  if (error) {
    return <div className="mt-10 text-red-500">Error: {error}</div>;
  }

  return (
    <div className="mt-10">
      <div className="mb-6 flex items-center justify-between gap-4">
        <h3 className="my-0">All Books</h3>
        <Link to="/admin/add-book" className="rounded-full bg-[#F86D72] px-4 py-2 text-sm text-white">
          Add book
        </Link>
      </div>

      {bookList.length === 0 ? (
        <p className="text-gray-500">No books yet. Add your first book.</p>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {bookList.map((book) => (
            <Link
              key={book._id}
              to={`/admin/update-book/${book._id}`}
              className="flex flex-col gap-3 rounded-lg border border-gray-300 bg-white p-4 transition hover:shadow-md"
            >
              <img
                src={imageUrl(book.coverImage)}
                alt={book.title}
                className="h-48 w-full rounded object-cover"
              />
              <h6 className="font-semibold">{book.title}</h6>
              <span className="text-gray-400">{book.author}</span>
              <strong className="text-[#F86D72]">{book.price} $</strong>
              <span className="text-xs text-slate-500">Stock: {book.stock}</span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export default AllBook;
