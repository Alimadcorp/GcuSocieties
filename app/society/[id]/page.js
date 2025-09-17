"use client";
import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Calendar, Mail, Phone, Users } from "lucide-react";
import Comments from "@/app/components/Comments";

function formatEventDateRange(start, end) {
  const startDate = new Date(start);
  const endDate = end ? new Date(end) : null;
  const sameDay =
    endDate && startDate.toDateString() === endDate.toDateString();
  const dateFormatter = new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
  const timeFormatter = new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
  if (!endDate) {
    return `${dateFormatter.format(startDate)} · ${timeFormatter.format(
      startDate
    )}`;
  }
  if (sameDay) {
    return `${dateFormatter.format(startDate)} · ${timeFormatter.format(
      startDate
    )} - ${timeFormatter.format(endDate)}`;
  }
  return `${dateFormatter.format(startDate)} · ${timeFormatter.format(
    startDate
  )} - ${dateFormatter.format(endDate)} · ${timeFormatter.format(endDate)}`;
}
export default function SocietyPage({ params }) {
  const router = useRouter();
  const [society, setSociety] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { id } = React.use(params);
  useEffect(() => {
    fetch(`/api/societies/${id}`)
      .then((res) => {
        if (!res.ok) throw new Error("Society not found");
        return res.json();
      })
      .then((data) => {
        setSociety(data);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, [id]);
  if (loading) {
    return (
      <div className="font-sans min-h-screen bg-black text-white p-8">
        <div className="animate-pulse max-w-4xl mx-auto space-y-8">
          <div className="h-8 bg-gray-900/50 w-64 rounded" />
          <div className="h-64 bg-gray-900/50 rounded-lg" />
          <div className="space-y-4">
            <div className="h-4 bg-gray-900/50 w-3/4 rounded" />
            <div className="h-4 bg-gray-900/50 w-1/2 rounded" />
          </div>
        </div>
      </div>
    );
  }
  if (error) {
    return (
      <div className="font-sans min-h-screen bg-black text-white p-8">
        <div className="max-w-4xl mx-auto">
          <button
            onClick={() => router.back()}
            className="flex items-center gap-2 text-gray-400 hover:text-white mb-8"
          >
            <ArrowLeft size={20} />
            Back
          </button>
          <div className="text-red-400 p-4 border border-red-900 rounded-lg bg-red-900/20">
            {error}
          </div>
        </div>
      </div>
    );
  }
  if (!society) return null;
  const upcomingEvents =
    society.events?.filter(
      (event) => new Date(event.end_date) > new Date()
    ) || [];
  return (
    <div className="font-sans min-h-screen bg-black text-white px-4 py-6 sm:p-8">
      <div className="max-w-3xl mx-auto space-y-8">
        <button
          onClick={() => router.back()}
          className="flex items-center gap-2 text-gray-400 hover:text-white text-base sm:text-sm"
        >
          <ArrowLeft size={20} />
          Back
        </button>
        <div className="space-y-3">
          <h1 className="text-3xl sm:text-4xl font-bold text-cyan-50 leading-snug">
            {society.name}
          </h1>
          <p className="text-lg sm:text-xl text-gray-400 leading-relaxed">
            {society.short_description}
          </p>
        </div>
        {society.image && (
          <div className="relative w-full aspect-video rounded-lg overflow-hidden">
            <img
              src={society.image}
              alt={society.name}
              className="object-cover w-full h-full"
            />
          </div>
        )}
        {society.description && (
          <div className="prose prose-invert max-w-none">
            <h2 className="text-2xl font-semibold mb-3">About Us</h2>
            <p className="whitespace-pre-wrap text-base leading-relaxed">
              {society.description}
            </p>
          </div>
        )}
        {society.president_list?.length > 0 && (
          <div className="space-y-4">
            <h2 className="text-2xl font-semibold">Leadership</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {society.president_list.map((member, index) => (
                <div
                  key={index}
                  className="p-4 rounded-lg border border-gray-800 flex items-start gap-4"
                >
                  <Users className="text-gray-400 flex-shrink-0" size={24} />
                  <div className="space-y-1">
                    <div className="font-medium text-base">{member.name}</div>
                    <div className="text-sm text-gray-400 capitalize">
                      {member.role}
                    </div>
                    <a
                      href={`tel:${member.contact}`}
                      className="text-sm text-gray-400 hover:text-white flex items-center gap-2 mt-1"
                    >
                      <Phone size={14} />
                      {member.contact}
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
        {upcomingEvents.length > 0 && (
          <div className="space-y-4">
            <h2 className="text-2xl font-semibold">Upcoming Events</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {upcomingEvents.map((event, index) => (
                <div
                  key={index}
                  className="p-4 rounded-lg border border-gray-800 flex items-start gap-4"
                >
                  <Calendar className="text-gray-400 flex-shrink-0" size={24} />
                  <div className="space-y-1">
                    <div className="font-medium">{event.name}</div>
                    <div className="text-sm text-gray-400">{event.venue}</div>
                    <div className="text-sm text-gray-400">
                      {formatEventDateRange(event.start_date, event.end_date)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
        <Comments channel={id}></Comments>
        <p className="hidden">{JSON.stringify(society, null, 2)}</p>
      </div>
    </div>
  );
}
