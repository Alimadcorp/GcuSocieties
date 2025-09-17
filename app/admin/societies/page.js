"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Plus, Edit, Trash2, AlertCircle } from "lucide-react";
import Link from "next/link";

export default function SocietiesList() {
  const router = useRouter();
  const [societies, setSocieties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchSocieties();
  }, []);

  const fetchSocieties = async () => {
    try {
      const res = await fetch("/api/societies");
      if (!res.ok) {
        throw new Error("Failed to fetch societies");
      }
      const data = await res.json();
      setSocieties(data);
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this society?")) {
      return;
    }

    try {
      const res = await fetch("/api/societies", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id })
      });

      if (!res.ok) {
        throw new Error("Failed to delete society");
      }

      // Refresh the list
      await fetchSocieties();
    } catch (error) {
      setError(error.message);
    }
  };

  if (loading) {
    return (
      <div className="font-sans min-h-screen bg-black text-white p-4 sm:p-6 lg:p-8">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-2xl font-bold mb-6">Loading...</h1>
        </div>
      </div>
    );
  }

  return (
    <div className="font-sans min-h-screen bg-black text-white p-4 sm:p-6 lg:p-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold">Manage Societies</h1>
          <Link
            href="/admin/societies/new"
            className="bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg flex items-center gap-2"
          >
            <Plus size={20} />
            New Society
          </Link>
        </div>

        {error && (
          <div className="mb-4 p-4 bg-red-900/50 border border-red-500 rounded-lg flex items-center gap-2">
            <AlertCircle className="text-red-500" size={20} />
            <p className="text-red-200">{error}</p>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {societies.map((society) => (
            <div
              key={society.id}
              className="bg-gray-900 rounded-lg p-4 space-y-4"
            >
              <div className="flex justify-between items-start">
                <div>
                  <h2 className="text-xl font-semibold">{society.name}</h2>
                  <p className="text-gray-400">{society.category}</p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => router.push(`/admin/societies/${society.id}/edit`)}
                    className="p-2 hover:bg-gray-800 rounded-lg"
                  >
                    <Edit size={18} />
                  </button>
                  <button
                    onClick={() => handleDelete(society.id)}
                    className="p-2 hover:bg-gray-800 rounded-lg text-red-500 hover:text-red-400"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>

              <p className="text-gray-300">{society.short_description}</p>

              <div className="pt-2 border-t border-gray-800">
                <p className="text-sm text-gray-500">ID: {society.id}</p>
              </div>
            </div>
          ))}
        </div>

        {societies.length === 0 && !error && (
          <div className="text-center py-12 text-gray-500">
            <p>No societies found. Create one to get started!</p>
          </div>
        )}
      </div>
    </div>
  );
}
