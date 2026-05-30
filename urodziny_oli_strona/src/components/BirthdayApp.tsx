import { useEffect, useRef, useState } from "react";

type Stage = "intro" | "welcome" | "quiz1" | "quiz2" | "game" | "flappy" | "fanfare" | "finale";

const DANCE_MONKEY_URL = "/audio/dance-monkey.mp3";
const FANFARE_URL = "/audio/fanfare.mp3";
const RESPITE_URL = "/audio/respite.mp3";

export function BirthdayApp() {
  const [stage, setStage] = useState<Stage>("intro");
  const [muted, setMuted] = useState(false);

  const danceRef = useRef<HTMLAudioElement | null>(null);
  const fanfareRef = useRef<HTMLAudioElement | null>(null);
  const respiteRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (!danceRef.current) {
      const a = new Audio(DANCE_MONKEY_URL);
      a.loop = true;
      a.volume = 0.25;
      danceRef.current = a;
    }
    if (!fanfareRef.current) {
      const a = new Audio(FANFARE_URL);
      a.volume = 0.5;
      fanfareRef.current = a;
    }
    if (!respiteRef.current) {
      const a = new Audio(RESPITE_URL);
      a.loop = true;
      a.volume = 0.25;
      respiteRef.current = a;
    }
    return () => {
      danceRef.current?.pause();
      fanfareRef.current?.pause();
      respiteRef.current?.pause();
    };
  }, []);

  useEffect(() => {
    [danceRef, fanfareRef, respiteRef].forEach((r) => {
      if (r.current) r.current.muted = muted;
    });
  }, [muted]);

  const startSurprise = () => {
    danceRef.current?.play().catch(() => {});
    setStage("welcome");
  };

  const onGameComplete = async () => {
    setStage("fanfare");
    const dance = danceRef.current;
    if (dance) {
      // fade out
      const start = dance.volume;
      const steps = 10;
      for (let i = 1; i <= steps; i++) {
        await new Promise((r) => setTimeout(r, 60));
        dance.volume = Math.max(0, start * (1 - i / steps));
      }
      dance.pause();
      dance.currentTime = 0;
      dance.volume = 0.25;
    }
    try {
      const f = fanfareRef.current;
      if (f) {
        f.currentTime = 0;
        await f.play().catch(() => {});
      }
    } catch {}
    setTimeout(() => {
      respiteRef.current?.play().catch(() => {});
      setStage("finale");
    }, 2500);
  };

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-background text-foreground">
      <BackgroundGlow />

      <div className="relative z-10 flex min-h-screen flex-col items-center justify-center px-4 py-10">
        {stage === "intro" && <Intro onStart={startSurprise} />}
        {stage === "welcome" && <Welcome onNext={() => setStage("quiz1")} />}
        {stage === "quiz1" && (
          <Quiz
            title="Pytanie 1"
            question="Ile mam lat?"
            options={["17", "27", "37", "47"]}
            correctIndex={0}
            wrongMessage="Pomyśl jeszcze raz 😄"
            onCorrect={() => setStage("quiz2")}
          />
        )}
        {stage === "quiz2" && (
          <Quiz
            title="Pytanie 2"
            question="Ile się znamy?"
            options={["17", "27", "37", "47"]}
            correctIndex={0}
            wrongMessage="To chyba nie aż tyle 😂"
            onCorrect={() => setStage("game")}
          />
        )}
        {stage === "game" && <CatchGame onComplete={() => setStage("flappy")} />}
        {stage === "flappy" && <FlappyGame onComplete={onGameComplete} /> }
        {stage === "fanfare" && <FanfareScreen />}
        {stage === "finale" && <Finale />}
      </div>

      {stage !== "intro" && (
        <button
          onClick={() => setMuted((m) => !m)}
          aria-label={muted ? "Włącz muzykę" : "Wycisz muzykę"}
          className="fixed bottom-5 right-5 z-50 flex h-12 w-12 items-center justify-center rounded-full border border-gold bg-black/60 text-gold backdrop-blur-md transition hover:scale-110 hover:bg-black/80 shadow-gold"
        >
          {muted ? "🔇" : "🔊"}
        </button>
      )}
    </div>
  );
}

