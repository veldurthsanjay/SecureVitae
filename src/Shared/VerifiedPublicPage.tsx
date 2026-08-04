import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { ShieldCheck, CheckCircle2, XCircle, Briefcase, GraduationCap, Linkedin, Award, MapPin, Loader2, ExternalLink } from 'lucide-react';
import { doc, getDoc, updateDoc, increment } from 'firebase/firestore';
import { db } from './lib/firebase';
import { Helmet } from 'react-helmet-async';
import { Button } from './Button';

interface VerifiedProfile {
  name: string;
  headline: string;
  location: string;
  verifiedAt: any;
  identityVerified: boolean;
  experienceVerified: boolean;
  educationVerified: boolean;
  linkedinVerified: boolean;
  certificationVerified: boolean;
  verifiedCompany?: string;
  verifiedTitle?: string;
  verifiedCollege?: string;
  verifiedDegree?: string;
  verifiedCertName?: string;
  verifiedCertIssuer?: string;
  qrScanCount: number;
}

export default function VerifiedPublicPage() {
  const { userId } = useParams<{ userId: string }>();
  const navigate = useNavigate();
  const [profile, setProfile] = useState<VerifiedProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (!userId) { setNotFound(true); setLoading(false); return; }
    const fetchAndCount = async () => {
      try {
        const ref = doc(db, 'verified_profiles', userId);
        const snap = await getDoc(ref);
        if (!snap.exists()) { setNotFound(true); return; }
        setProfile(snap.data() as VerifiedProfile);
        // Fire-and-forget scan counter update
        updateDoc(ref, { qrScanCount: increment(1) }).catch(() => {});
      } catch {
        setNotFound(true);
      } finally {
        setLoading(false);
      }
    };
    fetchAndCount();
  }, [userId]);

  const verifiedAt = profile?.verifiedAt?.toDate
    ? profile.verifiedAt.toDate().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
    : profile?.verifiedAt
      ? new Date(profile.verifiedAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
      : 'Recently';

  const verifications = [
    { 
      label: 'Identity & KYC', 
      verified: profile?.identityVerified, 
      desc: 'Verified ID matches profile credentials.', 
      icon: ShieldCheck 
    },
    { 
      label: 'Employment History', 
      verified: profile?.experienceVerified, 
      desc: profile?.experienceVerified && profile.verifiedCompany
        ? `Verified: ${profile.verifiedTitle || 'Professional Role'} at ${profile.verifiedCompany}.`
        : 'Current role, company, and tenure verified via reference check.', 
      icon: Briefcase 
    },
    { 
      label: 'Educational Degree', 
      verified: profile?.educationVerified, 
      desc: profile?.educationVerified && profile.verifiedCollege
        ? `Verified: ${profile.verifiedDegree || 'Degree'} from ${profile.verifiedCollege}.`
        : 'Highest educational degree validated against academic records.', 
      icon: GraduationCap 
    },
    { 
      label: 'Social & Identity Match', 
      verified: profile?.linkedinVerified, 
      desc: 'LinkedIn profile and email check confirmed.', 
      icon: Linkedin 
    },
    { 
      label: 'Professional Certifications', 
      verified: profile?.certificationVerified, 
      desc: profile?.certificationVerified && profile.verifiedCertName
        ? `Verified: ${profile.verifiedCertName} issued by ${profile.verifiedCertIssuer || 'authorized issuer'}.`
        : 'Supporting technical certificates verified with issuer registry.', 
      icon: Award 
    },
  ];

  if (loading) return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center">
      <Loader2 className="text-emerald-400 animate-spin" size={40} />
    </div>
  );

  if (notFound || !profile) return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-6 text-center">
      <XCircle size={52} className="text-red-500 mb-4" />
      <h1 className="text-2xl font-black text-white mb-2">Verification Inactive</h1>
      <p className="text-slate-400 mb-6 max-w-sm">This link is either invalid or this user credentials are still undergoing validation.</p>
      <Button onClick={() => navigate('/')} className="bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold px-6 py-3 rounded-2xl">
        Go to Home
      </Button>
    </div>
  );

  return (
    <>
      <Helmet>
        <title>Verification Portal | SecureVitae</title>
        <meta name="description" content={`Verified credentials for ${profile!.name}. Verified by SecureVitae.`} />
      </Helmet>

      <div className="min-h-screen bg-gradient-to-b from-[#090d16] to-[#04060b] text-slate-100 flex flex-col items-center p-4 sm:p-8">
        
        {/* Top Header */}
        <header className="w-full max-w-xl flex items-center justify-between mb-12 mt-4">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigate('/')}>
            <div className="w-7 h-7 rounded-lg bg-emerald-500/20 border border-emerald-500/35 flex items-center justify-center">
              <ShieldCheck size={16} className="text-emerald-400" />
            </div>
            <span className="text-white font-black text-base tracking-tight">SecureVitae</span>
          </div>
          <div className="flex items-center gap-1.5 bg-emerald-500/10 border border-emerald-500/20 rounded-full px-3 py-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-[9px] font-black text-emerald-400 uppercase tracking-widest">Active Certificate</span>
          </div>
        </header>

        <main className="w-full max-w-xl flex flex-col gap-6">
          {/* Hero Profile Card */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="relative"
          >
            {/* Soft glow */}
            <div className="absolute inset-0 bg-emerald-500/5 rounded-3xl blur-3xl pointer-events-none" />

            <div className="relative bg-slate-900/60 backdrop-blur-xl border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-xl">
              
              {/* Profile Details */}
              <div className="flex items-start gap-4 mb-6">
                <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center shrink-0">
                  <span className="text-xl font-black text-emerald-400">{profile!.name.charAt(0).toUpperCase()}</span>
                </div>
                <div className="min-w-0">
                  <h1 className="text-xl font-black text-white tracking-tight">{profile!.name}</h1>
                  <p className="text-slate-400 text-xs mt-0.5">{profile!.headline}</p>
                  {profile!.location && (
                    <div className="flex items-center gap-1 text-slate-500 text-[10px] uppercase font-bold tracking-wider mt-1.5">
                      <MapPin size={11} className="text-slate-600" /> <span>{profile!.location}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Status Header */}
              <div className="border-t border-slate-800/80 pt-5 flex flex-col gap-4">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-500 font-bold uppercase tracking-wider">Credential Check</span>
                  <span className="text-slate-400 font-medium">Verified: {verifiedAt}</span>
                </div>

                {/* Validation Checklist - clean vertical items */}
                <div className="flex flex-col gap-3">
                  {verifications.map(({ label, verified, desc, icon: Icon }) => (
                    <div
                      key={label}
                      className={`flex gap-3.5 p-3 rounded-2xl border transition-all ${
                        verified
                          ? 'bg-slate-900/80 border-emerald-500/10 text-slate-200'
                          : 'bg-slate-900/30 border-slate-800/50 text-slate-500'
                      }`}
                    >
                      <div className={`p-2 rounded-xl h-9 w-9 flex items-center justify-center shrink-0 ${
                        verified ? 'bg-emerald-500/10 text-emerald-400' : 'bg-slate-800/50 text-slate-600'
                      }`}>
                        <Icon size={16} />
                      </div>
                      <div className="min-w-0 text-left">
                        <div className="flex items-center gap-2">
                          <p className="text-xs font-black tracking-tight">{label}</p>
                          <span className={`text-[8px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded-md ${
                            verified ? 'bg-emerald-500/10 text-emerald-400' : 'bg-slate-800 text-slate-600'
                          }`}>
                            {verified ? '✓ Verified' : '—'}
                          </span>
                        </div>
                        <p className="text-[10px] text-slate-500 mt-0.5 leading-relaxed">{desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          </motion.div>

          {/* CTA Conversion Box */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="bg-slate-900/40 border border-slate-800 rounded-3xl p-6 flex flex-col sm:flex-row gap-4 items-center justify-between text-center sm:text-left"
          >
            <div className="max-w-xs">
              <h3 className="text-white font-black text-sm mb-0.5">Want pre-verified trust?</h3>
              <p className="text-slate-400 text-[11px] leading-relaxed">
                Join SecureVitae to hire verified professionals or get your own profile badge.
              </p>
            </div>
            <div className="flex gap-2 w-full sm:w-auto">
              <Button onClick={() => navigate('/signup')} className="flex-1 sm:flex-initial py-2.5 px-4 bg-emerald-500 hover:bg-emerald-600 text-slate-950 text-xs font-black rounded-xl">
                Get Started
              </Button>
              <Button onClick={() => navigate('/login')} className="flex-1 sm:flex-initial py-2.5 px-4 bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold rounded-xl border border-slate-700/50">
                Log In
              </Button>
            </div>
          </motion.div>

          {/* Clean minimal footer */}
          <footer className="text-center text-[9px] text-slate-600 uppercase tracking-widest font-black py-4 mt-4">
            Powered by SecureVitae Verification AI Network
          </footer>
        </main>
      </div>
    </>
  );
}
