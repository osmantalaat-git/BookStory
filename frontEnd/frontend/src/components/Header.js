import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import { useCart } from "../context/CartContext";

function Header() {
  const navigate = useNavigate();
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { itemCount } = useCart();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [query, setQuery] = useState("");

  const navLinks = [
    { name: "Home", path: "/" },
    { name: "Products", path: "/products" },
    { name: "About", path: "/about" },
    { name: "Contact", path: "/contact" },
  ];

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 10);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const onSearch = (e) => {
    e.preventDefault();
    const q = query.trim();
    navigate(q ? `/products?q=${encodeURIComponent(q)}` : "/products");
    setIsMenuOpen(false);
  };

  const handleLogout = async () => {
    await logout();
    setIsMenuOpen(false);
    navigate("/");
  };

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 flex min-h-0 items-center justify-between gap-2 px-4 transition-all duration-500 md:px-16 lg:px-24 xl:px-32 ${
        isScrolled
          ? "bg-white/90 py-3 text-gray-700 shadow-md backdrop-blur-lg md:py-4"
          : "bg-white/80 py-3 text-gray-700 md:py-6"
      }`}
    >
      <Link to="/" className="flex min-w-0 shrink items-center gap-2">
        <img
          className="h-12 w-auto max-h-14 max-w-[min(55vw,200px)] object-contain sm:h-16 sm:max-h-16 md:h-24 md:max-h-none md:max-w-none"
          src={`${process.env.PUBLIC_URL}/logo-img.jpg`}
          alt="BookStory"
        />
      </Link>

      <div className="hidden items-center gap-4 lg:gap-8 md:flex">
        {navLinks.map((link) => (
          <Link key={link.path} to={link.path} className="group flex flex-col gap-0.5 text-gray-700">
            {link.name}
            <div className="h-0.5 w-0 bg-gray-700 transition-all duration-300 group-hover:w-full" />
          </Link>
        ))}
      </div>

      <div className="hidden items-center gap-3 md:flex">
        <form onSubmit={onSearch} className="flex items-center gap-2">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search books..."
            className="w-40 rounded-full border border-gray-200 px-3 py-1.5 text-sm outline-none focus:border-[#F86D72] lg:w-56"
          />
          <button type="submit" className="!w-auto !rounded-full !px-3 !py-1.5 text-sm">
            Search
          </button>
        </form>

        <button
          type="button"
          onClick={() => navigate("/cart")}
          className="relative !w-auto !rounded-full !bg-transparent !px-2 !py-1 !text-gray-700"
          aria-label="Cart"
        >
          <svg className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <circle cx="9" cy="21" r="1" />
            <circle cx="20" cy="21" r="1" />
            <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
          </svg>
          {itemCount > 0 && (
            <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#F86D72] px-1 text-xs text-white">
              {itemCount}
            </span>
          )}
        </button>

        {isAuthenticated ? (
          <>
            <span className="max-w-[120px] truncate text-sm text-gray-600">Hi, {user?.name}</span>
            {isAdmin && (
              <button type="button" onClick={() => navigate("/admin")} className="!w-auto !px-3">
                Admin
              </button>
            )}
            <button type="button" onClick={handleLogout} className="!w-auto !px-3 !bg-slate-700">
              Logout
            </button>
          </>
        ) : (
          <>
            <button type="button" onClick={() => navigate("/login")} className="!w-auto !px-4">
              Login
            </button>
            <button type="button" onClick={() => navigate("/signup")} className="!w-auto !px-4">
              Sign up
            </button>
          </>
        )}
      </div>

      <div className="flex flex-shrink-0 items-center gap-3 md:hidden">
        <button
          type="button"
          onClick={() => navigate("/cart")}
          className="relative header-icon-only"
          aria-label="Cart"
        >
          <svg className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <circle cx="9" cy="21" r="1" />
            <circle cx="20" cy="21" r="1" />
            <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
          </svg>
          {itemCount > 0 && (
            <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#F86D72] px-1 text-[10px] text-white">
              {itemCount}
            </span>
          )}
        </button>
        <svg
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          className="h-6 w-6 shrink-0 cursor-pointer"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          viewBox="0 0 24 24"
        >
          <line x1="4" y1="6" x2="20" y2="6" />
          <line x1="4" y1="12" x2="20" y2="12" />
          <line x1="4" y1="18" x2="20" y2="18" />
        </svg>
      </div>

      <div
        className={`fixed left-0 top-0 flex h-screen w-full flex-col items-center justify-center gap-6 bg-white text-base font-medium text-gray-800 transition-all duration-500 md:hidden ${
          isMenuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <button type="button" className="header-icon-only absolute right-4 top-4" onClick={() => setIsMenuOpen(false)}>
          <svg className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>

        {navLinks.map((link) => (
          <Link key={link.path} to={link.path} onClick={() => setIsMenuOpen(false)}>
            {link.name}
          </Link>
        ))}

        <form onSubmit={onSearch} className="flex w-full max-w-xs gap-2 px-8">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search books..."
            className="w-full rounded border px-3 py-2"
          />
          <button type="submit" className="!w-auto">Go</button>
        </form>

        <div className="flex w-full max-w-xs flex-col gap-3 px-8">
          {isAuthenticated ? (
            <>
              {isAdmin && (
                <button
                  type="button"
                  className="w-full"
                  onClick={() => {
                    setIsMenuOpen(false);
                    navigate("/admin");
                  }}
                >
                  Admin
                </button>
              )}
              <button type="button" className="w-full !bg-slate-700" onClick={handleLogout}>
                Logout
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                className="w-full"
                onClick={() => {
                  setIsMenuOpen(false);
                  navigate("/login");
                }}
              >
                Login
              </button>
              <button
                type="button"
                className="w-full"
                onClick={() => {
                  setIsMenuOpen(false);
                  navigate("/signup");
                }}
              >
                Sign up
              </button>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}

export default Header;
