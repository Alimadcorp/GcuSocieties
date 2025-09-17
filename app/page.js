"use client";

import { useState, useEffect } from "react";
import { HomeIcon, Info } from "lucide-react";
import Image from "next/image";
import SocietyPreview from "./components/SocietyPreview";
import Comments from "./components/Comments";

export default function Home() {
  const [societies, setSocieties] = useState([]);
  const [societiesLoading, setSocietiesLoading] = useState(true);
  const [error, setError] = useState("");
  
  useEffect(() => {
    setSocietiesLoading(true);
    fetch("/api/societies")
      .then((res) => {
        if (!res.ok) throw new Error("Failed to fetch societies");
        return res.json();
      })
      .then((data) => {
        setSocieties(data);
        setSocietiesLoading(false);
      })
      .catch((err) => {
        setError("Failed to load societies");
        setSocietiesLoading(false);
      });
  }, []);
  return (
    <div className="font-sans grid grid-rows-[20px_1fr_20px] items-center justify-items-center min-h-screen p-8 pb-20 gap-16 sm:p-20 bg-black text-white">
      <header>
        <h1 className="font-extrabold text-3xl text-blue-50">GCU Societies</h1>
      </header>
      <main className="flex flex-col gap-8 row-start-2 items-center sm:items-start w-full max-w-md px-4 mx-auto box-border">
        <div className="w-full grid grid-cols-1 gap-3">
          {error ? (
            <div className="text-red-400 p-4 border border-red-900 rounded-lg bg-red-900/20">
              {error}
            </div>
          ) : societiesLoading ? (
            <div className="animate-pulse space-y-4">
              {[1,2,3].map((n) => (
                <div key={n} className="h-48 bg-gray-900/50 rounded-lg" />
              ))}
            </div>
          ) : societies.length === 0 ? (
            <div className="text-gray-400 p-4 border border-gray-800 rounded-lg">
              No societies found. Check back later!
            </div>
          ) : (
            societies.map((s) => (
              <div key={s.id} className="p-1 box-border">
                <SocietyPreview society={{
                  ...s,
                  president_name: s.president_list?.[0]?.name || 'TBA',
                  upcoming_event_name: s.events?.[0]?.name
                }} />
              </div>
            ))
          )}
        </div>
        <Comments></Comments>
      </main>

      <footer className="row-start-3 flex gap-6 flex-wrap items-center justify-center">
        <a
          className="flex items-center gap-2 hover:underline hover:underline-offset-4 text-white"
          href="/"
        >
          <HomeIcon width={16} height={16} />
          Home
        </a>
        <a
          className="flex items-center gap-2 hover:underline hover:underline-offset-4 text-white"
          href="/about"
        >
          <Info width={16} height={16} />
          About
        </a>
      </footer>
    </div>
  );
}
