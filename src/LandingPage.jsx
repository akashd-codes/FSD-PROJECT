import { useState, useEffect, useRef } from "react";
import {
  motion,
  AnimatePresence,
  useScroll,
  useSpring,
  useMotionValue,
  useMotionTemplate,
  useTransform,
  useInView,
  MotionConfig,
  animate,
} from "framer-motion";
import {
  Code2, Menu, X, ArrowRight, Play, Sparkles,
  Bug, Brain, Zap, ShieldCheck, FlaskConical,
  Terminal, CheckCircle2, ChevronRight,
  Cpu, WandSparkles, Check, Gauge, ArrowUp,
} from "lucide-react";

/* -------------------------------------------------------------------------- */
/*  DATA                                                                      */
/* -------------------------------------------------------------------------- */

const features = [
  { icon: Code2, title: "AI Code Generation", description: "Turn plain English instructions into clean, structured code in seconds.", color: "blue" },
  { icon: Bug, title: "Intelligent Debugging", description: "Find bugs, understand errors and get intelligent fixes instantly.", color: "lime" },
  { icon: Brain, title: "Code Explanation", description: "Understand complex programming logic with simple explanations.", color: "blue" },
  { icon: Zap, title: "Code Optimization", description: "Improve performance, readability and overall code quality.", color: "lime" },
  { icon: FlaskConical, title: "Test Generation", description: "Generate meaningful test cases, including edge cases.", color: "blue" },
  { icon: ShieldCheck, title: "Code Review", description: "Discover potential vulnerabilities and improve coding standards.", color: "lime" },
];

const steps = [
  { number: "01", title: "Describe your idea", description: "Tell CodePilot what you want to build using natural language." },
  { number: "02", title: "Generate your code", description: "Get structured code inside your intelligent development workspace." },
  { number: "03", title: "Run and debug", description: "Execute your code, identify errors and apply intelligent fixes." },
  { number: "04", title: "Build with confidence", description: "Optimize, test and improve your applications." },
];

const technologies = ["React.js", "Python", "JavaScript", "Monaco Editor", "Gemini AI", "Docker"];

// Edit these to match your real numbers.
const stats = [
  { value: 6, suffix: "", label: "AI-powered tools" },
  { value: 10, suffix: "+", label: "Languages supported" },
  { value: 24, suffix: "/7", label: "Always-on assistant" },
  { value: 3, suffix: "x", label: "Faster debugging" },
];

const codeSegments = [
  { t: "def ", c: "text-[#A87B0A]" },
  { t: "greet", c: "text-[#8A6508]" },
  { t: "(name):\n", c: "text-[#4A3F28]" },
  { t: "    message = ", c: "text-[#4A3F28]" },
  { t: '"Hello, "', c: "text-[#2F7D5B]" },
  { t: " + name\n", c: "text-[#4A3F28]" },
  { t: "    return ", c: "text-[#A87B0A]" },
  { t: "message\n\n", c: "text-[#4A3F28]" },
  { t: "print", c: "text-[#8A6508]" },
  { t: "(greet(", c: "text-[#4A3F28]" },
  { t: '"Developer"', c: "text-[#2F7D5B]" },
  { t: "))", c: "text-[#4A3F28]" },
];
const codeTotal = codeSegments.reduce((a, s) => a + s.t.length, 0);

const fadeUp = { hidden: { opacity: 0, y: 30 }, visible: { opacity: 1, y: 0 } };
const stagger = { hidden: { opacity: 0 }, visible: { opacity: 1, transition: { staggerChildren: 0.12 } } };

// Deterministic particles (no hydration mismatch)
const particles = Array.from({ length: 28 }, (_, i) => ({
  left: (i * 37 + 11) % 100,
  top: (i * 53 + 7) % 100,
  size: 2 + ((i * 7) % 3),
  delay: (i % 9) * 0.7,
  duration: 6 + ((i * 5) % 8),
  lime: i % 4 === 0,
}));

/* -------------------------------------------------------------------------- */
/*  GLOBAL STYLES (keyframes + helpers)                                       */
/* -------------------------------------------------------------------------- */

