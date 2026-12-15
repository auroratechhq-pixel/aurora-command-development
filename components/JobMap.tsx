"use client";

import { ExternalLink } from "lucide-react";

export function JobMap({
  address,
  height = 220,
  darkMode = true,
}: {
  address: string;
  height?: number;
  darkMode?: boolean;
}) {
  const encoded = encodeURIComponent(address);
  const embedUrl = `https://www.google.com/maps?q=${encoded}&output=embed&z=15`;
  const externalUrl = `https://www.google.com/maps/search/?api=1&query=${encoded}`;

  return (
    <div className="overflow-hidden rounded-xl border border-white/[0.07]">
      <iframe
        src={embedUrl}
        width="100%"
        height={height}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        title={`Map for ${address}`}
        className="block w-full"
        style={{
          border: 0,
          filter: darkMode
            ? "invert(0.92) hue-rotate(180deg) saturate(0.8) brightness(0.95)"
            : undefined,
        }}
      />
      <a
        href={externalUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center justify-between gap-2 border-t border-white/[0.06] bg-black/20 px-3 py-2 text-[11px] text-cyan-200 hover:bg-cyan-300/[0.06]"
      >
        <span className="truncate">{address}</span>
        <span className="inline-flex shrink-0 items-center gap-1">
          <ExternalLink size={11} /> Open in Maps
        </span>
      </a>
    </div>
  );
}