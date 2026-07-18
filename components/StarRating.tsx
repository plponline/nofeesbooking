"use client";

import { useState } from "react";

interface StarRatingProps {
  value: number;
  onChange?: (val: number) => void;
  readOnly?: boolean;
  size?: number;
}

export default function StarRating({ value, onChange, readOnly, size = 24 }: StarRatingProps) {
  const [hover, setHover] = useState<number | null>(null);

  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((star) => {
        const filled = (hover ?? value) >= star;
        return (
          <button
            key={star}
            type="button"
            disabled={readOnly}
            onMouseEnter={() => !readOnly && setHover(star)}
            onMouseLeave={() => !readOnly && setHover(null)}
            onClick={() => !readOnly && onChange?.(star)}
            className={readOnly ? "cursor-default" : "cursor-pointer"}
            style={{ fontSize: size, lineHeight: 1, color: filled ? "#f5a623" : "#d1d5db" }}
            aria-label={`${star} star`}
          >
            ★
          </button>
        );
      })}
    </div>
  );
}
