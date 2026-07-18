"use client";

import { useEffect, useRef } from "react";
import DOMPurify from "isomorphic-dompurify";

interface CustomCodeBlockProps {
  html?: string | null;
  css?: string | null;
}

/**
 * Renders admin-authored per-page custom HTML/CSS inside a Shadow DOM root.
 * This guarantees the code is isolated to THIS page only and can never leak
 * into or override styling on any other category/location page, even across
 * Next.js client-side route transitions.
 */
export default function CustomCodeBlock({ html, css }: CustomCodeBlockProps) {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host || (!html && !css)) return;

    const shadow = host.shadowRoot ?? host.attachShadow({ mode: "open" });

    const safeHtml = html
      ? DOMPurify.sanitize(html, { ADD_TAGS: ["svg", "path", "style"] })
      : "";
    shadow.innerHTML = `<style>${css ?? ""}</style>${safeHtml}`;

    // Cleanup on unmount / route change - nothing survives into the next page.
    return () => {
      shadow.innerHTML = "";
    };
  }, [html, css]);

  if (!html && !css) return null;
  return <div ref={hostRef} data-custom-block />;
}
