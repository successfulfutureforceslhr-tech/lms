import Link from "next/link";
import {
  ShieldCheck,
  Award,
  BookOpen,
  Users,
  CheckCircle2,
  ArrowRight,
  Star,
  Target,
  Clock,
  GraduationCap,
} from "lucide-react";

export default function MockHomepage() {
  return (
    <div className="min-h-screen bg-white text-slate-900 font-sans">
      {/* Top Announcement Bar */}
      <div className="bg-[#13174E] text-white text-xs sm:text-sm py-2 px-4 text-center border-b border-white/10">
        <span className="inline-flex items-center gap-2 font-medium">
          <span className="inline-block w-2 h-2 rounded-full bg-[#D92027] animate-pulse" />
          New PMA Long Course, PN Cadet &amp; PAF GDP Batches Starting Soon —{" "}
          <span className="text-red-300 font-semibold underline underline-offset-2">
            Enroll Today
          </span>
        </span>
      </div>

      {/* Navbar */}
      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#1E2472] border-2 border-[#D92027] flex items-center justify-center text-white font-bold text-sm shadow-sm">
              SF
            </div>
            <div>
              <div className="font-bold text-[#1E2472] leading-tight text-base sm:text-lg">
                Successful Future
              </div>
              <div className="text-[11px] font-semibold tracking-wider uppercase text-[#D92027]">
                Forces Academy
              </div>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-700">
            <a href="#programs" className="hover:text-[#1E2472] transition">
              Programs
            </a>
            <a href="#why-us" className="hover:text-[#1E2472] transition">
              Why Choose Us
            </a>
            <a href="#results" className="hover:text-[#1E2472] transition">
              Results
            </a>
            <Link href="/" className="text-slate-500 hover:text-[#D92027] transition">
              Original Home
            </Link>
          </nav>

          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="hidden sm:inline-flex px-4 py-2 text-sm font-semibold text-[#1E2472] hover:bg-[#EEF0FA] rounded-lg transition"
            >
              Student Login
            </Link>
            <a
              href="#enroll"
              className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-[#D92027] hover:bg-[#B0161C] rounded-lg shadow-sm transition"
            >
              Join Academy
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#0B0E36] via-[#1E2472] to-[#13174E] text-white">
        <div className="absolute inset-0 opacity-15 pointer-events-none">
          <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-[#D92027] blur-3xl" />
          <div className="absolute -bottom-24 -left-24 w-96 h-96 rounded-full bg-blue-400 blur-3xl" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-xs sm:text-sm font-medium text-red-200 mb-6">
              <Star className="w-4 h-4 text-[#D92027] fill-[#D92027]" />
              Pak Army • Pak Navy • PAF • ISSB
            </div>

            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight mb-5">
              Your Gateway to{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-400 to-[#D92027]">
                Commissioned Officer
              </span>{" "}
              Success
            </h1>

            <p className="text-slate-200 text-base sm:text-lg leading-relaxed mb-8 max-w-xl">
              Complete Initial Test, Academic, Intelligence (Verbal &amp; Non-Verbal),
              and ISSB Psychological + GTO preparation with structured mock tests and
              expert mentorship.
            </p>

            <div className="flex flex-wrap items-center gap-4">
              <a
                href="#programs"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#D92027] hover:bg-[#B0161C] text-white font-semibold shadow-lg shadow-red-900/30 transition"
              >
                Explore Courses
                <ArrowRight className="w-4 h-4" />
              </a>
              <Link
                href="/"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/25 text-white font-semibold transition"
              >
                Take Free Mock Test
              </Link>
            </div>

            <div className="mt-10 grid grid-cols-3 gap-6 pt-8 border-t border-white/15">
              <div>
                <div className="text-2xl sm:text-3xl font-extrabold text-white">5,000+</div>
                <div className="text-xs sm:text-sm text-slate-300">Cadets Trained</div>
              </div>
              <div>
                <div className="text-2xl sm:text-3xl font-extrabold text-red-400">94%</div>
                <div className="text-xs sm:text-sm text-slate-300">Initial Pass Rate</div>
              </div>
              <div>
                <div className="text-2xl sm:text-3xl font-extrabold text-white">100+</div>
                <div className="text-xs sm:text-sm text-slate-300">ISSB Mock Tests</div>
              </div>
            </div>
          </div>

          {/* Right Side Card */}
          <div className="bg-white text-slate-900 rounded-2xl p-6 sm:p-8 shadow-2xl border-t-4 border-[#D92027]">
            <div className="flex items-center justify-between mb-6">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[#D92027]">
                  Color Scheme Preview
                </span>
                <h2 className="text-xl font-bold text-[#1E2472]">
                  Academy Brand Palette
                </h2>
              </div>
              <ShieldCheck className="w-8 h-8 text-[#1E2472]" />
            </div>

            <div className="space-y-3 mb-6">
              <div className="flex items-center justify-between p-3 rounded-xl bg-[#EEF0FA] border border-[#1E2472]/15">
                <div className="flex items-center gap-3">
                  <span className="w-8 h-8 rounded-lg bg-[#1E2472] shadow-sm" />
                  <div>
                    <div className="font-semibold text-sm text-[#1E2472]">Royal Forces Navy</div>
                    <div className="text-xs text-slate-500">Primary Brand &amp; Headers</div>
                  </div>
                </div>
                <code className="text-xs font-mono bg-white px-2 py-1 rounded border">#1E2472</code>
              </div>

              <div className="flex items-center justify-between p-3 rounded-xl bg-[#FEF2F2] border border-[#D92027]/20">
                <div className="flex items-center gap-3">
                  <span className="w-8 h-8 rounded-lg bg-[#D92027] shadow-sm" />
                  <div>
                    <div className="font-semibold text-sm text-[#B0161C]">Crimson Star Red</div>
                    <div className="text-xs text-slate-500">CTAs, Badges &amp; Highlights</div>
                  </div>
                </div>
                <code className="text-xs font-mono bg-white px-2 py-1 rounded border">#D92027</code>
              </div>

              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200">
                <div className="flex items-center gap-3">
                  <span className="w-8 h-8 rounded-lg bg-white border border-slate-300 shadow-sm" />
                  <div>
                    <div className="font-semibold text-sm text-slate-800">Crisp White</div>
                    <div className="text-xs text-slate-500">Clean Cards &amp; Readability</div>
                  </div>
                </div>
                <code className="text-xs font-mono bg-white px-2 py-1 rounded border">#FFFFFF</code>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-[#1E2472] text-white flex items-center justify-between">
              <div>
                <div className="text-xs text-red-300 font-semibold uppercase">Next Batch</div>
                <div className="font-bold">PMA 155 L/C &amp; ISSB</div>
              </div>
              <span className="px-3 py-1.5 rounded-lg bg-[#D92027] text-xs font-bold">
                Admissions Open
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Programs Section */}
      <section id="programs" className="py-16 sm:py-20 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-widest text-[#D92027]">
              Our Specialized Tracks
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-[#1E2472] mt-2">
              Forces Preparation Programs
            </h2>
            <p className="text-slate-600 mt-3">
              Tailored study plans, past papers, and timed computer-based tests for all three
              armed forces.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                title: "Pakistan Army",
                subtitle: "PMA Long Course, TCC, LCC & AFNS",
                icon: Target,
                points: ["Verbal & Non-Verbal Intelligence", "Academic MCQs Bank", "Initial Interview Prep"],
              },
              {
                title: "Pakistan Navy",
                subtitle: "PN Cadet, SSC & Sailor Tests",
                icon: Award,
                points: ["Physics & Maths Mastery", "Computer-Based Mock Exams", "Medical & Physical Guide"],
              },
              {
                title: "Pakistan Air Force",
                subtitle: "GDP, CAE, Air Defence & A&SD",
                icon: GraduationCap,
                points: ["Aviation & General Knowledge", "English & Physics Drills", "ISSB Psychological Prep"],
              },
            ].map((prog) => {
              const Icon = prog.icon;
              return (
                <div
                  key={prog.title}
                  className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm hover:shadow-md hover:border-[#1E2472]/30 transition flex flex-col justify-between"
                >
                  <div>
                    <div className="w-12 h-12 rounded-xl bg-[#EEF0FA] text-[#1E2472] flex items-center justify-center mb-5">
                      <Icon className="w-6 h-6" />
                    </div>
                    <h3 className="text-xl font-bold text-[#1E2472]">{prog.title}</h3>
                    <p className="text-sm font-medium text-[#D92027] mt-1 mb-4">
                      {prog.subtitle}
                    </p>
                    <ul className="space-y-2.5 text-sm text-slate-600 mb-6">
                      {prog.points.map((pt) => (
                        <li key={pt} className="flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4 text-[#D92027] shrink-0" />
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <button className="w-full py-2.5 rounded-xl bg-[#1E2472] hover:bg-[#13174E] text-white text-sm font-semibold transition">
                    View Syllabus
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section id="why-us" className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid md:grid-cols-3 gap-8">
          <div className="flex items-start gap-4">
            <div className="p-3 rounded-xl bg-[#FEF2F2] text-[#D92027]">
              <Clock className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-bold text-[#1E2472] text-lg">Real Exam Timer</h4>
              <p className="text-sm text-slate-600 mt-1">
                Practice under actual ASRC &amp; ISSB time pressure to build speed and accuracy.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4">
            <div className="p-3 rounded-xl bg-[#EEF0FA] text-[#1E2472]">
              <BookOpen className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-bold text-[#1E2472] text-lg">Updated Past Papers</h4>
              <p className="text-sm text-slate-600 mt-1">
                Curated questions from recent PMA, PN Cadet, and PAF GDP induction cycles.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4">
            <div className="p-3 rounded-xl bg-[#FEF2F2] text-[#D92027]">
              <Users className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-bold text-[#1E2472] text-lg">Expert Mentorship</h4>
              <p className="text-sm text-slate-600 mt-1">
                Guidance from recommended candidates and experienced forces instructors.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#0B0E36] text-slate-300 py-10 border-t-4 border-[#D92027]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-sm">
            <span className="font-bold text-white">Successful Future Forces Academy</span>{" "}
            — Pak Army, Navy, PAF &amp; ISSB Preparation
          </div>
          <div className="text-xs text-slate-400">
            Mock Homepage Preview • Navy (#1E2472) &amp; Crimson (#D92027)
          </div>
        </div>
      </footer>
    </div>
  );
}
