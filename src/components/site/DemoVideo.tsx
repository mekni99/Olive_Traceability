import { useRef, useState } from "react";
import { BadgeCheck, Fingerprint, Volume2, VolumeX } from "lucide-react";
import { Reveal } from "@/components/site/Reveal";

const FLOATERS = [
  {
    icon: BadgeCheck,
    label: "EU 2018/848",
    sub: "organic compliant",
    className: "-left-8 top-8 lg:-left-16",
    delay: "0s",
  },
  {
    icon: Fingerprint,
    label: "SHA-256 sealed",
    sub: "tamper-evident",
    className: "-right-6 top-1/3 lg:-right-14",
    delay: "1.2s",
  },
  {
    icon: Volume2,
    label: "Live demo",
    sub: "2 min walkthrough",
    className: "-bottom-6 left-10 lg:-left-4",
    delay: "2.1s",
  },
] as const;

export function DemoVideo() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [muted, setMuted] = useState(true);

  const toggleSound = () => {
    const v = videoRef.current;
    if (!v) return;
    const next = !muted;
    v.muted = next ? false : true;
    setMuted(!next);
    if (!next) void v.play();
  };

  return (
    <section className="relative overflow-hidden border-y border-border bg-surface-2/50">
      <div className="absolute -right-40 top-0 h-[480px] w-[480px] rounded-full bg-gold/10 blur-[120px]" />
      <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-6 py-24 lg:grid-cols-[1fr_1.15fr]">
        {/* copy */}
        <Reveal>
          <p className="eyebrow">Platform demo</p>
          <h2 className="mt-4 text-4xl leading-[1.05] md:text-6xl">
            One workspace.
            <br />
            <em className="text-gold-gradient not-italic">Every record.</em>
          </h2>
          <p className="mt-6 max-w-md text-base text-muted-foreground">
            From olive reception to export manifest — watch how ISQL BIO runs its whole traceability
            chain in a single audited workspace.
          </p>
          <ul className="mt-8 space-y-3">
            {[
              "Live records across steps 03 → 10",
              "Annex documents & lab analyses",
              "Public passport verification",
            ].map((t) => (
              <li key={t} className="flex items-center gap-3 text-sm">
                <span className="grid h-5 w-5 place-items-center rounded-full bg-gold-gradient text-ink">
                  <BadgeCheck className="h-3 w-3" />
                </span>
                {t}
              </li>
            ))}
          </ul>
        </Reveal>

        {/* tilted laptop */}
        <Reveal delay={150} className="relative [perspective:1400px]">
          {/* floaters */}
          {FLOATERS.map((f) => (
            <div
              key={f.label}
              className={`animate-floaty absolute z-10 hidden items-center gap-2.5 rounded-2xl border border-border bg-card/90 px-3.5 py-2.5 shadow-card backdrop-blur-md sm:flex ${f.className}`}
              style={{ animationDelay: f.delay }}
            >
              <span className="grid h-7 w-7 place-items-center rounded-lg bg-accent text-accent-foreground">
                <f.icon className="h-3.5 w-3.5" />
              </span>
              <span>
                <span className="block text-xs font-semibold leading-tight">{f.label}</span>
                <span className="block text-[10px] text-muted-foreground">{f.sub}</span>
              </span>
            </div>
          ))}

          {/* device */}
          <div className="relative mx-auto w-[min(92vw,720px)] [transform:rotateX(6deg)_rotateY(-14deg)_rotateZ(1.5deg)] transition-transform duration-700 hover:[transform:rotateX(2deg)_rotateY(-8deg)_rotateZ(0deg)]">
            {/* screen bezel */}
            <div className="rounded-t-2xl border border-zinc-700/70 bg-gradient-to-b from-zinc-700 via-zinc-800 to-zinc-900 p-2 shadow-[0_50px_100px_-30px_oklch(0.18_0.05_160/60%)]">
              <div className="relative aspect-video overflow-hidden rounded-lg bg-olive-950 ring-1 ring-black/70">
                <video
                  ref={videoRef}
                  src="/demo.mp4"
                  autoPlay
                  muted={muted}
                  loop
                  playsInline
                  preload="metadata"
                  className="h-full w-full object-cover"
                  aria-label="Demo video of the Veritrace workspace"
                />
                {/* click-to-unmute overlay hint */}
                <button
                  onClick={toggleSound}
                  className="absolute bottom-3 right-3 flex items-center gap-1.5 rounded-full bg-ink/70 px-3 py-1.5 font-mono text-[10px] uppercase tracking-wider text-cream backdrop-blur transition hover:bg-ink/90"
                >
                  {muted ? (
                    <>
                      <VolumeX className="h-3 w-3" /> Sound off
                    </>
                  ) : (
                    <>
                      <Volume2 className="h-3 w-3" /> Sound on
                    </>
                  )}
                </button>
              </div>
              {/* webcam dot */}
              <div className="mx-auto mt-2 h-1 w-14 rounded-full bg-zinc-600/80" />
            </div>
            {/* keyboard deck */}
            <div className="relative h-9 rounded-b-2xl border border-t-0 border-zinc-700/70 bg-gradient-to-b from-zinc-600 to-zinc-800 shadow-[0_30px_60px_-20px_oklch(0.15_0.05_160/50%)]">
              <div className="mx-auto mt-2 h-1.5 w-3/5 rounded-full bg-zinc-500/50" />
              <div className="absolute inset-x-0 top-0 h-px bg-gold/30" />
            </div>
            {/* floor shadow */}
            <div className="mx-auto -mt-2 h-6 w-[80%] rounded-[100%] bg-olive-950/25 blur-xl" />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