function GlobalStyles() {
  return (
    <style>{`
      html { scroll-behavior: smooth; }
      ::selection { background: #F3D675; color: #241C0C; }

      @keyframes aurora-1 { 0%,100% { transform: translate(0,0) scale(1); } 50% { transform: translate(80px,60px) scale(1.2); } }
      @keyframes aurora-2 { 0%,100% { transform: translate(0,0) scale(1); } 50% { transform: translate(-90px,40px) scale(1.15); } }
      @keyframes aurora-3 { 0%,100% { transform: translate(-50%,0) scale(1); } 50% { transform: translate(-45%,-50px) scale(1.25); } }
      @keyframes gradient-pan { 0% { background-position: 0% 50%; } 100% { background-position: 200% 50%; } }
      @keyframes float-y { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-14px); } }
      @keyframes marquee { from { transform: translateX(0); } to { transform: translateX(-50%); } }
      @keyframes blink { 0%,50% { opacity: 1; } 50.01%,100% { opacity: 0; } }
      @keyframes spin-slow { to { transform: rotate(360deg); } }
      @keyframes ping-soft { 0% { transform: scale(1); opacity: .7; } 100% { transform: scale(2.4); opacity: 0; } }
      @keyframes twinkle { 0%,100% { opacity: .15; transform: translateY(0); } 50% { opacity: .9; transform: translateY(-18px); } }
      @keyframes grid-drift { to { background-position: 0 56px; } }
      @keyframes shine { to { transform: translateX(250%) skewX(-20deg); } }
      @keyframes dash { to { stroke-dashoffset: 0; } }

      .anim-aurora-1 { animation: aurora-1 16s ease-in-out infinite; }
      .anim-aurora-2 { animation: aurora-2 20s ease-in-out infinite; }
      .anim-aurora-3 { animation: aurora-3 18s ease-in-out infinite; }
      .anim-gradient { background-size: 200% auto; animation: gradient-pan 5s linear infinite; }
      .anim-float { animation: float-y 6s ease-in-out infinite; }
      .anim-marquee { animation: marquee 28s linear infinite; }
      .marquee-wrap:hover .anim-marquee { animation-play-state: paused; }
      .anim-blink { animation: blink 1s steps(1) infinite; }
      .anim-spin-slow { animation: spin-slow 7s linear infinite; }
      .anim-ping-soft { animation: ping-soft 2s ease-out infinite; }
      .anim-twinkle { animation: twinkle var(--d, 8s) ease-in-out var(--delay, 0s) infinite; }

      .bg-grid {
        background-image:
          linear-gradient(to right, rgba(184,134,11,.10) 1px, transparent 1px),
          linear-gradient(to bottom, rgba(184,134,11,.10) 1px, transparent 1px);
        background-size: 56px 56px;
        animation: grid-drift 6s linear infinite;
      }
      .grid-mask { mask-image: radial-gradient(ellipse 70% 60% at 50% 35%, #000 30%, transparent 75%); -webkit-mask-image: radial-gradient(ellipse 70% 60% at 50% 35%, #000 30%, transparent 75%); }

      .btn-shine { position: relative; overflow: hidden; }
      .btn-shine::after {
        content: ""; position: absolute; top: 0; left: -60%; width: 40%; height: 100%;
        background: linear-gradient(90deg, transparent, rgba(255,255,255,.75), transparent);
        transform: skewX(-20deg);
      }
      .btn-shine:hover::after { animation: shine .9s ease; }

      .noise {
        background-image: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='120' height='120'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.8' numOctaves='2'/></filter><rect width='100%' height='100%' filter='url(%23n)' opacity='.5'/></svg>");
        opacity: .035; mix-blend-mode: multiply;
      }

      .gold-text { background-image: linear-gradient(90deg, #8A6508, #C9A227, #E8C65A, #A87B0A, #8A6508); }
      .gold-btn { background: linear-gradient(110deg, #D4AF37, #F9E79F 30%, #D4AF37 55%, #C59B27 75%, #D4AF37); background-size: 250% auto; animation: gradient-pan 4s linear infinite; }

      @keyframes rise { 0% { transform: translate(0,0) rotate(0); opacity: 0; } 15% { opacity: .9; } 100% { transform: translate(30px,-220px) rotate(220deg); opacity: 0; } }
      @keyframes sweep { 0%,70% { transform: translateX(-150%) skewX(-20deg); } 100% { transform: translateX(450%) skewX(-20deg); } }
      @keyframes glow-pulse { 0%,100% { box-shadow: 0 0 0 0 rgba(212,175,55,.45); } 50% { box-shadow: 0 0 0 12px rgba(212,175,55,0); } }
      @keyframes marquee-rev { from { transform: translateX(-50%); } to { transform: translateX(0); } }
      @keyframes travel { 0% { left: 0%; opacity: 0; } 10%,90% { opacity: 1; } 100% { left: 100%; opacity: 0; } }

      .anim-rise { animation: rise var(--d, 8s) ease-in var(--delay, 0s) infinite; opacity: 0; }
      .anim-glow { animation: glow-pulse 2.4s ease-in-out infinite; }
      .anim-marquee-rev { animation: marquee-rev 34s linear infinite; }
      .marquee-wrap:hover .anim-marquee-rev { animation-play-state: paused; }
      .anim-travel { animation: travel 3.5s ease-in-out infinite; }
      .card-sweep::after { content: ""; position: absolute; top: 0; left: 0; width: 30%; height: 100%; pointer-events: none;
        background: linear-gradient(90deg, transparent, rgba(244,214,117,.28), transparent);
        transform: translateX(-150%) skewX(-20deg); animation: sweep 6s ease-in-out var(--delay, 0s) infinite; }

      @media (prefers-reduced-motion: reduce) {
        *, *::before, *::after { animation-duration: .01ms !important; animation-iteration-count: 1 !important; transition-duration: .01ms !important; }
      }
    `}</style>
  );
}

/* -------------------------------------------------------------------------- */
/*  SMALL PIECES                                                              */
/* -------------------------------------------------------------------------- */

function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 24, mass: 0.3 });
  return (
    <motion.div
      style={{ scaleX }}
      className="fixed left-0 top-0 z-[60] h-[3px] w-full origin-left bg-gradient-to-r from-[#C9A227] via-[#E3C35A] to-[#D4A017]"
    />
  );
}

/* Soft gold ring that trails the mouse (desktop only) */
function CursorGlow() {
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const sx = useSpring(x, { stiffness: 250, damping: 25 });
  const sy = useSpring(y, { stiffness: 250, damping: 25 });
  useEffect(() => {
    const move = (e) => { x.set(e.clientX - 18); y.set(e.clientY - 18); };
    window.addEventListener("mousemove", move, { passive: true });
    return () => window.removeEventListener("mousemove", move);
  }, [x, y]);
  return (
    <motion.div
      aria-hidden="true"
      style={{ x: sx, y: sy }}
      className="pointer-events-none fixed left-0 top-0 z-[70] hidden h-9 w-9 rounded-full border border-[#C9A227]/70 bg-[#F3D675]/15 md:block"
    />
  );
}

/* Wrapper that pulls its child toward the cursor */
function Magnetic({ children }) {
  const x = useSpring(0, { stiffness: 180, damping: 14 });
  const y = useSpring(0, { stiffness: 180, damping: 14 });
  const onMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    x.set((e.clientX - r.left - r.width / 2) * 0.25);
    y.set((e.clientY - r.top - r.height / 2) * 0.35);
  };
  return (
    <motion.div onMouseMove={onMove} onMouseLeave={() => { x.set(0); y.set(0); }} style={{ x, y }} className="flex flex-col">
      {children}
    </motion.div>
  );
}

/* Gold sparkles floating upward */
function GoldDust({ count = 18 }) {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {Array.from({ length: count }, (_, i) => (
        <span
          key={i}
          className="anim-rise absolute text-[#D4AF37]"
          style={{
            left: `${(i * 41 + 5) % 100}%`,
            top: `${35 + ((i * 29) % 65)}%`,
            fontSize: 8 + ((i * 3) % 10),
            "--d": `${6 + (i % 6)}s`,
            "--delay": `${(i % 10) * 0.6}s`,
          }}
        >
          ✦
        </span>
      ))}
    </div>
  );
}

