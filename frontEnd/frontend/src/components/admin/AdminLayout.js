import React, { useState } from "react";
import { NavLink, Outlet } from "react-router-dom";
import { BookOpen, Home, Menu, PlusCircle, X } from "lucide-react";

function AdminLayout() {
  const [open, setOpen] = useState(false);

  const linkClass = ({ isActive }) =>
    `flex items-center gap-3 rounded-md px-3 py-2 transition ${
      isActive ? "bg-slate-800 text-white" : "text-slate-200 hover:bg-slate-800"
    }`;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="sticky top-0 z-30 flex h-14 items-center gap-3 bg-white px-4 shadow-sm">
        <button
          type="button"
          className="inline-flex items-center justify-center rounded-md border border-slate-200 !bg-transparent !p-2 !text-black md:hidden"
          aria-label="Open sidebar"
          onClick={() => setOpen(true)}
        >
          <Menu className="h-5 w-5" />
        </button>
        <h4 className="font-bold">Admin Dashboard</h4>
      </header>

      <div className="relative mx-auto flex">
        <aside
          className={`fixed inset-y-0 left-0 z-40 flex h-screen w-64 flex-col bg-slate-900 text-slate-100 transition-transform md:sticky md:top-0 md:translate-x-0 ${
            open ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <button
            type="button"
            className="absolute right-2 top-2 rounded-md !bg-transparent !p-2 !text-white md:hidden"
            onClick={() => setOpen(false)}
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>

          <nav className="mt-14 flex-1 space-y-2 p-3">
            <NavLink to="/admin" end className={linkClass} onClick={() => setOpen(false)}>
              <BookOpen className="h-4 w-4" />
              <span>See All Books</span>
            </NavLink>

            <NavLink to="/admin/add-book" className={linkClass} onClick={() => setOpen(false)}>
              <PlusCircle className="h-4 w-4" />
              <span>Add Books</span>
            </NavLink>

            <NavLink to="/" className={linkClass} onClick={() => setOpen(false)}>
              <Home className="h-4 w-4" />
              <span>Return To Home Page</span>
            </NavLink>
          </nav>
        </aside>

        <main className="w-full p-4 md:ml-0 md:p-6">
          <div className="mx-auto max-w-6xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}

export default AdminLayout;
