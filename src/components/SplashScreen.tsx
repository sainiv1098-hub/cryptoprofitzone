"use client";

import { useEffect, useState } from "react";
import Image from "next/image";

const MIN_DISPLAY_MS = 1500;

export default function SplashScreen() {
  const [visible, setVisible] = useState(true);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    const fadeTimer = setTimeout(() => setFading(true), MIN_DISPLAY_MS);
    const hideTimer = setTimeout(() => setVisible(false), MIN_DISPLAY_MS + 300);
    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(hideTimer);
    };
  }, []);

  if (!visible) return null;

  return (
    <div
      className={`fixed inset-0 z-[100] flex items-center justify-center bg-[#0b1120] transition-opacity duration-300 ${
        fading ? "opacity-0" : "opacity-100"
      }`}
      aria-hidden
    >
      <Image
        src="/W1.svg"
        alt="Crypto Profit Zone"
        width={240}
        height={240}
        priority
        className="w-48 h-48 sm:w-60 sm:h-60 object-contain animate-pulse"
      />
    </div>
  );
}
