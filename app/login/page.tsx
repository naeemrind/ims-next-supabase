"use client";
import React, { useEffect, useState } from "react";
import { useAuthStore } from "@/store/useAuthStore";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const { login, isAuthenticated } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    if (isAuthenticated) {
      router.push("/");
    }
  }, [isAuthenticated, router]);

  const handleLogin = async (e: React.SubmitEvent) => {
    e.preventDefault();
    setError("");

    const { data, error } = await supabase.auth.signInWithPassword({
      email: email,
      password: password,
    });
    if (error) {
      setError(error.message);
    } else if (data.user) {
      login();
      router.push("/");
    }
  };

  if (isAuthenticated) return <p>Loading...</p>;

  return (
    <>
      <section className="flex flex-col grow items-center justify-center bg-slate-50">
        <div className="bg-white p-8 rounded-lg w-96">
          <h2 className="text-2xl font-bold text-center mb-6">Admin Login</h2>
          <form onSubmit={handleLogin} className="flex flex-col gap-4">
            <input
              type="email"
              placeholder="Email Address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="border border-slate-300 outline-none ring-2 ring-transparent focus:ring-blue-500 rounded px-4 py-2"
            />
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="border border-slate-300 outline-none ring-2 ring-transparent focus:ring-blue-500 rounded px-4 py-2"
            />
            {error && <p className="text-sm text-red-600">{error}</p>}
            <button
              type="submit"
              className="bg-blue-700 cursor-pointer hover:bg-blue-800 text-white py-2 px-4 rounded"
            >
              Login
            </button>
          </form>
        </div>
      </section>
    </>
  );
}
