import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { Shield, CheckCircle, Users, Lock, ArrowRight, UserCheck, Sparkles } from 'lucide-react';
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
    title: "SecureVitae Mission",
    description:
      "Building the world's most trusted hiring ecosystem where talent meets opportunity without fear.",
    icon: Users,
    color: "text-purple-600",
    bg: "bg-purple-50",
  },
  {
    title: "AI Mastering",
    description:
      "Offering a wide range of AI integrations—from 'Magic Write' job descriptions to instant application summaries—making hiring smart and safe.",
    icon: Sparkles,
    color: "text-violet-600",
    bg: "bg-violet-50",
  },
];

export default function LandingPage() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const navigate = useNavigate();
  const { user } = useAuth();

  useEffect(() => {
    if (user) navigate('/role-selection');
  }, [user, navigate]);

  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [isPaused]);

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950 flex flex-col items-center justify-start pt-6 md:pt-0 md:justify-center p-4 sm:p-6 lg:p-8 transition-colors duration-200">

      <div className="w-full max-w-5xl mx-auto">

        <div className="md:hidden flex flex-col items-center space-y-10 sm:space-y-12">

          <div className="text-center mb-2">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 text-xs sm:text-sm font-bold uppercase tracking-wider mb-5">
              <Shield size={14} />
              Verified Network
            </div>

            <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white leading-tight">
              The World's Most <span className="text-emerald-600 dark:text-emerald-400">Trusted</span> Job Portal.
            </h1>
          </div>

          <div className="w-full max-w-[90vw] sm:max-w-md">
            <div
              className="relative h-[320px] sm:h-[380px] overflow-hidden rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 shadow-xl mx-auto"
              onMouseEnter={() => setIsPaused(true)}
              onMouseLeave={() => setIsPaused(false)}
              onTouchStart={() => setIsPaused(true)}
            >
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentSlide}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 1.05 }}
                  transition={{ duration: 0.4 }}
                  className="absolute inset-0 flex flex-col items-center justify-center p-6 sm:p-10 text-center"
                >
                  <div className={cn("p-5 sm:p-6 rounded-3xl mb-5 sm:mb-8 shadow-inner", slides[currentSlide].bg)}>
                    {(() => {
                      const Icon = slides[currentSlide].icon;
                      return <Icon size={40} className={slides[currentSlide].color} />;
                    })()}
                  </div>

                  <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mb-3 sm:mb-4">
                    {slides[currentSlide].title}
                  </h2>

                  <p className="text-slate-600 dark:text-slate-400 text-sm sm:text-base leading-relaxed px-2">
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
            className="gap-2 group px-10 sm:px-12 py-4 sm:py-5 text-base sm:text-lg font-semibold transition-all duration-300 hover:shadow-xl hover:shadow-emerald-200/40 dark:hover:shadow-emerald-900/20 active:scale-[0.98] bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl w-full max-w-xs"
            onClick={() => navigate('/login')}
          >
            Get Started
            <ArrowRight size={22} className="group-hover:translate-x-2 transition-transform duration-300" />
          </Button>

        </div>

        <div className="hidden md:block">
          <div className="flex flex-col md:flex-row items-center gap-12 mb-16">

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: "easeOut" }}
              className="flex-1 text-left"
            >
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 text-xs font-bold uppercase tracking-wider mb-6">
                <Shield size={14} />
                Verified Network
              </div>

              <h1 className="text-5xl md:text-6xl font-bold text-slate-900 dark:text-white mb-6 leading-tight">
                The World's Most <span className="text-emerald-600 dark:text-emerald-400">Trusted</span> Job Portal.
              </h1>

              <p className="text-xl text-slate-500 dark:text-slate-400 mb-8 leading-relaxed max-w-lg">
                SecureVitae eliminates fake job postings through multi-layer verification of companies and recruiters using public corporate records and internal checks.
              </p>

              <Button
                size="lg"
                className="gap-2 group px-8 transition-all duration-300 hover:shadow-lg hover:shadow-emerald-100/70 dark:hover:shadow-emerald-900/20 active:scale-[0.98]"
                onClick={() => navigate('/login')}
              >
                Get Started
                <ArrowRight size={20} className="group-hover:translate-x-1.5 transition-transform duration-300" />
              </Button>
            </motion.div>

            <div className="flex-1 w-full">
              <div className="relative h-[450px] overflow-hidden rounded-3xl bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 shadow-2xl">

                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentSlide}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 1.05 }}
                    transition={{ duration: 0.4 }}
                    className="absolute inset-0 flex flex-col items-center justify-center p-12 text-center"
                  >
                    <div className={cn("p-6 rounded-3xl mb-8 shadow-inner", slides[currentSlide].bg)}>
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
            <div key={i} className="text-center px-4 sm:px-6 py-6 sm:py-8 rounded-2xl border border-amber-100 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
              <div className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mb-2">
                {stat.value}
              </div>
              <div className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 font-medium">
                {stat.label}
              </div>
            </div>
          ))}
        </motion.div>

      </div>
    </div>
  );
}