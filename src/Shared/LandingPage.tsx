import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useNavigate, Link } from 'react-router-dom';
import { Shield, CheckCircle, Users, Lock, ArrowRight, UserCheck, Sparkles, Heart } from 'lucide-react';
import { useAuth } from './context/AuthContext';
import { Button } from './Button';
import { cn } from './lib/utils';

const slides = [
  {
    title: "Verified Companies",
    description:
      "Every company on SecureVitae is rigorously cross-checked using public corporate records and multi-layer verification. No shells. No ghosts.",
    icon: Shield,
    color: "text-blue-600",
    bg: "bg-blue-50",
  },
  {
    title: "Verified Recruiters",
    description:
      "Recruiters undergo a multi-step verification process including corporate email and role validation.",
    icon: CheckCircle,
    color: "text-emerald-600",
    bg: "bg-emerald-50",
  },
  {
    title: "Verified Candidates",
    description:
      "Every seeker profile is strictly verified for education and experience, providing HRs a high-trust talent pool for quality hiring.",
    icon: UserCheck,
    color: "text-emerald-600",
    bg: "bg-emerald-50",
  },
  {
    title: "Zero Fake Postings",
    description:
      "Our trust engine stops suspicious listings before they reach you.",
    icon: Lock,
    color: "text-emerald-600",
    bg: "bg-emerald-50",
  },
  {
    title: "Post Jobs. Hire Faster.",
    description:
      "HRs can post verified jobs instantly and connect with pre-screened, high-trust talent without noise or fake profiles.",
    icon: Users,
    color: "text-orange-600",
    bg: "bg-orange-50",
  },
  {
    title: "Top #1 AI-Powered Match",
    description:
      "Experience the future of hiring with our state-of-the-art AI engine. Neural matching connects candidates to their dream roles with 99.9% accuracy.",
    icon: Sparkles,
    color: "text-indigo-600",
    bg: "bg-indigo-50",
  },
  {
    title: "SecureVitae Mission",
    description:
      "Building the world's most trusted hiring ecosystem where talent meets opportunity without fear.",
    icon: Users,
    color: "text-purple-600",
    bg: "bg-purple-50",
  },

];