/* Concentric rings with orbiting gold dots */
function OrbitRings() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-[48%] -translate-x-1/2 -translate-y-1/2">
      {[520, 760, 1000].map((size, i) => (
        <motion.div
          key={size}
          className="absolute rounded-full border border-[#C9A227]/20"
          style={{ width: size, height: size, left: -size / 2, top: -size / 2 }}
          animate={{ rotate: i % 2 ? -360 : 360 }}
          transition={{ duration: 28 + i * 12, repeat: Infinity, ease: "linear" }}
        >
          <span className="absolute -top-1.5 left-1/2 h-3 w-3 rounded-full bg-gradient-to-br from-[#F9E79F] to-[#B8860B] shadow-[0_0_16px_#D4AF37]" />
        </motion.div>
      ))}
    </div>
  );
}

/* Headline words that flip in one by one */
function FlipWords({ text, delay = 0 }) {
  return text.split(" ").map((word, i) => (
    <motion.span
      key={i}
      className="mr-[0.25em] inline-block last:mr-0"
      initial={{ opacity: 0, y: 50, rotateX: -90 }}
      animate={{ opacity: 1, y: 0, rotateX: 0 }}
      transition={{ delay: delay + i * 0.12, type: "spring", stiffness: 120, damping: 14 }}
      style={{ transformPerspective: 800 }}
    >
      {word}
    </motion.span>
  ));
}

const rotatingWords = ["Build more.", "Ship faster.", "Code smarter.", "Debug less."];

function RotatingWord() {
  const [i, setI] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setI((n) => (n + 1) % rotatingWords.length), 2800);
    return () => clearInterval(id);
  }, []);
  return (
    <span className="relative block min-h-[1.2em]">
      <AnimatePresence mode="wait">
        <motion.span
          key={i}
          initial={{ opacity: 0, y: 40, filter: "blur(10px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          exit={{ opacity: 0, y: -40, filter: "blur(10px)" }}
          transition={{ duration: 0.5 }}
          className="inline-block"
        >
          <span className="anim-gradient gold-text bg-clip-text pb-2 text-transparent">{rotatingWords[i]}</span>
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

/* Button that returns to top, ringed by scroll progress */
function BackToTop() {
  const { scrollYProgress } = useScroll();
  const [show, setShow] = useState(false);
  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > 600);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return (
    <AnimatePresence>
      {show && (
        <motion.button
          aria-label="Back to top"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0 }}
          whileHover={{ y: -4 }}
          className="fixed bottom-6 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-white shadow-xl shadow-[#8A6508]/25"
        >
          <svg viewBox="0 0 56 56" className="absolute inset-0 -rotate-90">
            <motion.circle cx="28" cy="28" r="25" fill="none" stroke="#C9A227" strokeWidth="3" style={{ pathLength: scrollYProgress }} />
          </svg>
          <ArrowUp size={20} className="text-[#8A6508]" />
        </motion.button>
      )}
    </AnimatePresence>
  );
}

function Logo() {
  return (
    <a href="#" className="group flex items-center gap-2.5">
      <motion.div
        whileHover={{ scale: 1.1, rotate: 8 }}
        className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#F3D675] to-[#B8860B] shadow-lg shadow-amber-500/30"
      >
        <span className="anim-ping-soft absolute inset-0 rounded-xl bg-[#C9A227]/50" />
        <Terminal size={20} className="relative text-[#2A1E05]" />
      </motion.div>
      <span className="text-xl font-extrabold tracking-tight text-[#241C0C]">
        code
        <span className="anim-gradient gold-text bg-clip-text text-transparent">
          pilot
        </span>
      </span>
    </a>
  );
}

function SectionLabel({ children, center }) {
  return (
    <div className={`mb-5 flex ${center ? "justify-center" : ""}`}>
      <span className="inline-flex items-center gap-2 rounded-full border border-[#C9A227]/25 bg-[#C9A227]/10 px-3.5 py-1.5 text-[11px] font-bold tracking-[0.2em] text-[#8A6508]">
        <span className="h-1.5 w-1.5 rounded-full bg-[#D4A017] shadow-[0_0_10px_#D4A017]" />
        {children}
      </span>
    </div>
  );
}

function Counter({ to, suffix }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });
  const [val, setVal] = useState(0);
  useEffect(() => {
    if (!inView) return;
    const controls = animate(0, to, {
      duration: 1.8,
      ease: "easeOut",
      onUpdate: (v) => setVal(Math.round(v)),
    });
    return () => controls.stop();
  }, [inView, to]);
  return <span ref={ref}>{val}{suffix}</span>;
}

/* -------------------------------------------------------------------------- */
/*  NAVBAR                                                                    */
/* -------------------------------------------------------------------------- */