function BackgroundGlow() {
  return (
    <div className="pointer-events-none absolute inset-0 -z-0">
      <div className="absolute left-1/2 top-1/3 h-[60vmin] w-[60vmin] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(212,175,55,0.18),transparent_70%)] blur-2xl" />
      <div className="absolute bottom-0 right-0 h-[40vmin] w-[40vmin] rounded-full bg-[radial-gradient(circle,rgba(212,175,55,0.12),transparent_70%)] blur-3xl" />
    </div>
  );
}

function Intro({ onStart }: { onStart: () => void }) {
  return (
    <div className="fade-in flex flex-col items-center text-center">
      <p className="mb-3 text-sm uppercase tracking-[0.4em] text-gold">Niespodzianka</p>
      <h1 className="mb-10 text-5xl font-bold leading-tight text-gold sm:text-6xl md:text-7xl">
        Dla Oli
      </h1>
      <button
        onClick={onStart}
        className="pulse-gold rounded-full bg-gold px-8 py-4 text-base font-semibold text-primary-foreground transition hover:scale-105 sm:px-12 sm:py-5 sm:text-lg"
      >
        Kliknij, aby rozpocząć niespodziankę
      </button>
      <p className="mt-6 text-xs text-muted-foreground">Włącz dźwięk dla pełnego efektu 🎵</p>
    </div>
  );
}

function Welcome({ onNext }: { onNext: () => void }) {
  return (
    <div className="fade-in-up flex max-w-2xl flex-col items-center text-center">
      <h1 className="mb-8 text-3xl font-bold leading-tight text-gold sm:text-5xl md:text-6xl">
        🎉 Wszystkiego najlepszego Ola! 🎉
      </h1>
      <p className="mb-10 text-lg text-muted-foreground sm:text-xl">
        Dzisiaj kończysz 18 lat, ale zanim zobaczysz prezent, musisz przejść małe wyzwanie.
      </p>
      <button
        onClick={onNext}
        className="pulse-gold rounded-full bg-gold px-10 py-4 text-lg font-semibold text-primary-foreground transition hover:scale-105"
      >
        Zaczynam
      </button>
    </div>
  );
}

function Quiz({
  title,
  question,
  options,
  correctIndex,
  wrongMessage,
  onCorrect,
}: {
  title: string;
  question: string;
  options: string[];
  correctIndex: number;
  wrongMessage: string;
  onCorrect: () => void;
}) {
  const [feedback, setFeedback] = useState<"correct" | "wrong" | null>(null);

  const handle = (i: number) => {
    if (feedback === "correct") return;
    if (i === correctIndex) {
      setFeedback("correct");
      setTimeout(onCorrect, 1400);
    } else {
      setFeedback("wrong");
      setTimeout(() => setFeedback(null), 1600);
    }
  };

  return (
    <div className="fade-in-up flex w-full max-w-xl flex-col items-center text-center">
      <p className="mb-3 text-xs uppercase tracking-[0.4em] text-gold">{title}</p>
      <h2 className="mb-10 text-3xl font-semibold text-foreground sm:text-4xl">{question}</h2>
      <div className="grid w-full grid-cols-1 gap-3 sm:grid-cols-2">
        {options.map((opt, i) => (
          <button
            key={i}
            onClick={() => handle(i)}
            disabled={feedback === "correct"}
            className="group rounded-xl border border-gold/40 bg-card/60 px-6 py-5 text-lg font-medium text-foreground backdrop-blur transition hover:border-gold hover:bg-card hover:shadow-gold disabled:opacity-60"
          >
            <span className="mr-2 text-gold">{String.fromCharCode(65 + i)})</span>
            {opt}
          </button>
        ))}
      </div>
      <div className="mt-8 h-8">
        {feedback === "correct" && (
          <p className="pop-in text-2xl font-bold text-gold glow-gold">✨ Brawo! ✨</p>
        )}
        {feedback === "wrong" && (
          <p className="fade-in text-lg text-muted-foreground">{wrongMessage}</p>
        )}
      </div>
    </div>
  );
}

type Gift = { id: number; x: number; y: number; speed: number; rot: number };

