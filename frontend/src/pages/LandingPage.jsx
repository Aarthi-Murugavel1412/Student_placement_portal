import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

const stats = [
  { value: "2,400+", label: "Students Placed" },
  { value: "180+", label: "Partner Companies" },
  { value: "96%", label: "Placement Rate" },
  { value: "₹12L", label: "Avg Package" },
];

const features = [
  {
    icon: "🎯",
    title: "Smart Skill Mapping",
    desc: "AI-powered skill gap analysis maps your expertise against real job requirements.",
    color: "from-blue-500 to-cyan-500",
  },
  {
    icon: "💼",
    title: "Live Job Board",
    desc: "Apply to curated placement opportunities directly from top-tier recruiters.",
    color: "from-purple-500 to-pink-500",
  },
  {
    icon: "🤖",
    title: "AI Placement Predictor",
    desc: "Get data-driven predictions on your placement probability based on your profile.",
    color: "from-orange-500 to-red-500",
  },
  {
    icon: "🏅",
    title: "Badge & Certification",
    desc: "Earn verified digital badges for certifications and achievements.",
    color: "from-emerald-500 to-teal-500",
  },
  {
    icon: "📊",
    title: "Analytics Dashboard",
    desc: "Deep insights on placement trends, department stats, and recruiter activity.",
    color: "from-indigo-500 to-blue-500",
  },
  {
    icon: "📋",
    title: "Resume Builder",
    desc: "Auto-generate a professional PDF resume from your placement profile.",
    color: "from-rose-500 to-pink-500",
  },
];

const roles = [
  { icon: "🎓", label: "Student", desc: "Apply for jobs, build your profile & track progress", color: "bg-blue-600" },
  { icon: "🏢", label: "Recruiter", desc: "Post jobs, shortlist candidates & manage drives", color: "bg-purple-600" },
  { icon: "🏛️", label: "TNP Officer", desc: "Oversee placements, analytics & communication", color: "bg-emerald-600" },
  { icon: "👨‍🏫", label: "Faculty", desc: "Monitor student readiness and skill development", color: "bg-orange-600" },
];