function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const links = [
    ["Features", "#features"],
    ["How it works", "#how-it-works"],
    ["Technology", "#technology"],
  ];

  return (
    <motion.nav
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.7, ease: "easeOut" }}
      className={`fixed top-0 z-50 w-full border-b backdrop-blur-2xl transition-all duration-300 ${
        scrolled ? "border-[#C9A227]/25 bg-[#FFFDF8]/85 shadow-lg shadow-[#8A6508]/10" : "border-transparent bg-[#FFFDF8]/30"
      }`}
    >
      <div className={`mx-auto flex max-w-7xl items-center justify-between px-6 transition-all duration-300 ${scrolled ? "py-3" : "py-4"}`}>
        <Logo />

        <div className="hidden items-center gap-10 md:flex">
          {links.map(([name, href]) => (
            <a key={name} href={href} className="group relative text-sm font-medium text-[#6B5F45] transition hover:text-[#8A6508]">
              {name}
              <span className="absolute -bottom-1.5 left-0 h-[2px] w-0 rounded-full bg-gradient-to-r from-[#C9A227] to-[#D4A017] transition-all duration-300 group-hover:w-full" />
            </a>
          ))}
        </div>

        <div className="hidden items-center gap-5 md:flex">
          <a href="/login" className="text-sm font-medium text-[#4A3F28] transition hover:text-[#8A6508]">Sign in</a>
          <motion.a
            href="/register"
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.97 }}
            className="btn-shine flex items-center gap-2 rounded-xl gold-btn px-5 py-2.5 text-sm font-semibold text-[#2A1E05] shadow-lg shadow-amber-500/25 transition hover:shadow-amber-500/50"
          >
            Get Started <ArrowRight size={15} />
          </motion.a>
        </div>

        <button
          onClick={() => setOpen(!open)}
          className="rounded-lg p-2 text-[#241C0C] transition hover:bg-[#C9A227]/10 md:hidden"
          aria-label="Toggle menu"
        >
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden border-t border-[#C9A227]/25 bg-[#FFFFFF] md:hidden"
          >
            <div className="space-y-1 p-5">
              {links.map(([name, href], i) => (
                <motion.a
                  key={name}
                  href={href}
                  onClick={() => setOpen(false)}
                  initial={{ opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.06 }}
                  className="block rounded-lg px-4 py-3 text-[#4A3F28] transition hover:bg-[#C9A227]/10 hover:text-[#8A6508]"
                >
                  {name}
                </motion.a>
              ))}
              <a
                href="/register"
                onClick={() => setOpen(false)}
                className="mt-3 block rounded-xl gold-btn p-3.5 text-center font-semibold text-[#2A1E05]"
              >
                Get Started
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
}

/* -------------------------------------------------------------------------- */
/*  HERO                                                                      */
/* -------------------------------------------------------------------------- */

function FloatChip({ className, delay = 0, icon: Icon, label, sub, accent }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: 1 + delay, duration: 0.6 }}
      className={`absolute hidden xl:block ${className}`}
    >
      <div className="anim-float" style={{ animationDelay: `${delay}s` }}>
        <div className="flex items-center gap-3 rounded-2xl border border-[#C9A227]/25 bg-[#FFFFFF]/80 px-4 py-3 shadow-2xl shadow-[#8A6508]/15 backdrop-blur-xl">
          <div className="rounded-lg p-2" style={{ backgroundColor: `${accent}1f`, color: accent }}>
            <Icon size={16} />
          </div>
          <div className="text-left">
            <p className="text-xs font-semibold text-[#241C0C]">{label}</p>
            <p className="text-[10px] text-[#7A6C4C]">{sub}</p>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function Hero() {
  const mx = useMotionValue(-500);
  const my = useMotionValue(-500);
  const spotlight = useMotionTemplate`radial-gradient(420px circle at ${mx}px ${my}px, rgba(212,175,55,0.28), transparent 70%)`;

  const { scrollY } = useScroll();
  const heroY = useTransform(scrollY, [0, 600], [0, 120]);
  const heroOpacity = useTransform(scrollY, [0, 600], [1, 0.25]);

  const onMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    mx.set(e.clientX - r.left);
    my.set(e.clientY - r.top);
  };

  return (
    <section onMouseMove={onMove} className="relative overflow-hidden px-6 pb-20 pt-36 md:pt-48">
      {/* Animated grid */}
      <div className="bg-grid grid-mask pointer-events-none absolute inset-0" />

      {/* Aurora blobs */}
      <div className="anim-aurora-1 pointer-events-none absolute -left-40 top-10 h-[520px] w-[520px] rounded-full bg-[#C9A227]/20 blur-[140px]" />
      <div className="anim-aurora-2 pointer-events-none absolute -right-40 top-40 h-[460px] w-[460px] rounded-full bg-[#D4A017]/[0.09] blur-[130px]" />
      <div className="anim-aurora-3 pointer-events-none absolute left-1/2 top-1/3 h-72 w-72 rounded-full bg-amber-500/15 blur-[110px]" />

      {/* Cursor spotlight */}
      <motion.div className="pointer-events-none absolute inset-0" style={{ background: spotlight }} />

      {/* Particles */}
      <div className="pointer-events-none absolute inset-0">
        {particles.map((p, i) => (
          <span
            key={i}
            className="anim-twinkle absolute rounded-full"
            style={{
              left: `${p.left}%`,
              top: `${p.top}%`,
              width: p.size,
              height: p.size,
              backgroundColor: p.lime ? "#D4A017" : "#E3C35A",
              boxShadow: `0 0 10px ${p.lime ? "#D4A017" : "#E3C35A"}`,
              "--d": `${p.duration}s`,
              "--delay": `${p.delay}s`,
            }}
          />
        ))}
      </div>

      <OrbitRings />
      <GoldDust count={22} />

      {/* Floating chips */}
      <FloatChip className="left-[4%] top-[17%]" delay={0} icon={Bug} label="Bug fixed" sub="main.py · line 42" accent="#D4A017" />
      <FloatChip className="right-[4%] top-[17%]" delay={1.2} icon={Gauge} label="3x faster" sub="Optimized by AI" accent="#E3C35A" />
      <FloatChip className="left-[12%] top-[72%]" delay={2.2} icon={Check} label="12 tests passed" sub="Edge cases covered" accent="#D4A017" />

      <motion.div style={{ y: heroY, opacity: heroOpacity }}>
      <motion.div
        initial="hidden"
        animate="visible"
        variants={stagger}
        className="relative mx-auto max-w-5xl text-center"
      >
        <motion.div
          variants={fadeUp}
          transition={{ duration: 0.6 }}
          className="relative mb-8 inline-flex items-center gap-2 overflow-hidden rounded-full border border-[#C9A227]/30 bg-[#C9A227]/10 px-4 py-2 text-xs font-semibold tracking-wider text-[#8A6508] backdrop-blur-sm"
        >
          <Sparkles size={14} className="animate-pulse" />
          INTRODUCING YOUR AI CODING COMPANION
        </motion.div>

        <h1 className="text-5xl font-extrabold leading-[1.1] tracking-tight text-[#241C0C] sm:text-7xl lg:text-[5.75rem]">
          <FlipWords text="Think less about bugs." delay={0.3} />
          <RotatingWord />
        </h1>

        <motion.p
          variants={fadeUp}
          transition={{ duration: 0.7 }}
          className="mx-auto mt-8 max-w-2xl text-base leading-8 text-[#6B5F45] md:text-lg"
        >
          Generate, debug, understand and optimize code. Everything you need to
          build better software, powered by artificial intelligence.
        </motion.p>

        <motion.div variants={fadeUp} transition={{ duration: 0.7 }} className="mt-10 flex flex-col justify-center gap-4 sm:flex-row">
          <Magnetic>
          <motion.a
            href="/register"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.97 }}
            className="btn-shine group flex items-center justify-center gap-2 rounded-xl gold-btn px-8 py-4 font-semibold text-[#2A1E05] shadow-xl shadow-amber-500/30 transition hover:shadow-amber-500/60"
          >
            Start building
            <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
          </motion.a>
          </Magnetic>

          <Magnetic>
          <motion.a
            href="#workspace"
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.97 }}
            className="flex items-center justify-center gap-2 rounded-xl border border-[#C9A227]/25 bg-white/70 px-8 py-4 font-semibold text-[#241C0C] backdrop-blur-sm transition hover:border-[#C9A227]/50 hover:bg-[#FFF6D8]"
          >
            <Play size={17} className="text-[#A87B0A]" /> Explore workspace
          </motion.a>
          </Magnetic>
        </motion.div>

        <motion.div
          variants={fadeUp}
          transition={{ duration: 0.7 }}
          className="mt-12 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-sm text-[#7A6C4C]"
        >
          {["Multi-language coding", "AI-powered debugging", "Intelligent assistance"].map((item) => (
            <span key={item} className="flex items-center gap-2">
              <CheckCircle2 size={16} className="text-[#A87B0A]" />
              {item}
            </span>
          ))}
        </motion.div>
      </motion.div>
      </motion.div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*  EDITOR PREVIEW (typing animation)                                         */
