"use client";

import { ExternalLink, LinkIcon } from "lucide-react";
import Link from "next/link";
import { useState, useEffect } from "react";

function timeAgo(date) {
  const now = new Date();
  const then = new Date(date);
  const diff = Math.floor((now.getTime() - then.getTime()) / 1000);

  if (diff < 60) return `${diff}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

function titleCase(str) {
  return str
    .split(" ")
    .map((s) => s.charAt(0).toUpperCase() + s.slice(1).toLowerCase())
    .join(" ");
}

export default function Comments({ channel }) {
  const [comments, setComments] = useState([]);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const id = channel;

  useEffect(() => {
    fetch("/api/comments")
      .then((res) => res.json())
      .then((data) => setComments(data));
  }, []);

  async function submitComment(e) {
    e.preventDefault();
    if (!text.trim()) return;
    let t = text.trim();
    setText("");
    setLoading(true);
    const res = await fetch("/api/comments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: t, channel: id }),
    });
    const newComment = await res.json();
    setComments([newComment, ...comments]);
    setLoading(false);
  }
  return (
    <div className="w-full">
      <form onSubmit={submitComment} className="w-full flex gap-2 h-10">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Write a comment..."
          className="flex-1 rounded-lg p-2 border border-gray-700 resize-none bg-transparent text-sm text-white placeholder-gray-400 focus:border-white focus:bg-black transition-colors duration-200"
        />
        <button
          type="submit"
          disabled={loading}
          className={`relative px-4 py-2 rounded-lg bg-white text-black text-sm font-medium border border-gray-700 shadow-sm transition-colors duration-200
              ${
                loading
                  ? "bg-gray-100 dark:bg-gray-900 text-white"
                  : "hover:bg-gray-100 hover:text-black active:bg-gray-900 active:text-white"
              }
            `}
        >
          {loading ? (
            <span className="flex items-center gap-2">
              <span>Posting</span>
            </span>
          ) : (
            "Post"
          )}
        </button>
      </form>

      <div className="w-full space-y-2 mt-2">
        {comments
          .filter((e) => (id ? e.channel == id : true))
          .map((c, i) => (
            <div
              key={i}
              className="p-2 rounded-lg border border-gray-700 text-sm bg-black text-white break-words"
            >
              <div>{c.text}</div>
              <div className="text-xs text-gray-400 mt-1">
                {timeAgo(c.createdAt)}
              </div>
              {!id && c.channel && (
                <Link
                  href={`/society/${c.channel}`}
                  className="flex items-center gap-1 text-xs text-gray-400 hover:text-gray-200 mt-1"
                >
                  <ExternalLink size={12} />
                  {titleCase(c.channel)}
                </Link>
              )}
            </div>
          ))}
      </div>
    </div>
  );
}
