"use client";

const rnd = (n: number) => {
  const x = Math.sin(n * 127.1) * 43758.5453;
  return x - Math.floor(x);
};

const STARS = Array.from({ length: 36 }, (_, i) => ({
  left: rnd(i + 1) * 100,
  top: rnd(i + 50) * 38,
  size: rnd(i + 90) > 0.8 ? 3 : 2,
  delay: rnd(i + 130) * 6,
  dur: 2.5 + rnd(i + 170) * 4,
}));

const FLIES = Array.from({ length: 9 }, (_, i) => ({
  left: 2 + rnd(i + 210) * 34,
  top: 62 + rnd(i + 250) * 30,
  fx: (rnd(i + 290) - 0.5) * 70,
  fy: -20 - rnd(i + 330) * 50,
  delay: rnd(i + 370) * 8,
  dur: 7 + rnd(i + 410) * 6,
}));

export function NightScene({ animate }: { animate: boolean }) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <div
        className="absolute rounded-full"
        style={{
          left: "35.5%", top: "25%", width: "9vw", height: "9vw", transform: "translate(-50%,-50%)",
          background: "radial-gradient(circle, rgba(255,244,214,0.45), rgba(255,244,214,0) 70%)",
          animation: animate ? "night-moon 6s ease-in-out infinite" : undefined,
        }}
      />
      {animate && STARS.map((s, i) => (
        <span
          key={i}
          className="absolute rounded-full bg-[#fff8dc]"
          style={{
            left: `${s.left}%`, top: `${s.top}%`, width: s.size, height: s.size,
            animation: `night-twinkle ${s.dur}s ease-in-out ${s.delay}s infinite`,
          }}
        />
      ))}
      {animate && (
        <>
          <span
            className="absolute h-0.5 w-20 rounded-full"
            style={{
              left: "88%", top: "6%", background: "linear-gradient(90deg, rgba(255,255,255,0), #fff)",
              animation: "night-shoot 14s linear 3s infinite",
            }}
          />
          <span
            className="absolute h-0.5 w-14 rounded-full"
            style={{
              left: "72%", top: "18%", background: "linear-gradient(90deg, rgba(255,255,255,0), #fff)",
              animation: "night-shoot 19s linear 9s infinite",
            }}
          />
          {FLIES.map((f, i) => (
            <span
              key={i}
              className="absolute h-1 w-1 rounded-full bg-[#fabd2f]"
              style={{
                left: `${f.left}%`, top: `${f.top}%`, boxShadow: "0 0 6px 2px rgba(250,189,47,0.7)",
                ["--fx" as string]: `${f.fx}px`, ["--fy" as string]: `${f.fy}px`,
                animation: `night-firefly ${f.dur}s ease-in-out ${f.delay}s infinite`,
              }}
            />
          ))}
        </>
      )}
    </div>
  );
}