/* -------------------------------------------------------------------------- */

function EditorPreview() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-100px" });
  const [count, setCount] = useState(0);
  const [phase, setPhase] = useState("typing"); // typing | run | output | ai

  useEffect(() => {
    if (!inView) return;
    let timers = [];
    let interval;

    const start = () => {
      setCount(0);
      setPhase("typing");
      interval = setInterval(() => {
        setCount((c) => {
          if (c >= codeTotal) {
            clearInterval(interval);
            timers.push(setTimeout(() => setPhase("run"), 400));
            timers.push(setTimeout(() => setPhase("output"), 1300));
            timers.push(setTimeout(() => setPhase("ai"), 2300));
            timers.push(setTimeout(start, 9000));
            return c;
          }
          return c + 1;
        });
      }, 38);
    };

    start();
    return () => {
      clearInterval(interval);
      timers.forEach(clearTimeout);
    };
  }, [inView]);

  let remaining = count;
  const typed = codeSegments.map((s, i) => {
    if (remaining <= 0) return null;
    const slice = s.t.slice(0, remaining);
    remaining -= s.t.length;
    return <span key={i} className={s.c}>{slice}</span>;
  });

  const lineCount = codeSegments.map((s) => s.t).join("").slice(0, count).split("\n").length;

  return (
    <section id="workspace" ref={ref} className="relative px-4 pb-32 sm:px-6">
      <motion.div
        initial={{ opacity: 0, y: 60, rotateX: 8 }}
        whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.9, ease: "easeOut" }}
        style={{ transformPerspective: 1200 }}
        className="relative mx-auto max-w-6xl"
      >
        {/* glow behind window */}
        <div className="pointer-events-none absolute -inset-4 rounded-[2rem] bg-gradient-to-r from-[#C9A227]/30 via-[#E3C35A]/10 to-[#D4A017]/20 blur-3xl" />

        <div className="anim-float relative overflow-hidden rounded-2xl border border-[#C9A227]/25 bg-[#FFFFFF] shadow-2xl shadow-[#C9A227]/20">
          {/* top shimmer line */}
          <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#E3C35A] to-transparent" />

          <div className="flex items-center justify-between border-b border-[#C9A227]/25 bg-[#FBF6E9] px-5 py-3.5">
            <div className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-full bg-red-500/90" />
              <span className="h-3 w-3 rounded-full bg-yellow-500/90" />
              <span className="h-3 w-3 rounded-full bg-green-500/90" />
            </div>
            <span className="text-xs font-medium tracking-wide text-[#6B5F45]">CodePilot IDE</span>
            <div className="flex items-center gap-2 text-[#6B5F45]">
              <Sparkles size={14} className="text-[#C9A227]" />
              <span className="text-xs">AI Workspace</span>
            </div>
          </div>

          <div className="grid min-h-[440px] md:grid-cols-[55px_180px_1fr_280px]">
            <aside className="hidden flex-col items-center gap-8 border-r border-[#C9A227]/25 py-7 text-[#7A6C4C] md:flex">
              <Code2 size={20} className="text-[#C9A227]" />
              <Bug size={20} className="transition hover:text-[#8A6508]" />
              <span className="text-lg opacity-60">⌕</span>
              <span className="text-lg opacity-60">⚙</span>
            </aside>

            <aside className="hidden border-r border-[#C9A227]/25 p-4 md:block">
              <p className="mb-5 text-[10px] font-bold tracking-[0.15em] text-[#7A6C4C]">EXPLORER</p>
              <p className="mb-3 text-xs text-[#4A3F28]">⌄ MY PROJECT</p>
              <div className="rounded-md bg-[#C9A227]/15 px-2.5 py-2 text-xs font-medium text-[#8A6508]">● main.py</div>
              <p className="mt-1 px-2.5 py-2 text-xs text-[#6B5F45]">○ utils.py</p>
              <p className="px-2.5 py-2 text-xs text-[#6B5F45]">○ README.md</p>
            </aside>

            <div className="min-w-0">
              <div className="flex items-center gap-3 border-b border-[#C9A227]/25 px-5 py-3">
                <span className="text-xs font-medium text-[#8A6508]">main.py</span>
                <span className="ml-auto text-[10px] text-[#7A6C4C]">Python</span>
              </div>

              <div className="flex overflow-x-auto p-6 font-mono text-[13px] leading-8">
                <div className="mr-6 select-none text-right text-[#8C7D5A]">
                  {Array.from({ length: 5 }, (_, i) => (
                    <div key={i} className={i + 1 <= lineCount ? "opacity-100" : "opacity-0"}>
                      {String(i + 1).padStart(2, "0")}
                    </div>
                  ))}
                </div>
                <pre className="m-0 whitespace-pre font-mono">
                  {typed}
                  {phase === "typing" && <span className="anim-blink ml-px inline-block h-4 w-[2px] translate-y-0.5 bg-[#D4A017]" />}
                </pre>
              </div>

              <div className="min-h-[96px] border-t border-[#C9A227]/25 p-5">
                <div className="mb-3 flex items-center gap-2 text-[10px] font-semibold tracking-wider text-[#7A6C4C]">
                  <Terminal size={13} /> TERMINAL
                </div>
                <AnimatePresence>
                  {phase !== "typing" && (
                    <motion.p initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} className="font-mono text-xs text-[#6B5F45]">
                      $ python main.py
                    </motion.p>
                  )}
                  {(phase === "output" || phase === "ai") && (
                    <motion.p initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} className="mt-2 font-mono text-xs text-[#A87B0A]">
                      Hello, Developer
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>
            </div>

            <aside className="border-t border-[#C9A227]/25 bg-[#FBF6E9] p-5 md:border-l md:border-t-0">
              <div className="mb-5 flex items-center gap-2.5">
                <div className="rounded-lg bg-gradient-to-br from-[#C9A227] to-[#B8860B] p-1.5 shadow-md shadow-amber-500/30">
                  <Sparkles size={14} className="text-[#2A1E05]" />
                </div>
                <span className="text-xs font-semibold text-[#241C0C]">CodePilot AI</span>
                <span className="ml-auto flex items-center gap-1.5 rounded-full bg-[#D4A017]/15 px-2.5 py-1 text-[9px] font-bold tracking-wide text-[#A87B0A]">
                  <span className="relative flex h-1.5 w-1.5">
                    <span className="anim-ping-soft absolute inline-flex h-full w-full rounded-full bg-[#D4A017]" />
                    <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#D4A017]" />
                  </span>
                  ONLINE
                </span>
              </div>

              <AnimatePresence mode="wait">
                {phase !== "ai" ? (
                  <motion.div
                    key="thinking"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="rounded-xl border border-[#C9A227]/25 bg-[#FFFDF8] p-4"
                  >
                    <div className="flex items-center gap-1.5">
                      {[0, 1, 2].map((d) => (
                        <motion.span
                          key={d}
                          className="h-1.5 w-1.5 rounded-full bg-[#E3C35A]"
                          animate={{ opacity: [0.25, 1, 0.25], y: [0, -3, 0] }}
                          transition={{ duration: 1, repeat: Infinity, delay: d * 0.18 }}
                        />
                      ))}
                      <span className="ml-2 text-xs text-[#7A6C4C]">Analyzing your code…</span>
                    </div>
                  </motion.div>
                ) : (
                  <motion.div key="reply" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
                    <div className="rounded-xl border border-[#C9A227]/25 bg-[#FFFDF8] p-4">
                      <p className="text-xs leading-6 text-[#4A3F28]">
                        Your code looks good! The greet function returns the correct message.
                      </p>
                    </div>
                    <motion.div
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.5 }}
                      className="mt-4 rounded-xl border border-[#C9A227]/30 bg-[#C9A227]/10 p-4"
                    >
                      <p className="mb-2 text-[10px] font-bold tracking-wider text-[#8A6508]">AI SUGGESTION</p>
                      <p className="text-xs leading-5 text-[#4A3F28]">
                        Consider adding type hints to improve code readability.
                      </p>
                    </motion.div>
                  </motion.div>
                )}
              </AnimatePresence>
            </aside>
          </div>
        </div>
      </motion.div>

      <p className="mt-8 text-center text-xs tracking-wide text-[#8C7D5A]">A preview of the CodePilot development workspace</p>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*  STATS                                                                     */