export default function LandingPage() {
  const navigate = useNavigate();
  const [scrollY, setScrollY] = useState(0);
  const [counter, setCounter] = useState({ students: 0, companies: 0, rate: 0, pkg: 0 });

  useEffect(() => {
    const handleScroll = () => setScrollY(window.scrollY);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Animated counter
  useEffect(() => {
    const targets = { students: 2400, companies: 180, rate: 96, pkg: 12 };
    const duration = 2000;
    const steps = 60;
    const interval = duration / steps;
    let step = 0;
    const timer = setInterval(() => {
      step++;
      const progress = step / steps;
      const ease = 1 - Math.pow(1 - progress, 3);
      setCounter({
        students: Math.floor(ease * targets.students),
        companies: Math.floor(ease * targets.companies),
        rate: Math.floor(ease * targets.rate),
        pkg: Math.floor(ease * targets.pkg),
      });
      if (step >= steps) clearInterval(timer);
    }, interval);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="min-h-screen bg-gray-950 text-white font-sans overflow-x-hidden">
      {/* ── Navbar ────────────────────────────── */}
      <nav
        className="fixed top-0 left-0 right-0 z-50 transition-all duration-300"
        style={{
          background: scrollY > 50 ? "rgba(9,9,18,0.95)" : "transparent",
          backdropFilter: scrollY > 50 ? "blur(20px)" : "none",
          borderBottom: scrollY > 50 ? "1px solid rgba(255,255,255,0.08)" : "none",
        }}
      >
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-lg font-black shadow-lg">
              P
            </div>
            <span className="text-xl font-bold tracking-tight">
              Place<span className="text-blue-400">Pro</span>
            </span>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate("/login")}
              className="px-5 py-2 text-sm font-semibold text-gray-300 hover:text-white transition"
            >
              Login
            </button>
            <button
              onClick={() => navigate("/register")}
              className="px-5 py-2 text-sm font-bold bg-blue-600 hover:bg-blue-500 rounded-xl transition shadow-lg shadow-blue-900/50"
            >
              Get Started →
            </button>
          </div>
        </div>
      </nav>

      {/* ── Hero Section ────────────────────────────── */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        {/* Animated background */}
        <div className="absolute inset-0">
          <div className="absolute inset-0 bg-gradient-to-br from-gray-950 via-blue-950/30 to-purple-950/30" />
          {/* Glowing orbs */}
          <div
            className="absolute w-[600px] h-[600px] rounded-full opacity-20 blur-3xl"
            style={{
              background: "radial-gradient(circle, #3b82f6, transparent)",
              top: "10%",
              left: "20%",
              transform: `translate(${scrollY * 0.02}px, ${scrollY * 0.01}px)`,
            }}
          />
          <div
            className="absolute w-[400px] h-[400px] rounded-full opacity-15 blur-3xl"
            style={{
              background: "radial-gradient(circle, #8b5cf6, transparent)",
              bottom: "20%",
              right: "15%",
              transform: `translate(${-scrollY * 0.02}px, ${-scrollY * 0.01}px)`,
            }}
          />
          {/* Grid lines */}
          <div
            className="absolute inset-0 opacity-[0.03]"
            style={{
              backgroundImage:
                "linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)",
              backgroundSize: "60px 60px",
            }}
          />
        </div>

        <div className="relative text-center max-w-5xl mx-auto px-6 pt-24">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 bg-blue-900/40 border border-blue-500/30 rounded-full px-4 py-2 text-sm text-blue-300 font-medium mb-8 backdrop-blur-sm">
            <span className="w-2 h-2 bg-blue-400 rounded-full animate-pulse" />
            Secure Placement Management Platform
          </div>

          {/* Headline */}
          <h1 className="text-6xl md:text-7xl font-black mb-6 leading-tight">
            Your Career,{" "}
            <span className="bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
              Supercharged
            </span>
          </h1>
          <p className="text-xl text-gray-400 mb-10 max-w-2xl mx-auto leading-relaxed">
            The all-in-one campus placement portal — connect students with top
            recruiters using AI-powered matching, real-time analytics, and smart
            skill tracking.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-16">
            <button
              onClick={() => navigate("/register")}
              className="px-8 py-4 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 rounded-2xl font-bold text-lg transition shadow-2xl shadow-blue-900/50 transform hover:-translate-y-1"
            >
              🚀 Start Your Journey
            </button>
            <button
              onClick={() => navigate("/login")}
              className="px-8 py-4 bg-white/10 hover:bg-white/15 border border-white/20 rounded-2xl font-bold text-lg transition backdrop-blur-sm transform hover:-translate-y-1"
            >
              Sign In →
            </button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-3xl mx-auto">
            {[
              { val: `${counter.students.toLocaleString()}+`, label: "Students Placed" },
              { val: `${counter.companies}+`, label: "Partner Companies" },
              { val: `${counter.rate}%`, label: "Placement Rate" },
              { val: `₹${counter.pkg}L`, label: "Avg Package" },
            ].map((s) => (
              <div
                key={s.label}
                className="bg-white/5 border border-white/10 rounded-2xl p-5 backdrop-blur-sm"
              >
                <div className="text-3xl font-black text-white mb-1">{s.val}</div>
                <div className="text-sm text-gray-400">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Features Section ────────────────────────────── */}
      <section className="py-24 px-6 relative">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-black mb-4">
              Everything you need to{" "}
              <span className="bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                get placed
              </span>
            </h2>
            <p className="text-gray-400 text-lg max-w-xl mx-auto">
              From skill assessment to offer letter — we've got every step covered.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f) => (
              <div
                key={f.title}
                className="group bg-gray-900/60 border border-gray-800 hover:border-gray-600 rounded-3xl p-7 transition-all duration-300 hover:-translate-y-2 hover:shadow-2xl hover:shadow-black/50 backdrop-blur-sm"
              >
                <div
                  className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${f.color} flex items-center justify-center text-2xl mb-5 shadow-lg group-hover:scale-110 transition-transform`}
                >
                  {f.icon}
                </div>
                <h3 className="text-lg font-bold mb-2">{f.title}</h3>
                <p className="text-gray-400 text-sm leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Roles Section ────────────────────────────── */}
      <section className="py-24 px-6 bg-gray-900/40">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-black mb-4">Built for every stakeholder</h2>
            <p className="text-gray-400 text-lg">One platform, four powerful roles.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {roles.map((r) => (
              <div
                key={r.label}
                className="bg-gray-900 border border-gray-800 rounded-3xl p-6 text-center hover:border-gray-600 transition-all hover:-translate-y-1 group"
              >
                <div className={`w-16 h-16 ${r.color} rounded-2xl flex items-center justify-center text-3xl mx-auto mb-4 shadow-lg group-hover:scale-110 transition-transform`}>
                  {r.icon}
                </div>
                <h3 className="text-lg font-bold mb-2">{r.label}</h3>
                <p className="text-gray-400 text-sm">{r.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA Section ────────────────────────────── */}
      <section className="py-24 px-6 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-900/20 to-purple-900/20" />
        <div className="relative max-w-3xl mx-auto text-center">
          <h2 className="text-5xl font-black mb-6">
            Ready to land your{" "}
            <span className="bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
              dream job?
            </span>
          </h2>
          <p className="text-gray-400 text-lg mb-10">
            Join thousands of students who secured placements through PlacePro.
          </p>
          <button
            onClick={() => navigate("/register")}
            className="px-10 py-5 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 rounded-2xl font-black text-xl transition shadow-2xl shadow-blue-900/50 transform hover:-translate-y-2 hover:shadow-blue-800/70"
          >
            Create Free Account →
          </button>
        </div>
      </section>

      {/* ── Footer ────────────────────────────── */}
      <footer className="py-10 border-t border-gray-800 text-center text-gray-500 text-sm">
        <div className="flex items-center justify-center gap-2 mb-2">
          <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-xs font-black">
            P
          </div>
          <span className="font-bold text-gray-400">PlacePro</span>
        </div>
        <p>© 2025 Secure Placement Management Platform. All rights reserved.</p>
      </footer>
    </div>
  );
}
