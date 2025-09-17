"use client";

import { Calendar, User, Tag, Image as ImageIcon } from "lucide-react";
import { useRouter } from "next/navigation";

export default function SocietyPreview({ society }) {
  const router = useRouter();
  const {
    id,
    name,
    short_description,
    category,
    image,
    theme_color,
    upcoming_event_name,
    president_name,
  } = society;

  return (
    <article
      role="group"
      onClick={() => router.push(`/society/${id}`)}
      className="w-full rounded-lg overflow-hidden border border-gray-800 shadow-lg touch-manipulation bg-gray-900/50 backdrop-blur-sm hover:bg-gray-900/70 transition-colors cursor-pointer"
      title={name}
    >
      <div className="aspect-video w-full bg-gray-950 flex items-center justify-center overflow-hidden relative">
        {image ? (
          <>
            <img
              src={image}
              alt={`${name} image`}
              className="w-full h-full object-cover opacity-90"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-gray-900/20 to-gray-900/50"></div>
          </>
        ) : (
          <div className="text-xs text-gray-400 p-3 flex items-center gap-2">
            <ImageIcon size={16} /> No image
          </div>
        )}
      </div>

      <div className="p-3 flex flex-col">
        <div className="mb-2">
          <h3 className="text-base font-semibold text-gray-100 truncate">{name}</h3>
          <p className="text-sm text-gray-400 mt-1 line-clamp-2">{short_description}</p>
        </div>

        <div className="flex items-center justify-between text-xs text-gray-400">
          <div className="flex items-center gap-2">
            <Tag size={14} className="text-gray-500" />
            <span className="uppercase">{category}</span>
          </div>

          <div className="flex items-center gap-2">
            <User size={14} className="text-gray-500" />
            <span className="truncate">{president_name}</span>
          </div>
        </div>

        {upcoming_event_name ? (
          <div className="mt-2 text-sm text-blue-400 flex items-center gap-2">
            <Calendar size={14} className="text-blue-500" />
            <span className="truncate">{upcoming_event_name}</span>
          </div>
        ) : null}
      </div>
    </article>
  );
}