function CatchGame({ onComplete }: { onComplete: () => void }) {
  const TARGET = 10;
  const MAX_MISSES = 3;
  const DURATION = 25;
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [size, setSize] = useState({ w: 360, h: 520 });
  const [boxX, setBoxX] = useState(180);
  const boxXRef = useRef(180);
  const [gifts, setGifts] = useState<Gift[]>([]);
  const giftsRef = useRef<Gift[]>([]);
  const [score, setScore] = useState(0);
  const scoreRef = useRef(0);
  const [misses, setMisses] = useState(0);
  const missesRef = useRef(0);
  const [time, setTime] = useState(DURATION);
  const [done, setDone] = useState(false);
  const doneRef = useRef(false);
  const lastSpawn = useRef(0);
  const nextId = useRef(1);

  const BOX_W = 90;
  const BOX_H = 60;
  const GIFT_SIZE = 38;

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const update = () => {
      const r = el.getBoundingClientRect();
      setSize({ w: r.width, h: r.height });
      boxXRef.current = r.width / 2;
      setBoxX(r.width / 2);
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const movePointer = (clientX: number) => {
    const el = containerRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const x = Math.max(BOX_W / 2, Math.min(r.width - BOX_W / 2, clientX - r.left));
    boxXRef.current = x;
    setBoxX(x);
  };

  const finish = () => {
    if (doneRef.current) return;
    doneRef.current = true;
    setDone(true);
    if (scoreRef.current >= TARGET && missesRef.current <= MAX_MISSES) {
      setTimeout(onComplete, 1200);
    }
  };

  // countdown
  useEffect(() => {
    if (done) return;
    const t = setInterval(() => {
      setTime((s) => {
        if (s <= 1) {
          clearInterval(t);
          finish();
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [done]);

  // game loop
  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(50, now - last);
      last = now;
      if (!doneRef.current) {
        // spawn
        if (now - lastSpawn.current > 600) {
          lastSpawn.current = now;
          giftsRef.current = [
            ...giftsRef.current,
            {
              id: nextId.current++,
              x: Math.random() * (size.w - GIFT_SIZE) + GIFT_SIZE / 2,
              y: -GIFT_SIZE,
              speed: 0.2 + Math.random() * 0.18,
              rot: Math.random() * 360,
            },
          ];
        }

        const boxTop = size.h - BOX_H - 12;
        const next: Gift[] = [];
        for (const g of giftsRef.current) {
          const ny = g.y + g.speed * dt;
          if (
            ny + GIFT_SIZE / 2 >= boxTop &&
            ny - GIFT_SIZE / 2 <= boxTop + BOX_H &&
            Math.abs(g.x - boxXRef.current) < BOX_W / 2
          ) {
            scoreRef.current += 1;
            setScore(scoreRef.current);
            if (scoreRef.current >= TARGET) {
              finish();
            }
            continue;
          }
          if (ny > size.h + GIFT_SIZE) {
            missesRef.current += 1;
            setMisses(missesRef.current);
            if (missesRef.current > MAX_MISSES) {
              finish();
            }
            continue;
          }
          next.push({ ...g, y: ny, rot: g.rot + dt * 0.15 });
        }
        giftsRef.current = next;
        setGifts([...next]);
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [size.w, size.h]);

  const success = done && scoreRef.current >= TARGET && missesRef.current <= MAX_MISSES;
  const failed = done && !success;

  const retry = () => {
    scoreRef.current = 0;
    giftsRef.current = [];
    missesRef.current = 0;
    doneRef.current = false;
    setScore(0);
    setMisses(0);
    setGifts([]);
    setTime(DURATION);
    setDone(false);
  };

  return (
    <div className="fade-in-up flex w-full max-w-md flex-col items-center">
      <p className="mb-3 text-xs uppercase tracking-[0.4em] text-gold">Etap 2 · Złap prezent</p>
      <div className="mb-4 flex w-full items-center justify-between text-sm sm:text-base">
        <span className="text-gold">🎁 {score} / {TARGET}</span>
        <span className="text-destructive">❌ {misses} / {MAX_MISSES}</span>
        <span className="text-muted-foreground">⏱ {time}s</span>
      </div>
      <div
        ref={containerRef}
        onMouseMove={(e) => movePointer(e.clientX)}
        onTouchMove={(e) => {
          if (e.touches[0]) movePointer(e.touches[0].clientX);
        }}
        onTouchStart={(e) => {
          if (e.touches[0]) movePointer(e.touches[0].clientX);
        }}
        className="relative h-[60vh] max-h-[600px] w-full touch-none overflow-hidden rounded-2xl border border-gold/40 bg-card/40 shadow-gold backdrop-blur"
        style={{ minHeight: 420 }}
      >
        {gifts.map((g) => (
          <div
            key={g.id}
            className="absolute glow-gold select-none"
            style={{
              left: g.x - GIFT_SIZE / 2,
              top: g.y - GIFT_SIZE / 2,
              width: GIFT_SIZE,
              height: GIFT_SIZE,
              fontSize: GIFT_SIZE,
              lineHeight: 1,
              transform: `rotate(${g.rot}deg)`,
            }}
          >
            🎁
          </div>
        ))}

        <div
          className="absolute rounded-md bg-gold shadow-gold transition-[left] duration-75"
          style={{
            left: boxX - BOX_W / 2,
            bottom: 12,
            width: BOX_W,
            height: BOX_H,
          }}
        >
          <div className="flex h-full w-full items-center justify-center text-2xl">🎀</div>
        </div>

        {success && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/70 backdrop-blur-sm">
            <h2 className="pop-in text-center text-4xl font-bold text-gold glow-gold sm:text-5xl">
              Misja ukończona!
            </h2>
          </div>
        )}
        {failed && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-black/70 backdrop-blur-sm px-4">
            <p className="text-center text-xl text-foreground sm:text-2xl">
              {missesRef.current > MAX_MISSES
                ? `Przepuściłaś za dużo prezentów 😢 (${scoreRef.current}/${TARGET})`
                : `Złapałaś ${scoreRef.current}/${TARGET}`}
            </p>
            <button
              onClick={retry}
              className="rounded-full bg-gold px-8 py-3 font-semibold text-primary-foreground hover:scale-105 transition"
            >
              Spróbuj jeszcze raz
            </button>
          </div>
        )}
      </div>
      <p className="mt-4 text-center text-xs text-muted-foreground">
        Steruj myszką lub palcem 👆 · Nie przepuść więcej niż {MAX_MISSES} prezenty!
      </p>
    </div>
  );
}

type Pipe = { id: number; x: number; gapY: number; passed: boolean };

function FlappyGame({ onComplete }: { onComplete: () => void }) {
  const TARGET = 10;
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [size, setSize] = useState({ w: 360, h: 520 });
  const sizeRef = useRef({ w: 360, h: 520 });
  const [started, setStarted] = useState(false);
  const startedRef = useRef(false);
  const [done, setDone] = useState(false);
  const doneRef = useRef(false);
  const [score, setScore] = useState(0);
  const scoreRef = useRef(0);

  const birdY = useRef(200);
  const birdV = useRef(0);
  const [, force] = useState(0);
  const pipesRef = useRef<Pipe[]>([]);
  const lastSpawn = useRef(0);
  const nextId = useRef(1);

  const BIRD_X = 70;
  const BIRD_R = 18;
  const PIPE_W = 64;
  const GAP = 170;
  const GRAVITY = 0.0016;
  const FLAP = -0.62;
  const PIPE_SPEED = 0.18;
  const PIPE_INTERVAL = 1500;

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const update = () => {
      const r = el.getBoundingClientRect();
      sizeRef.current = { w: r.width, h: r.height };
      setSize({ w: r.width, h: r.height });
      if (!startedRef.current) birdY.current = r.height / 2;
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const flap = () => {
    if (doneRef.current) return;
    if (!startedRef.current) {
      startedRef.current = true;
      setStarted(true);
    }
    birdV.current = FLAP;
  };

  const finish = (won: boolean) => {
    if (doneRef.current) return;
    doneRef.current = true;
    setDone(true);
    if (won) setTimeout(onComplete, 1200);
  };

  const retry = () => {
    pipesRef.current = [];
    scoreRef.current = 0;
    birdY.current = sizeRef.current.h / 2;
    birdV.current = 0;
    startedRef.current = false;
    doneRef.current = false;
    lastSpawn.current = 0;
    setScore(0);
    setStarted(false);
    setDone(false);
  };

  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(40, now - last);
      last = now;
      const { w, h } = sizeRef.current;

      if (startedRef.current && !doneRef.current) {
        birdV.current += GRAVITY * dt;
        birdY.current += birdV.current * dt;

        if (now - lastSpawn.current > PIPE_INTERVAL) {
          lastSpawn.current = now;
          const margin = 60;
          const gapY = margin + Math.random() * (h - GAP - margin * 2);
          pipesRef.current = [
            ...pipesRef.current,
            { id: nextId.current++, x: w + PIPE_W, gapY, passed: false },
          ];
        }

        const nextPipes: Pipe[] = [];
        for (const p of pipesRef.current) {
          const nx = p.x - PIPE_SPEED * dt;
          // scoring
          let passed = p.passed;
          if (!passed && nx + PIPE_W < BIRD_X) {
            passed = true;
            scoreRef.current += 1;
            setScore(scoreRef.current);
            if (scoreRef.current >= TARGET) {
              finish(true);
            }
          }
          // collision
          const inX = BIRD_X + BIRD_R > nx && BIRD_X - BIRD_R < nx + PIPE_W;
          const aboveCourse = birdY.current + BIRD_R < 0;
          if (inX && !aboveCourse) {
            const top = p.gapY;
            const bot = p.gapY + GAP;
            if (birdY.current - BIRD_R < top || birdY.current + BIRD_R > bot) {
              finish(false);
            }
          }
          if (nx + PIPE_W > -10) nextPipes.push({ ...p, x: nx, passed });
        }
        pipesRef.current = nextPipes;

        if (birdY.current + BIRD_R > h) {
          finish(false);
        }
      }
      force((n) => (n + 1) % 1000000);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  const success = done && scoreRef.current >= TARGET;
  const failed = done && !success;

  return (
    <div className="fade-in-up flex w-full max-w-md flex-col items-center">
      <p className="mb-3 text-xs uppercase tracking-[0.4em] text-gold">Etap 3 · Złoty lot</p>
      <div className="mb-4 flex w-full items-center justify-between text-sm sm:text-base">
        <span className="text-gold">⭐ {score} / {TARGET}</span>
      </div>
      <div
        ref={containerRef}
        onMouseDown={(e) => {
          e.preventDefault();
          flap();
        }}
        onTouchStart={(e) => {
          e.preventDefault();
          flap();
        }}
        className="relative h-[65vh] max-h-[640px] w-full touch-none overflow-hidden rounded-2xl border border-gold/40 bg-gradient-to-b from-black via-[#0a0a0a] to-[#1a1408] shadow-gold backdrop-blur cursor-pointer select-none"
        style={{ minHeight: 460 }}
      >
        {pipesRef.current.map((p) => (
          <div key={p.id}>
            <div
              className="absolute bg-gold shadow-gold"
              style={{
                left: p.x,
                top: 0,
                width: PIPE_W,
                height: p.gapY,
                borderBottom: "4px solid #f4d77a",
              }}
            />
            <div
              className="absolute bg-gold shadow-gold"
              style={{
                left: p.x,
                top: p.gapY + GAP,
                width: PIPE_W,
                height: size.h - (p.gapY + GAP),
                borderTop: "4px solid #f4d77a",
              }}
            />
          </div>
        ))}

        <div
          className="absolute glow-gold flex items-center justify-center"
          style={{
            left: BIRD_X - BIRD_R,
            top: birdY.current - BIRD_R,
            width: BIRD_R * 2,
            height: BIRD_R * 2,
            fontSize: BIRD_R * 2,
            lineHeight: 1,
            transform: `rotate(${Math.max(-30, Math.min(60, birdV.current * 50))}deg)`,
            transition: "transform 80ms linear",
          }}
        >
          🐤
        </div>

        {!started && !done && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black/60 backdrop-blur-sm text-center px-6">
            <h3 className="text-2xl font-bold text-gold sm:text-3xl">Klikaj / dotykaj, aby latać</h3>
            <p className="text-muted-foreground">Zdobądź {TARGET} punktów ⭐</p>
          </div>
        )}

        {success && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/70 backdrop-blur-sm">
            <h2 className="pop-in text-center text-4xl font-bold text-gold glow-gold sm:text-5xl">
              Misja ukończona!
            </h2>
          </div>
        )}
        {failed && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-black/70 backdrop-blur-sm px-4">
            <p className="text-center text-xl text-foreground sm:text-2xl">
              Wynik: {scoreRef.current} / {TARGET}
            </p>
            <button
              onClick={(e) => {
                e.stopPropagation();
                retry();
              }}
              onMouseDown={(e) => e.stopPropagation()}
              onTouchStart={(e) => e.stopPropagation()}
              className="rounded-full bg-gold px-8 py-3 font-semibold text-primary-foreground hover:scale-105 transition"
            >
              Spróbuj jeszcze raz
            </button>
          </div>
        )}
      </div>
      <p className="mt-4 text-center text-xs text-muted-foreground">
        Klikaj myszką lub dotykaj ekranu 👆
      </p>
    </div>
  );
}


function FanfareScreen() {
  return (
    <div className="fade-in flex flex-col items-center text-center">
      <div className="mb-6 text-7xl">🎺</div>
      <h2 className="text-3xl font-bold text-gold glow-gold sm:text-5xl">Fanfary!</h2>
    </div>
  );
}

function Finale() {
  return (
    <div className="fade-in relative flex w-full max-w-3xl flex-col items-center">
      <Confetti />
      <div className="pop-in shadow-gold relative z-10 w-full overflow-hidden rounded-3xl border-2 border-gold bg-card/80 p-6 backdrop-blur-md sm:p-10">
        <div className="text-center">
          <h1 className="mb-6 text-4xl font-bold text-gold sm:text-6xl">🎂 18 URODZINY 🎂</h1>
          <div className="mx-auto mb-8 h-px w-32 bg-gold" />
          <div className="space-y-4 text-left text-base leading-relaxed text-foreground sm:text-lg">
            <p>Ola,</p>
            <p>
              z okazji Twoich 18. urodzin życzę Ci mnóstwa szczęścia, zdrowia, spełnienia marzeń,
              niezapomnianych przygód, sukcesów i samych dobrych ludzi wokół.
            </p>
            <p>
              Niech ten nowy etap życia będzie pełen pięknych wspomnień, odwagi do realizowania
              swoich planów i powodów do uśmiechu każdego dnia. Najprawdopodobniej za dużo się nie
              zmieni ale to się jeszcze okaże!
            </p>
            <p className="text-center text-2xl font-semibold text-gold">Sto lat! ❤️</p>
          </div>

          <div className="pulse-gold mt-10 rounded-2xl border-2 border-dashed border-gold bg-black/50 p-6 sm:p-8">
            <p className="mb-2 text-xs uppercase tracking-[0.4em] text-gold">━━━━━━━━━━━━━━━━━━━</p>
            <h3 className="my-3 text-2xl font-bold text-gold sm:text-3xl">🎁 PREZENT SPECJALNY 🎁</h3>
            <p className="my-4 text-6xl font-black text-gold glow-gold sm:text-7xl">-100%</p>
            <p className="text-base text-foreground sm:text-lg">
              na wykonanie dowolnej strony internetowej
            </p>
            <p className="mt-3 text-sm text-muted-foreground">Wyłącznie dla Ciebie</p>
            <p className="text-sm text-muted-foreground">Kupon ważny bezterminowo</p>
            <p className="mt-2 text-xs uppercase tracking-[0.4em] text-gold">━━━━━━━━━━━━━━━━━━━</p>
          </div>

          <div className="mt-10 text-right">
            <p className="text-muted-foreground">Z najlepszymi życzeniami,</p>
            <p className="mt-1 text-2xl font-semibold text-gold">Bysiu ❤️</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function Confetti() {
  const pieces = Array.from({ length: 80 });
  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      {pieces.map((_, i) => {
        const left = Math.random() * 100;
        const delay = Math.random() * 6;
        const dur = 4 + Math.random() * 5;
        const size = 6 + Math.random() * 10;
        const shapes = ["✦", "✧", "★", "●", "◆"];
        const shape = shapes[i % shapes.length];
        return (
          <span
            key={i}
            className="absolute text-gold glow-gold"
            style={{
              left: `${left}%`,
              top: `-10vh`,
              fontSize: size + 8,
              animation: `confettiFall ${dur}s linear ${delay}s infinite`,
            }}
          >
            {shape}
          </span>
        );
      })}
    </div>
  );
}
