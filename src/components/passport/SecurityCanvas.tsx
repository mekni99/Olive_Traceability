import { useEffect, useRef } from "react";
import { createSeededRng, type SecurityMode } from "@/lib/passport";

/* High-DPI fiduciary canvas — cotton-rag grain, silk fibers, Bir Ali
   topography contours, banknote guilloché rosettes, UV fluorescent mode.
   Ported from the official passport spec. */

export function SecurityCanvas({ sha256, mode }: { sha256: string; mode: SecurityMode }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const cardRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const draw = () => {
      const card = canvasRef.current?.closest(".passport-card") as HTMLElement | null;
      const canvas = canvasRef.current;
      if (!card || !canvas) return;
      cardRef.current = card;

      const rect = card.getBoundingClientRect();
      const w = Math.max(320, Math.floor(rect.width));
      const h = Math.max(400, Math.floor(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2.5);

      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const isUv = mode === "uv";
      const isLayers = mode === "layers";
      const rng = createSeededRng(sha256);
      const bytes: number[] = [];
      for (let i = 0; i < 32; i++) {
        bytes.push(parseInt(sha256.slice(i * 2, i * 2 + 2), 16) || 64);
      }

      /* LAYER A — paper grain & silk fibers */
      if (!isUv) {
        ctx.fillStyle = "rgba(19, 42, 30, 0.018)";
        for (let i = 0; i < 650; i++) {
          ctx.fillRect(rng() * w, rng() * h, 1.1, 1.1);
        }
        const fiberColors = [
          "rgba(153, 27, 27, 0.28)",
          "rgba(21, 115, 71, 0.28)",
          "rgba(176, 141, 68, 0.34)",
        ];
        ctx.lineWidth = 0.7;
        ctx.lineCap = "round";
        for (let i = 0; i < 72; i++) {
          const fx = rng() * w;
          const fy = rng() * h;
          const len = 6 + rng() * 9;
          const ang = rng() * Math.PI * 2;
          const bend = (rng() - 0.5) * 6;
          ctx.strokeStyle = fiberColors[i % fiberColors.length];
          ctx.beginPath();
          ctx.moveTo(fx, fy);
          ctx.quadraticCurveTo(
            fx + Math.cos(ang) * len * 0.5 - Math.sin(ang) * bend,
            fy + Math.sin(ang) * len * 0.5 + Math.cos(ang) * bend,
            fx + Math.cos(ang) * len,
            fy + Math.sin(ang) * len,
          );
          ctx.stroke();
        }
      } else {
        const uvColors = ["#38BDF8", "#34D399", "#22D3EE", "#818CF8"];
        ctx.lineWidth = 1.35;
        ctx.lineCap = "round";
        for (let i = 0; i < 88; i++) {
          const fx = rng() * w;
          const fy = rng() * h;
          const len = 8 + rng() * 11;
          const ang = rng() * Math.PI * 2;
          const bend = (rng() - 0.5) * 7;
          ctx.save();
          ctx.strokeStyle = uvColors[i % uvColors.length];
          ctx.shadowColor = uvColors[i % uvColors.length];
          ctx.shadowBlur = 7;
          ctx.globalAlpha = 0.72;
          ctx.beginPath();
          ctx.moveTo(fx, fy);
          ctx.quadraticCurveTo(
            fx + Math.cos(ang) * len * 0.5 - Math.sin(ang) * bend,
            fy + Math.sin(ang) * len * 0.5 + Math.cos(ang) * bend,
            fx + Math.cos(ang) * len,
            fy + Math.sin(ang) * len,
          );
          ctx.stroke();
          ctx.restore();
        }
      }

      /* LAYER B — topographic contours (Bir Ali, Sfax) */
      ctx.save();
      const topoAlpha = isUv ? 0.14 : isLayers ? 0.34 : 0.16;
      ctx.strokeStyle = isUv
        ? `rgba(56, 189, 248, ${topoAlpha})`
        : `rgba(138, 107, 47, ${topoAlpha})`;
      ctx.lineWidth = isLayers ? 0.85 : 0.6;
      const peaks = [
        {
          cx: w * 0.24,
          cy: h * 0.76,
          rings: 9,
          scaleX: 1.45,
          scaleY: 0.78,
          seedOffset: bytes[2] * 0.05,
        },
        {
          cx: w * 0.5,
          cy: h * 0.88,
          rings: 6,
          scaleX: 1.8,
          scaleY: 0.65,
          seedOffset: bytes[5] * 0.05,
        },
      ];
      peaks.forEach((pk) => {
        for (let r = 1; r <= pk.rings; r++) {
          const baseR = r * 24;
          ctx.beginPath();
          for (let a = 0; a <= Math.PI * 2 + 0.08; a += 0.08) {
            const deform =
              1 +
              0.14 * Math.sin(a * 3 + pk.seedOffset + r * 0.3) +
              0.08 * Math.cos(a * 5 - pk.seedOffset) +
              0.05 * Math.sin(a * 2 + r * 0.4);
            const x = pk.cx + Math.cos(a) * baseR * pk.scaleX * deform;
            const y = pk.cy + Math.sin(a) * baseR * pk.scaleY * deform;
            if (a === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.closePath();
          ctx.stroke();
        }
      });
      ctx.restore();

      /* LAYER C — guilloché waves + epitrochoid rosettes */
      ctx.save();
      const irisGrad = ctx.createLinearGradient(0, 0, w, 0);
      if (isUv) {
        irisGrad.addColorStop(0, "rgba(56, 189, 248, 0.28)");
        irisGrad.addColorStop(0.5, "rgba(52, 211, 153, 0.32)");
        irisGrad.addColorStop(1, "rgba(56, 189, 248, 0.25)");
      } else {
        const boost = isLayers ? 1.55 : 1;
        irisGrad.addColorStop(0, `rgba(19, 42, 30, ${(0.18 * boost).toFixed(2)})`);
        irisGrad.addColorStop(0.32, `rgba(21, 115, 71, ${(0.17 * boost).toFixed(2)})`);
        irisGrad.addColorStop(0.62, `rgba(176, 141, 68, ${(0.24 * boost).toFixed(2)})`);
        irisGrad.addColorStop(1, `rgba(138, 107, 47, ${(0.2 * boost).toFixed(2)})`);
      }
      ctx.strokeStyle = irisGrad;
      ctx.lineWidth = isLayers ? 0.72 : 0.55;

      const waveBands = 14;
      const f1 = 0.0082 + (bytes[0] % 7) * 0.0004;
      const f2 = 0.0155 + (bytes[1] % 5) * 0.0005;
      for (let i = 0; i < waveBands; i++) {
        const yCenter = h * 0.14 + (i / (waveBands - 1)) * h * 0.72;
        const phase = i * 0.34 + (bytes[i % 16] / 255) * 0.9;
        const ampA = 14 + (i % 3) * 4;
        const ampB = 5 + (i % 4) * 2;
        ctx.beginPath();
        for (let x = 38; x <= w - 16; x += 4) {
          const y =
            yCenter + Math.sin(x * f1 + phase) * ampA + Math.cos(x * f2 - phase * 1.3) * ampB;
          if (x === 38) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }

      const drawRosette = (
        cx: number,
        cy: number,
        R: number,
        rRatio: number,
        dRatio: number,
        harmonics: number,
        layersCount: number,
        rotOffset: number,
      ) => {
        for (let L = 0; L < layersCount; L++) {
          const scale = 1 - L * 0.14;
          const bigR = R * scale;
          const smallR = bigR * rRatio;
          const dist = bigR * dRatio;
          ctx.beginPath();
          const steps = 420;
          for (let s = 0; s <= steps; s++) {
            const t = (s / steps) * Math.PI * 2;
            const x =
              cx +
              (bigR - smallR) * Math.cos(t + rotOffset) +
              dist * Math.cos(((bigR - smallR) / smallR) * t * harmonics + L * 0.4);
            const y =
              cy +
              (bigR - smallR) * Math.sin(t + rotOffset) -
              dist * Math.sin(((bigR - smallR) / smallR) * t * harmonics + L * 0.4);
            if (s === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.closePath();
          ctx.stroke();
        }
      };

      drawRosette(
        w * 0.56,
        h * 0.42,
        Math.min(w, h) * 0.25,
        0.16,
        0.19,
        1,
        5,
        (bytes[7] / 255) * Math.PI,
      );
      drawRosette(
        w * 0.19,
        h * 0.3,
        Math.min(w, h) * 0.15,
        0.14,
        0.16,
        1,
        4,
        (bytes[11] / 255) * Math.PI,
      );

      const petals1 = 7 + (bytes[6] % 5);
      const petals2 = 9 + (bytes[9] % 5);
      ctx.lineWidth = 0.45;
      for (let k = 0; k < 3; k++) {
        ctx.beginPath();
        const rad = Math.min(w, h) * (0.14 + k * 0.055);
        for (let t = 0; t <= Math.PI * 2 + 0.05; t += 0.03) {
          const rr = rad + Math.sin(t * petals1 * 2) * 3.2;
          const x = w * 0.56 + Math.cos(t) * rr;
          const y = h * 0.42 + Math.sin(t) * rr;
          if (t === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.stroke();
      }
      ctx.beginPath();
      const rad2 = Math.min(w, h) * 0.11;
      for (let t = 0; t <= Math.PI * 2 + 0.05; t += 0.03) {
        const rr = rad2 + Math.cos(t * petals2 * 2) * 2.5;
        const x = w * 0.19 + Math.cos(t) * rr;
        const y = h * 0.3 + Math.sin(t) * rr;
        if (t === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.stroke();
      ctx.restore();
    };

    draw();
    const onResize = () => draw();
    window.addEventListener("resize", onResize);
    let ro: ResizeObserver | undefined;
    const card = canvasRef.current?.closest(".passport-card");
    if (card && window.ResizeObserver) {
      ro = new ResizeObserver(() => draw());
      ro.observe(card);
    }
    const raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      ro?.disconnect();
    };
  }, [sha256, mode]);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none absolute inset-0 block h-full w-full z-0"
      aria-hidden="true"
    />
  );
}