/* -------------------------------------------------------------------------- */

function Stats() {
  return (
    <section className="px-6 pb-24">
      <div className="mx-auto grid max-w-5xl grid-cols-2 gap-y-10 rounded-3xl border border-[#C9A227]/25 bg-gradient-to-b from-white to-[#FDF6E3] px-6 py-12 md:grid-cols-4">
        {stats.map((s, i) => (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.1 }}
            className="text-center"
          >
            <p className="anim-gradient gold-text bg-clip-text text-4xl font-extrabold text-transparent sm:text-5xl">
              <Counter to={s.value} suffix={s.suffix} />
            </p>
            <p className="mt-2 text-xs tracking-wide text-[#7A6C4C]">{s.label}</p>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*  FEATURES (spotlight + tilt cards)                                         */
/* -------------------------------------------------------------------------- */

function FeatureCard({ feature, index }) {
  const Icon = feature.icon;
  const accent = feature.color === "lime" ? "#B8860B" : "#C9A227";

  const x = useMotionValue(-300);
  const y = useMotionValue(-300);
  const rotX = useSpring(0, { stiffness: 200, damping: 20 });
  const rotY = useSpring(0, { stiffness: 200, damping: 20 });

  const glow = useMotionTemplate`radial-gradient(320px circle at ${x}px ${y}px, ${accent}22, transparent 70%)`;
  const border = useMotionTemplate`radial-gradient(220px circle at ${x}px ${y}px, ${accent}, transparent 70%)`;

  const onMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    const px = e.clientX - r.left;
    const py = e.clientY - r.top;
    x.set(px);
    y.set(py);
    rotY.set((px / r.width - 0.5) * 8);
    rotX.set(-(py / r.height - 0.5) * 8);
  };
  const onLeave = () => {
    x.set(-300);
    y.set(-300);
    rotX.set(0);
    rotY.set(0);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 60, scale: 0.9 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.1, type: "spring", stiffness: 90, damping: 14 }}
      whileHover={{ y: -8 }}
      style={{ perspective: 900 }}
    >
      <motion.div
        onMouseMove={onMove}
        onMouseLeave={onLeave}
        style={{ rotateX: rotX, rotateY: rotY, transformStyle: "preserve-3d", "--delay": `${index * 0.7}s` }}
        className="card-sweep shadow-lg shadow-[#8A6508]/10 group relative h-full overflow-hidden rounded-2xl border border-[#C9A227]/25 bg-[#FFFFFF] p-8"
      >
        {/* mouse glow */}
        <motion.div className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100" style={{ background: glow }} />
        {/* glowing border */}
        <motion.div
          className="pointer-events-none absolute inset-0 rounded-2xl p-px opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          style={{
            background: border,
            WebkitMask: "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)",
            WebkitMaskComposite: "xor",
            maskComposite: "exclude",
          }}
        />

        <div className="relative" style={{ transform: "translateZ(30px)" }}>
          <div
            className="mb-6 inline-flex rounded-xl p-3.5 transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-110"
            style={{ backgroundColor: `${accent}18`, color: accent, boxShadow: `0 0 0 1px ${accent}22` }}
          >
            <motion.span
              className="block"
              animate={{ y: [0, -4, 0], rotate: [0, 6, -6, 0] }}
              transition={{ duration: 3.5, repeat: Infinity, delay: index * 0.35 }}
            >
              <Icon size={24} />
            </motion.span>
          </div>

          <h3 className="mb-3 text-lg font-semibold text-[#241C0C]">{feature.title}</h3>
          <p className="text-sm leading-7 text-[#6B5F45]">{feature.description}</p>

          <div className="mt-7 flex items-center gap-1.5 text-xs font-semibold text-[#7A6C4C] transition-colors group-hover:text-[#8A6508]">
            EXPLORE FEATURE
            <ChevronRight size={14} className="transition-transform group-hover:translate-x-1.5" />
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