export default function LandingPage() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const navigate = useNavigate();
  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      if (!user.role) {
        navigate('/portal-entry');
      } else if (!user.isEmailVerified && user.role !== 'admin') {
        navigate('/verify-email');
      } else {
        // Direct to appropriate dashboard
        if (user.role === 'hr') navigate('/hr/dashboard');
        else if (user.role === 'jobseeker') navigate('/job-seeker/dashboard');
        else if (user.role === 'admin') navigate('/admin/dashboard');
      }
    }
  }, [user, navigate]);

  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [isPaused]);

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950 flex flex-col items-center justify-start pt-2 md:pt-3 p-4 sm:p-6 lg:p-8 transition-colors duration-200">

      <div className="w-full max-w-5xl mx-auto">
        {/* Top Feature Badge - Center Aligned for All Devices */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="w-full flex justify-center mb-2 md:mb-3"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 text-[10px] font-bold uppercase tracking-wider">
            <Shield size={12} />
            Verified Network
          </div>
        </motion.div>

        {/* Top Branding Section - Aligned Top-Left */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="w-full flex justify-start mb-3 md:mb-4"
        >
          <div className="flex items-center gap-3 md:gap-4 p-0">
            <div className="w-9 h-9 md:w-12 md:h-12 flex items-center justify-center p-0 transition-transform duration-300 group-hover:scale-110">
              <img
                src="/assets/securevitae.png"
                alt="SecureVitae Logo"
                className="w-full h-full object-contain"
              />
            </div>
            <span className="text-xl md:text-3xl font-black bg-gradient-to-r from-emerald-600 to-teal-500 bg-clip-text text-transparent tracking-tighter">
              SecureVitae
            </span>
          </div>
        </motion.div>

        <div className="md:hidden flex flex-col items-center space-y-10 sm:space-y-12">

          <div className="text-center mb-2">
            <h1 className="text-2xl sm:text-4xl font-bold text-slate-900 dark:text-white leading-tight px-2">
              The World's Most <span className="text-emerald-600 dark:text-emerald-400">Trusted</span> Job Portal.
            </h1>
          </div>

          <div className="w-full max-w-[90vw] sm:max-w-md">
            <div
              className="relative h-[320px] sm:h-[380px] overflow-hidden rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 shadow-xl mx-auto"
              onMouseEnter={() => setIsPaused(true)}
              onMouseLeave={() => setIsPaused(false)}
              onTouchStart={() => setIsPaused(true)}
            >
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentSlide}
                  initial={{ opacity: 0, x: 20, scale: 0.95 }}
                  animate={{ opacity: 1, x: 0, scale: 1 }}
                  exit={{ opacity: 0, x: -20, scale: 1.05 }}
                  transition={{ duration: 0.4, ease: "easeOut" }}
                  drag="x"
                  dragConstraints={{ left: 0, right: 0 }}
                  dragElastic={0.2}
                  onDragEnd={(_, info) => {
                    const swipeThreshold = 50;
                    if (info.offset.x > swipeThreshold) {
                      setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
                    } else if (info.offset.x < -swipeThreshold) {
                      setCurrentSlide((prev) => (prev + 1) % slides.length);
                    }
                  }}
                  className="absolute inset-0 flex flex-col items-center justify-center p-6 sm:p-10 text-center cursor-grab active:cursor-grabbing"
                >
                  <div className={cn("p-5 sm:p-6 rounded-2xl mb-5 sm:mb-8 shadow-inner", slides[currentSlide].bg)}>
                    {(() => {
                      const Icon = slides[currentSlide].icon;
                      return <Icon size={40} className={slides[currentSlide].color} />;
                    })()}
                  </div>

                  <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mb-3 sm:mb-4">
                    {slides[currentSlide].title}
                  </h2>

                  <p className="text-slate-600 dark:text-slate-400 text-[13px] sm:text-base leading-relaxed px-1">
                    {slides[currentSlide].description}
                  </p>
                </motion.div>
              </AnimatePresence>

              <div className="absolute bottom-5 sm:bottom-6 left-0 right-0 flex justify-center gap-2 sm:gap-3">
                {slides.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setCurrentSlide(i)}
                    className={cn(
                      "w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full transition-all duration-300 hover:scale-125 focus:outline-none focus:ring-2 focus:ring-emerald-400/50",
                      currentSlide === i
                        ? "w-7 sm:w-10 bg-emerald-600 dark:bg-emerald-500"
                        : "bg-slate-300 dark:bg-slate-700 hover:bg-slate-400 dark:hover:bg-slate-600"
                    )}
                  />
                ))}
              </div>

            </div>
          </div>

          <Button
            size="lg"
            className="gap-2 group px-8 sm:px-10 py-3.5 sm:py-4 text-base sm:text-lg font-semibold transition-all duration-300 hover:shadow-xl hover:shadow-emerald-200/40 dark:hover:shadow-emerald-900/20 active:scale-[0.98] bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl w-full max-w-xs"
            onClick={() => navigate('/portal-entry')}
          >
            Get Started
            <ArrowRight size={20} className="group-hover:translate-x-2 transition-transform duration-300" />
          </Button>

        </div>

        <div className="hidden md:block">
          <div className="flex flex-col md:flex-row items-center gap-12 mb-4 md:mb-6">

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: "easeOut" }}
              className="flex-1 text-left"
            >
              <h1 className="text-5xl md:text-6xl font-bold text-slate-900 dark:text-white mb-2 leading-tight">
                The World's Most <span className="text-emerald-600 dark:text-emerald-400">Trusted</span> Job Portal.
              </h1>

              <p className="text-xl text-slate-500 dark:text-slate-400 mb-4 leading-relaxed max-w-lg">
                SecureVitae ensures a trusted hiring ecosystem by enforcing multi-layer verification for companies, recruiters, and job seekers using official records, domain checks, and intelligent screening.
              </p>

              <Button
                size="lg"
                className="gap-2.5 group px-10 py-4 text-lg font-semibold transition-all duration-300 hover:shadow-xl hover:shadow-emerald-200/40 dark:hover:shadow-emerald-900/30 active:scale-[0.98] rounded-xl"
                onClick={() => navigate('/portal-entry')}
              >
                Get Started
                <ArrowRight size={22} className="group-hover:translate-x-1.5 transition-transform duration-300" />
              </Button>
            </motion.div>

            <div className="flex-1 w-full">
              <div className="relative h-[450px] overflow-hidden rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 shadow-2xl">

                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentSlide}
                    initial={{ opacity: 0, x: 30, scale: 0.95 }}
                    animate={{ opacity: 1, x: 0, scale: 1 }}
                    exit={{ opacity: 0, x: -30, scale: 1.05 }}
                    transition={{ duration: 0.4, ease: "easeOut" }}
                    drag="x"
                    dragConstraints={{ left: 0, right: 0 }}
                    dragElastic={0.2}
                    onDragEnd={(_, info) => {
                      const swipeThreshold = 50;
                      if (info.offset.x > swipeThreshold) {
                        setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
                      } else if (info.offset.x < -swipeThreshold) {
                        setCurrentSlide((prev) => (prev + 1) % slides.length);
                      }
                    }}
                    className="absolute inset-0 flex flex-col items-center justify-center p-12 text-center cursor-grab active:cursor-grabbing"
                  >
                    <div className={cn("p-6 rounded-2xl mb-8 shadow-inner", slides[currentSlide].bg)}>
                      {(() => {
                        const Icon = slides[currentSlide].icon;
                        return <Icon size={56} className={slides[currentSlide].color} />;
                      })()}
                    </div>

                    <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-4">
                      {slides[currentSlide].title}
                    </h2>

                    <p className="text-slate-600 dark:text-slate-400 text-lg leading-relaxed">
                      {slides[currentSlide].description}
                    </p>
                  </motion.div>
                </AnimatePresence>

                <div className="absolute bottom-8 left-0 right-0 flex justify-center gap-3">
                  {slides.map((_, i) => (
                    <button
                      key={i}
                      onClick={() => setCurrentSlide(i)}
                      className={cn(
                        "w-2.5 h-2.5 rounded-full transition-all duration-300 hover:scale-125 focus:outline-none focus:ring-2 focus:ring-emerald-400/50",
                        currentSlide === i
                          ? "w-10 bg-emerald-600 dark:bg-emerald-500"
                          : "bg-slate-300 dark:bg-slate-700 hover:bg-slate-400 dark:hover:bg-slate-600"
                      )}
                    />
                  ))}
                </div>

              </div>
            </div>

          </div>
        </div>

        <motion.div className="grid grid-cols-2 md:grid-cols-4 gap-6 pt-10 md:pt-12 border-t border-slate-100 dark:border-slate-800">
          {[
            { label: "Verified Companies", value: "12,000+" },
            { label: "Trust Score", value: "99.9%" },
            { label: "Fake Jobs Blocked", value: "450k+" },
            { label: "Active Talent", value: "2M+" }
          ].map((stat, i) => (
            <div key={i} className="text-center px-2 sm:px-6 py-4 sm:py-8 rounded-xl border border-amber-100 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
              <div className="text-lg sm:text-3xl font-bold text-slate-900 dark:text-white mb-1 md:mb-2">
                {stat.value}
              </div>
              <div className="text-[10px] sm:text-sm text-slate-500 dark:text-slate-400 font-medium leading-none">
                {stat.label}
              </div>
            </div>
          ))}
        </motion.div>

        {/* Footer Section */}
        <motion.footer
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.5 }}
          className="mt-8 pb-12 w-full border-t border-slate-100 dark:border-slate-800 pt-12"
        >
          {/* Bharat Trust Engine Section */}
          <div className="mb-12 relative overflow-hidden">

            <div className="absolute inset-0 bg-gradient-to-r from-orange-500/5 via-white/0 to-emerald-500/5 blur-3xl opacity-50 pointer-events-none" />
            <div className="relative flex flex-col items-center text-center px-4">

              <div className="relative mb-4">
                <h3 className="text-2xl md:text-4xl font-black text-slate-900 dark:text-white tracking-tight pb-2">
                  Built for <span className="bg-gradient-to-r from-orange-600 via-slate-600 to-emerald-600 bg-clip-text text-transparent">Bharat</span>. Verified for the World.
                </h3>
                <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-24 h-[3px] rounded-full flex overflow-hidden">
                  <div className="flex-1 bg-orange-500" />
                  <div className="flex-1 bg-white" />
                  <div className="flex-1 bg-emerald-500" />
                </div>
              </div>

              <p className="text-[11px] sm:text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em]">
                Empowering 1.4 Billion Aspirations.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-x-6 gap-y-4 mb-12 text-sm font-medium text-slate-600 dark:text-slate-400 font-bold uppercase tracking-widest text-[10px]">
            <Link to="/privacy" className="hover:text-emerald-600 transition-colors">Privacy Policy</Link>
            <Link to="/terms" className="hover:text-emerald-600 transition-colors">Terms of Service</Link>
            <Link to="/contact" className="hover:text-emerald-600 transition-colors">Contact</Link>
          </div>

          <div className="flex flex-col items-center justify-center p-4 sm:p-8 rounded-xl sm:rounded-3xl bg-gradient-to-b from-white to-slate-50 dark:from-slate-900 dark:to-slate-950 border border-slate-200 dark:border-slate-800 shadow-xl shadow-emerald-500/5 w-full mx-auto relative overflow-hidden group">
            <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/10 to-teal-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

            <div className="relative z-10 w-full flex flex-col items-center gap-4 sm:gap-6">
              <div className="text-slate-900 dark:text-white font-black text-[11px] sm:text-xl lg:text-2xl text-center flex flex-col sm:flex-row items-center gap-2 sm:gap-3 justify-center tracking-tight leading-tight">
                <span>© 2026 SecureVitae.</span>
                <div className="flex items-center gap-1.5">
                  <span>Made with</span>
                  <Heart size={18} className="fill-rose-500 text-rose-500 animate-pulse w-3.5 h-3.5 sm:w-5 sm:h-5" />
                  <span>by The SecureVitae Team</span>
                </div>
              </div>

              <div className="flex flex-col items-center gap-3">
                <div className="flex flex-wrap items-center justify-center gap-x-3 sm:gap-x-4 gap-y-1.5 text-emerald-600 dark:text-emerald-400 text-[9px] sm:text-xs font-black tracking-[0.1em] sm:tracking-[0.3em] uppercase opacity-90">
                  <span className="hidden sm:inline opacity-30 select-none">/</span>
                  <span>Verified Trust</span>
                  <span className="w-1 h-1 rounded-full bg-emerald-500/40" />
                  <span>Neural Matching</span>
                  <span className="w-1 h-1 rounded-full bg-emerald-500/40" />
                  <span>Bharat First</span>
                  <span className="hidden sm:inline opacity-30 select-none">/</span>
                </div>

                <div className="text-[9px] sm:text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-[0.25em] pt-1">
                  Founded by <span className="text-slate-900 dark:text-white">Veldurthi Sanjay</span>
                </div>
              </div>
            </div>
          </div>
        </motion.footer>

      </div>
    </div>
  );
}
