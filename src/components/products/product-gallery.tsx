"use client";

import { useState } from "react";
import Image from "next/image";

interface GalleryImage {
  id: string;
  url: string;
  alt: string;
}

export function ProductGallery({
  images,
  title,
}: {
  images: GalleryImage[];
  title: string;
}) {
  const safeImages =
    images.length > 0
      ? images
      : [{ id: "fallback", url: "/images/cat-books.svg", alt: title }];
  const [selected, setSelected] = useState(0);
  const current = safeImages[selected] ?? safeImages[0];

  return (
    <div className="space-y-3">
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-panel border border-subtle bg-surface">
        <Image
          src={current.url}
          alt={current.alt || title}
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 50vw"
          className="object-cover"
        />
      </div>

      {safeImages.length > 1 && (
        <div className="grid grid-cols-5 gap-2">
          {safeImages.map((img, idx) => (
            <button
              key={img.id}
              type="button"
              onClick={() => setSelected(idx)}
              aria-label={`View image ${idx + 1}`}
              aria-current={idx === selected ? "true" : undefined}
              className={`relative aspect-square overflow-hidden rounded-control border-2 transition-colors cursor-pointer ${
                idx === selected
                  ? "border-brand-600 ring-2 ring-brand-100"
                  : "border-subtle hover:border-subtle-strong"
              }`}
            >
              <Image
                src={img.url}
                alt={img.alt || `${title} preview ${idx + 1}`}
                fill
                sizes="100px"
                className="object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
