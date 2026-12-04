import { useEffect, useRef } from "react";
import { Eraser, PenLine } from "lucide-react";

/* Handwritten signature capture — mouse & touch, exported as a data URL so it
   can be rendered as an <img> in the document preview (and survive printing). */
export function SignaturePad({
  label,
  value,
  onChange,
  quickName,
}: {
  label: string;
  value: string;
  onChange: (dataUrl: string) => void;
  quickName?: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const dirty = useRef(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.lineWidth = 2;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = "#1e2a1a";
    if (value) {
      const img = new Image();
      img.onload = () => ctx.drawImage(img, 0, 0);
      img.src = value;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const pos = (e: React.PointerEvent) => {
    const rect = canvasRef.current!.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  const commit = () => {
    const canvas = canvasRef.current;
    if (canvas && dirty.current) onChange(canvas.toDataURL("image/png"));
  };

  const clear = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (canvas && ctx) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      dirty.current = false;
      onChange("");
    }
  };

  const quickType = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.save();
    ctx.font = '700 42px "Dancing Script", cursive';
    ctx.fillStyle = "#1e2a1a";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText((quickName || "Signed").trim() || "Signed", canvas.width / 2, canvas.height / 2);
    ctx.restore();
    dirty.current = true;
    onChange(canvas.toDataURL("image/png"));
  };

  return (
    <div className="rounded-xl border border-dashed border-olive/40 bg-olive/5 p-3">
      <div className="mb-2 flex items-center justify-between">
        <span className="flex items-center gap-1.5 text-xs font-medium text-olive">
          <PenLine className="h-3.5 w-3.5" />
          {label}
        </span>
        <span className="flex items-center gap-2">
          {quickName !== undefined && (
            <button
              type="button"
              onClick={quickType}
              className="text-[10px] font-semibold text-olive hover:underline"
            >
              Quick type visa
            </button>
          )}
          <button
            type="button"
            onClick={clear}
            aria-label="Clear signature"
            className="rounded-full p-1.5 text-muted-foreground transition hover:bg-surface-2 hover:text-foreground"
          >
            <Eraser className="h-3.5 w-3.5" />
          </button>
        </span>
      </div>
      <canvas
        ref={canvasRef}
        width={480}
        height={140}
        className="h-24 w-full cursor-crosshair touch-none rounded-lg border border-border bg-white"
        onPointerDown={(e) => {
          drawing.current = true;
          dirty.current = true;
          const ctx = canvasRef.current?.getContext("2d");
          const p = pos(e);
          ctx?.beginPath();
          ctx?.moveTo(p.x, p.y);
          (e.target as HTMLCanvasElement).setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (!drawing.current) return;
          const ctx = canvasRef.current?.getContext("2d");
          const p = pos(e);
          ctx?.lineTo(p.x, p.y);
          ctx?.stroke();
        }}
        onPointerUp={() => {
          drawing.current = false;
          commit();
        }}
        onPointerLeave={() => {
          if (drawing.current) {
            drawing.current = false;
            commit();
          }
        }}
      />
    </div>
  );
}
