import { Route, Routes, useLocation } from "react-router-dom";
import "./App.css";
import Header from "./components/Header";
import ProtectedRoute from "./components/ProtectedRoute";
import AdminLayout from "./components/admin/AdminLayout";
import AddBook from "./components/admin/AddBook";
import AllBook from "./components/admin/AllBook";
import UpdateBook from "./components/admin/UpdateBook";
import Home from "./Pages/Home";
import Login from "./Pages/login";
import Signup from "./Pages/signup";
import Products from "./Pages/Products";
import BookDetail from "./Pages/BookDetail";
import Cart from "./Pages/Cart";
import Checkout from "./Pages/Checkout";
import About from "./Pages/About";
import Contact from "./Pages/Contact";

function App() {
  const location = useLocation();
  const hideHeader = /^\/admin(\/|$)/.test(location.pathname);

  return (
    <div>
      {!hideHeader && <Header />}

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/products" element={<Products />} />
        <Route path="/books/:id" element={<BookDetail />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/Login" element={<Login />} />
        <Route path="/Singup" element={<Signup />} />

        <Route
          path="/admin"
          element={
            <ProtectedRoute adminOnly>
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<AllBook />} />
          <Route path="add-book" element={<AddBook />} />
          <Route path="update-book/:id" element={<UpdateBook />} />
        </Route>
      </Routes>
    </div>
  );
}

export default App;
