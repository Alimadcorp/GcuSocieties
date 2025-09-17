"use client";

import { HomeIcon, Info } from "lucide-react";

export default function About() {
  return (
    <div className="font-sans min-h-screen bg-black-100 text-white-900 flex items-center justify-center">
      <main className="w-full max-w-2xl bg-black p-8">
        <header className="mb-6 text-center">
          <h1 className="text-3xl font-semibold">GCU Societies</h1>
          <a href="/" className="text-sm mt-1 hover:underline">co.alimad.societies.gcu</a>
        </header>

        <section className="mb-6">
          <p className="text-sm">Developed by Muhammad Ali</p>
        </section>

        <section className="mb-6">
          <h2 className="text-lg font-medium">Data Source</h2>
          <p className="text-sm mt-1">Alimad Surveillance GCU Team</p>
        </section>

        <section className="mb-6 text-sm text-gray-400">
          <p>
            All rights reserved. The methods, techniques, and data of the Alimad
            Surveillance are proprietary and are maintained as
            confidential.
          </p>
          <p className="mt-2 text-gray-400">© Alimad Corporations</p>
        </section>

        <footer className="flex items-center justify-center gap-6 mt-4 border-t pt-4">
          <a
            href="/"
            className="flex items-center gap-2 text-blue-600 hover:underline"
          >
            <HomeIcon width={16} height={16} />
            Home
          </a>

          <a
            href="/about"
            className="flex items-center gap-2 text-blue-600 hover:underline"
          >
            <Info width={16} height={16} />
            About
          </a>
        </footer>
      </main>
    </div>
  );
}