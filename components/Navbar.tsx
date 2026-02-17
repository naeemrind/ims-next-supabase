"use client";
import { supabase } from "@/lib/supabase";
import { useAuthStore } from "@/store/useAuthStore";
import Link from "next/link";

export default function Navbar() {
  const { isAuthenticated, logout } = useAuthStore();
  const handleLogout = async () => {
    await supabase.auth.signOut();
    logout();
  };
  return (
    <nav className="flex justify-between items-center px-2 md:px-12 py-4 bg-slate-900 text-white">
      <h1 className="font-black">IMS</h1>
      <div className="space-x-8">
        <Link
          href="/"
          className="underline-offset-4 hover:underline hover:text-blue-300"
        >
          Home
        </Link>
        {isAuthenticated ? (
          <button
            onClick={handleLogout}
            className="bg-red-600 rounded px-4 py-2 text-sm hover:bg-red-500"
          >
            Logout
          </button>
        ) : (
          <Link
            href="/login"
            className="underline-offset-4 hover:underline hover:text-blue-300"
          >
            Admin Login
          </Link>
        )}
      </div>
    </nav>
  );
}