function Features() {
  return (
    <section id="features" className="relative overflow-hidden border-y border-[#C9A227]/25 bg-[#FBF6EA] px-6 py-28">
      <div className="pointer-events-none absolute left-1/2 top-0 h-px w-2/3 -translate-x-1/2 bg-gradient-to-r from-transparent via-[#C9A227]/60 to-transparent" />
      <div className="mx-auto max-w-7xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mb-16 max-w-2xl"
        >
          <SectionLabel>POWERFUL CAPABILITIES</SectionLabel>
          <h2 className="text-3xl font-bold leading-tight text-[#241C0C] sm:text-5xl">
            One workspace.
            <br />
            <span className="anim-gradient bg-gradient-to-r from-[#3A2E14] via-[#C9A227] to-[#3A2E14] bg-clip-text text-transparent">
              Infinite possibilities.
            </span>
          </h2>
          <p className="mt-5 max-w-lg leading-7 text-[#6B5F45]">
            Everything a developer needs, enhanced with intelligent AI tools.
          </p>
        </motion.div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f, i) => (
            <FeatureCard key={f.title} feature={f} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*  HOW IT WORKS                                                              */
/* -------------------------------------------------------------------------- */

function HowItWorks() {
  return (
    <section id="how-it-works" className="relative px-6 py-28">
      <div className="mx-auto max-w-7xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mb-20 text-center"
        >
          <SectionLabel center>SIMPLE WORKFLOW</SectionLabel>
          <h2 className="text-3xl font-bold text-[#241C0C] sm:text-5xl">From idea to execution.</h2>
          <p className="mt-5 text-[#6B5F45]">Your development workflow, made intelligent.</p>
        </motion.div>

        <div className="relative">
          {/* animated connecting line (desktop) */}
          <motion.div
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 1.6, ease: "easeInOut" }}
            className="absolute left-[6%] right-[6%] top-6 hidden h-px origin-left bg-gradient-to-r from-[#C9A227] via-[#E3C35A] to-[#D4A017] lg:block"
          />

          <div className="absolute left-[6%] right-[6%] top-6 z-[1] hidden lg:block">
            <span className="anim-travel absolute -top-1.5 h-3 w-3 rounded-full bg-[#F3D675] shadow-[0_0_18px_6px_rgba(212,175,55,.6)]" />
          </div>

          <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step, index) => {
              const lime = index % 2 !== 0;
              const c = lime ? "#D4A017" : "#C9A227";
              return (
                <motion.div
                  key={step.number}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.15, duration: 0.6 }}
                  whileHover={{ y: -6 }}
                  className="group relative"
                >
                  <div
                    className="anim-glow relative z-10 mb-8 flex h-12 w-12 items-center justify-center rounded-full border bg-[#FFFDF8] text-sm font-extrabold transition-all duration-300 group-hover:scale-110"
                    style={{ borderColor: c, color: "#8A6508", animationDelay: `${index * 0.5}s` }}
                  >
                    {step.number}
                  </div>
                  <h3 className="text-lg font-semibold text-[#241C0C]">{step.title}</h3>
                  <p className="mt-3 text-sm leading-7 text-[#6B5F45]">{step.description}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*  TECHNOLOGY (marquee)                                                      */
/* -------------------------------------------------------------------------- */

function Technology() {
  const loop = [...technologies, ...technologies, ...technologies, ...technologies];
  return (
    <section id="technology" className="relative overflow-hidden border-y border-[#C9A227]/25 bg-[#FBF6EA] py-24">
      <div className="mx-auto max-w-6xl px-6 text-center">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
          <div className="mb-6 flex justify-center">
            <div className="relative rounded-2xl bg-[#D4A017]/10 p-3.5">
              <span className="anim-spin-slow absolute inset-0 rounded-2xl border border-dashed border-[#D4A017]/40" />
              <Cpu size={26} className="relative text-[#A87B0A]" />
            </div>
          </div>
          <SectionLabel center>BUILT WITH MODERN TECHNOLOGY</SectionLabel>
          <h2 className="mt-2 text-3xl font-bold text-[#241C0C] sm:text-4xl">Powerful tools. One environment.</h2>
        </motion.div>
      </div>

      <div
        className="marquee-wrap relative mt-14"
        style={{
          maskImage: "linear-gradient(to right, transparent, #000 12%, #000 88%, transparent)",
          WebkitMaskImage: "linear-gradient(to right, transparent, #000 12%, #000 88%, transparent)",
        }}
      >
        <div className="anim-marquee flex w-max gap-4">
          {loop.map((tech, i) => (
            <span
              key={i}
              className="flex cursor-default items-center gap-3 rounded-2xl border border-[#C9A227]/25 bg-[#FBF6E9] px-8 py-4 text-sm font-medium text-[#4A3F28] transition hover:border-[#C9A227]/50 hover:text-[#8A6508] hover:shadow-lg hover:shadow-[#C9A227]/20"
            >
              <span className="h-2 w-2 rounded-full bg-gradient-to-br from-[#C9A227] to-[#D4A017]" />
              {tech}
            </span>
          ))}
        </div>
        <div className="anim-marquee-rev mt-4 flex w-max gap-4">
          {[...loop].reverse().map((tech, i) => (
            <span
              key={i}
              className="flex cursor-default items-center gap-3 rounded-2xl border border-[#C9A227]/25 bg-[#FBF6E9] px-8 py-4 text-sm font-medium text-[#4A3F28] transition hover:border-[#C9A227]/50 hover:text-[#8A6508] hover:shadow-lg hover:shadow-[#C9A227]/20"
            >
              <span className="h-2 w-2 rounded-full bg-gradient-to-br from-[#C9A227] to-[#D4A017]" />
              {tech}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*  CALL TO ACTION                                                            */
/* -------------------------------------------------------------------------- */

function CallToAction() {
  return (
    <section id="get-started" className="px-6 py-28">
      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.97 }}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.7 }}
        className="relative mx-auto max-w-5xl overflow-hidden rounded-3xl p-px"
      >
        {/* rotating gradient border */}
        <div
          className="anim-spin-slow absolute left-1/2 top-1/2 h-[220%] w-[220%] -translate-x-1/2 -translate-y-1/2"
          style={{ background: "conic-gradient(from 0deg, transparent 0 55%, #C9A227 75%, #D4A017 90%, transparent 100%)", animationDuration: "6s" }}
        />

        <div className="relative overflow-hidden rounded-[calc(1.5rem-1px)] bg-gradient-to-b from-[#FFFDF6] to-[#FBF0CF] px-6 py-20 text-center sm:px-16">
          <div className="bg-grid grid-mask pointer-events-none absolute inset-0 opacity-60" />
          <div className="anim-aurora-1 pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-[#C9A227]/25 blur-[120px]" />
          <div className="anim-aurora-2 pointer-events-none absolute -bottom-20 -left-20 h-64 w-64 rounded-full bg-[#D4A017]/10 blur-[100px]" />

          <GoldDust count={14} />

          <div className="relative">
            <motion.div animate={{ rotate: [0, 12, -12, 0], scale: [1, 1.1, 1] }} transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }} className="mx-auto mb-7 w-fit">
              <WandSparkles size={36} className="text-[#A87B0A] drop-shadow-[0_0_14px_#D4A017]" />
            </motion.div>
            <h2 className="text-3xl font-extrabold text-[#241C0C] sm:text-5xl">
              Ready to build{" "}
              <span className="anim-gradient gold-text bg-clip-text text-transparent">smarter?</span>
            </h2>
            <p className="mx-auto mt-6 max-w-xl leading-7 text-[#6B5F45]">
              Your next great idea deserves a smarter development environment. Start building with CodePilot today.
            </p>
            <motion.a
              href="/register"
              whileHover={{ scale: 1.06 }}
              whileTap={{ scale: 0.97 }}
              className="btn-shine group mt-10 inline-flex items-center gap-2 rounded-xl gold-btn px-9 py-4 font-semibold text-[#2A1E05] shadow-xl shadow-amber-500/30 transition hover:shadow-amber-500/60"
            >
              Get started
              <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
            </motion.a>
          </div>
        </div>
      </motion.div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*  FOOTER                                                                    */
/* -------------------------------------------------------------------------- */

function Footer() {
  return (
    <footer className="relative border-t border-[#C9A227]/25 px-6 py-12">
      <div className="pointer-events-none absolute left-1/2 top-0 h-px w-1/2 -translate-x-1/2 bg-gradient-to-r from-transparent via-[#C9A227]/50 to-transparent" />
      <div className="mx-auto flex max-w-7xl flex-col justify-between gap-8 sm:flex-row sm:items-center">
        <div>
          <Logo />
          <p className="mt-3 text-sm text-[#7A6C4C]">Build smarter. Debug faster.</p>
        </div>

        <div className="flex flex-wrap gap-8 text-sm text-[#6B5F45]">
          {[["Features", "#features"], ["How it works", "#how-it-works"], ["Technology", "#technology"]].map(([n, h]) => (
            <a key={n} href={h} className="transition hover:text-[#8A6508]">{n}</a>
          ))}
        </div>

        <p className="text-sm text-[#8C7D5A]">© {new Date().getFullYear()} CodePilot. All rights reserved.</p>
      </div>
    </footer>
  );
}

/* -------------------------------------------------------------------------- */
/*  APP                                                                       */
/* -------------------------------------------------------------------------- */

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen overflow-x-hidden bg-[#FFFDF8] text-[#241C0C] antialiased">
        <GlobalStyles />
        <div className="noise pointer-events-none fixed inset-0 z-[1]" />
        <ScrollProgress />
        <CursorGlow />
        <Navbar />
        <main>
          <Hero />
          <EditorPreview />
          <Stats />
          <Features />
          <HowItWorks />
          <Technology />
          <CallToAction />
        </main>
        <Footer />
        <BackToTop />
      </div>
    </MotionConfig>
  );
}