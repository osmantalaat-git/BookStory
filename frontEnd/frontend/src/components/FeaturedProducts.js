import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, imageUrl } from "../api/config";

function FeaturedProducts() {
  const [bookList, setBookList] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api("/books/getBooks?featured=true")
      .then((data) => setBookList(data.books || []))
      .catch((err) => console.error("error fetching books:", err))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="my-10">
      <div className="mb-6 flex items-end justify-between gap-4">
        <h3 className="my-0">Featured products</h3>
        <Link to="/products" className="text-sm text-[#F86D72] hover:underline">
          View all
        </Link>
      </div>

      {loading ? (
        <p className="text-gray-500">Loading featured books...</p>
      ) : bookList.length === 0 ? (
        <p className="text-gray-500">No featured books yet.</p>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {bookList.map((book) => (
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
              <span className="text-gray-400">{book.author}</span>
              <strong className="text-[#F86D72]">{book.price}$</strong>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export default FeaturedProducts;
