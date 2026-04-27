import React from "react";
import Navigation from "./Navigation";
import { useSelector } from "react-redux";
import { Outlet } from "react-router-dom";

export default function Layout() {
  const { isAuthenticated } = useSelector((state) => state.auth);

  return (
    <div className="min-h-screen bg-gray-50">
      {isAuthenticated && <Navigation />}
      <main className={isAuthenticated ? "max-w-7xl mx-auto px-4 py-8" : ""}>
        <Outlet />
      </main>
    </div>
  );
}