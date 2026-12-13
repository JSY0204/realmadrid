"use client";

import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  alpha: number;
  size: number;
}

const COLORS = ["#FEBE10", "#00529F", "#ffffff", "#38bdf8", "#f43f5e"];

export default function WelcomeCelebration() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (searchParams.get("welcome") === "1") {
      setOpen(true);
      router.replace("/", { scroll: false });
    }
  }, [searchParams, router]);

  useEffect(() => {
    if (!open) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const particles: Particle[] = [];
    const spawnBurst = (cx: number, cy: number) => {
      for (let i = 0; i < 45; i++) {
        const angle = (Math.PI * 2 * i) / 45 + Math.random() * 0.2;
        const speed = 2 + Math.random() * 6;
        particles.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          color: COLORS[Math.floor(Math.random() * COLORS.length)],
          alpha: 1,
          size: 3 + Math.random() * 3,
        });
      }
    };

    spawnBurst(canvas.width * 0.3, canvas.height * 0.35);
    spawnBurst(canvas.width * 0.7, canvas.height * 0.35);
    const t1 = setTimeout(
      () => spawnBurst(canvas.width * 0.5, canvas.height * 0.25),
      350
    );

    let animId: number;
    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.08;
        p.alpha -= 0.012;
        if (p.alpha <= 0) {
          particles.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      if (particles.length > 0) {
        animId = requestAnimationFrame(render);
      }
    };

    animId = requestAnimationFrame(render);

    return () => {
      clearTimeout(t1);
      cancelAnimationFrame(animId);
    };
  }, [open]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 px-4 backdrop-blur-xs"
      onClick={() => setOpen(false)}
    >
      <canvas
        ref={canvasRef}
        className="pointer-events-none fixed inset-0 h-full w-full"
      />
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
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="mt-6 rounded-xl bg-[#00529F] px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-[#003f7a] dark:bg-[#FEBE10] dark:text-slate-900 dark:hover:bg-[#e5aa00]"
          >
            확인
          </button>
        </div>
      </div>
    </div>
  );
}
