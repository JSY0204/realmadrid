"use client";

import confetti from "canvas-confetti";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";

function WelcomeCelebrationInner() {
  const searchParams = useSearchParams();
  const [open, setOpen] = useState(false);
  const celebratedRef = useRef(false);

  useEffect(() => {
    if (searchParams.get("welcome") !== "1" || celebratedRef.current) return;
    celebratedRef.current = true;

    setOpen(true);

    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 },
      colors: ["#FEBE10", "#00529F", "#ffffff"],
    });

    const timer = setTimeout(() => {
      setOpen(false);
      window.history.replaceState(null, "", "/");
    }, 3000);

    return () => clearTimeout(timer);
  }, [searchParams]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 px-4 backdrop-blur-xs"
      onClick={() => {
        setOpen(false);
        window.history.replaceState(null, "", "/");
      }}
    >
      <div
        className="relative z-10 w-full max-w-sm rounded-2xl border-2 border-[#FEBE10] bg-white p-8 text-center shadow-2xl dark:bg-[#001a35]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex flex-col items-center">
          <Image
            src="/realmadrid-logo.png"
            alt="Real Madrid Logo"
            width={80}
            height={80}
            className="h-20 w-auto object-contain"
          />
          <p className="mt-4 text-xs font-bold uppercase tracking-widest text-[#00529F] dark:text-[#FEBE10]">
            Hala Madrid!
          </p>
          <h2 className="mt-2 text-xl font-extrabold text-slate-900 dark:text-white">
            마드리디스타가 된 것을 환영합니다!
          </h2>
        </div>
      </div>
    </div>
  );
}

export default function WelcomeCelebration() {
  return (
    <Suspense fallback={null}>
      <WelcomeCelebrationInner />
    </Suspense>
  );
}
