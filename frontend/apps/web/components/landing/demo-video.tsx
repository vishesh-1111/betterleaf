"use client";

import { useEffect, useRef } from "react";

/** The product recording. Downloads and plays only once scrolled into view, and
 * waits for a click when the visitor prefers reduced motion. */
export function DemoVideo() {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        // Autoplay can be refused (e.g. power saving); the controls remain.
        if (entry.isIntersecting) video.play().catch(() => {});
        else video.pause();
      },
      { threshold: 0.4 },
    );
    observer.observe(video);
    return () => observer.disconnect();
  }, []);

  return (
    <video
      ref={ref}
      className="demo-video"
      src="/demo/betterleaf-demo.mp4"
      poster="/demo/betterleaf-demo.jpg"
      width={1280}
      height={702}
      preload="none"
      muted
      loop
      playsInline
      controls
      aria-label="Screen recording: a job post is copied, pasted into Betterleaf, and a tailored resume is downloaded"
    />
  );
}
