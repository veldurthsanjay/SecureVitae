import React, { useEffect, useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { doc, getDoc } from 'firebase/firestore';
import { db } from './lib/firebase';
import { motion } from 'motion/react';
import { QRCodeCanvas } from 'qrcode.react';
import { 
  ShieldCheck, Loader2, Award, Briefcase, Calendar, Globe, Mail, 
  ExternalLink, Home, ShieldX
} from 'lucide-react';
import { Card } from './Card';
import { Button } from './Button';
import { Badge } from './Badge';

export default function PublicVerificationProfile() {
  const { userId } = useParams<{ userId: string }>();
  const navigate = useNavigate();
  
  const [profile, setProfile] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchPublicProfile() {
      if (!userId) {
        setError('Missing credential identification.');
        setLoading(false);
        return;
      }

      try {
        const docRef = doc(db, 'users', userId);
        const docSnap = await getDoc(docRef);
        
        if (docSnap.exists()) {
          const data = docSnap.data();
          // Ensure it belongs to a jobseeker and is approved/verified
          if (data.role === 'jobseeker' && data.verificationStatus === 'approved') {
            setProfile({ id: docSnap.id, ...data });
          } else {
            setError('This credential profile has not completed verification or is not authorized.');
          }
        } else {
          setError('Public credentials profile not found.');
        }
      } catch (err: any) {
        console.error('Error fetching public profile:', err);
        setError('Failed to securely load the trust profile.');
      } finally {
        setLoading(false);
      }
    }

    fetchPublicProfile();
  }, [userId]);

  const origin = typeof window !== 'undefined' ? window.location.origin : 'https://securevitae.in';
  const verifyUrl = `${origin}/verify/${userId}`;

  // Issue date calculation based on current month
  const issueDate = useMemo(() => {
    return new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  }, []);

  // Compute Credential ID based on user ID
  const credentialId = useMemo(() => {
    if (!profile) return '';
    const cleanId = (profile.id || 'xxxx').replace(/[^a-zA-Z0-9]/g, '');
    const prefix = cleanId.substring(0, 6).toUpperCase();
    const suffix = cleanId.substring(cleanId.length - 6).toUpperCase();
    return `SV-${prefix}-${suffix}`;
  }, [profile]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-6 text-white">
        <Loader2 className="animate-spin text-emerald-400 mb-4" size={40} />
        <p className="text-sm font-bold text-slate-400">Decrypting SecureVitae™ Credentials Protocol...</p>
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-6 relative overflow-hidden">
        {/* Glow */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(239,68,68,0.05),transparent_70%)] pointer-events-none" />

        <div className="max-w-md w-full relative z-10">
          <Card className="bg-slate-900 border border-slate-800 p-8 rounded-[2rem] text-center flex flex-col items-center">
            <div className="w-16 h-16 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center mb-6">
              <ShieldX className="text-red-500" size={32} />
            </div>
            
            <h1 className="text-2xl font-bold text-white mb-3">Verification Profile Not Found</h1>
            <p className="text-slate-400 text-sm leading-relaxed mb-8">
              {error || 'The requested verification credentials profile could not be found or has not been fully approved yet.'}
            </p>

            <Button 
              onClick={() => navigate('/')} 
              className="w-full py-3 font-bold bg-slate-800 hover:bg-slate-700 text-white rounded-xl flex items-center justify-center gap-2"
            >
              <Home size={16} />
              Return to Homepage
            </Button>
          </Card>
        </div>
      </div>
    );
  }  const sDetails = profile?.seekerVerificationDetails;
  const expDetails = sDetails?.latestExperience;
  const certDetails = sDetails?.certification;
  const isFresher = expDetails?.isFresher === true;

  return (
    <div className="min-h-screen bg-[#05080e] text-white p-4 sm:p-8 flex flex-col items-center relative overflow-hidden">
      {/* Dynamic background glows */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-emerald-500/5 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-teal-500/5 rounded-full blur-[120px]" />
      </div>

      {/* Top Protocol Header */}
      <div className="w-full max-w-5xl flex items-center justify-between pb-6 mb-8 border-b border-slate-800/80 relative z-10">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-emerald-500/10 border border-emerald-500/25 rounded-lg">
            <ShieldCheck size={18} className="text-emerald-400" />
          </div>
          <span className="text-sm font-black tracking-tight text-white uppercase">SecureVitae™ Verified Profile</span>
        </div>
        <a 
          href="/" 
          className="text-xs font-bold text-slate-400 hover:text-emerald-400 flex items-center gap-1.5 transition-colors"
        >
          <span>securevitae.in</span>
          <ExternalLink size={12} />
        </a>
      </div>

      <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-start relative z-10 mb-16">
        
        {/* Left Side: Centerpiece Redesigned Verified Badge */}
        <div className="lg:col-span-5 flex flex-col items-center w-full">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="relative w-72 rounded-[32px] p-8 flex flex-col items-center gap-6 shadow-[0_20px_50px_rgba(16,185,129,0.12)] border border-emerald-500/15"
            style={{ 
              backgroundColor: '#05080e',
            }}
          >
            {/* Badge Glow */}
            <div className="absolute inset-0 bg-gradient-to-b from-emerald-500/5 to-transparent rounded-[32px] pointer-events-none" />

            {/* Brand header */}
            <div className="flex items-center justify-between w-full pb-4 border-b border-slate-800/50">
              <div className="flex items-center gap-1.5">
                <div className="w-5 h-5 rounded bg-emerald-500/10 border border-emerald-500/35 flex items-center justify-center">
                  <ShieldCheck size={11} className="text-emerald-400 stroke-[3]" />
                </div>
                <span className="text-[10px] font-black text-white tracking-widest uppercase">SecureVitae</span>
              </div>
              <span className="text-[8px] font-black uppercase tracking-widest text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">Verified</span>
            </div>

            {/* QR code */}
            <div className="bg-white rounded-[24px] p-4 shadow-lg shrink-0 border border-emerald-500/10">
              <QRCodeCanvas
                value={verifyUrl}
                size={144}
                level="H"
                bgColor="#ffffff"
                fgColor="#05080e"
              />
            </div>

            {/* Candidate Details */}
            <div className="text-center w-full">
              <h3 className="text-white font-black text-lg tracking-tight leading-none mb-1.5">{profile.name}</h3>
              <p className="text-[9.5px] font-black tracking-widest uppercase truncate px-1 text-emerald-400">
                {profile.headline || (expDetails?.isFresher ? 'Academic Graduate' : expDetails?.title) || 'Verified Professional'}
              </p>
            </div>

            {/* Metadata block (Issue Date, Credential ID) */}
            <div className="w-full rounded-2xl p-3 flex flex-col gap-2 bg-slate-950/50 border border-slate-800/60">
              <div className="flex justify-between items-center text-[8px] font-bold text-slate-400">
                <span>ISSUE DATE</span>
                <span className="font-black text-slate-200">{issueDate}</span>
              </div>
              <div className="flex justify-between items-center text-[8px] font-bold text-slate-400">
                <span>CREDENTIAL ID</span>
                <span className="font-black tracking-wide text-emerald-400">{credentialId}</span>
              </div>
            </div>

            {/* Footer protocol */}
            <p className="text-[7px] font-black uppercase tracking-widest mt-1 text-slate-500">
              SecureVitae Trust Protocol Verified
            </p>
          </motion.div>
        </div>

        {/* Right Side: Credential Details */}
        <div className="lg:col-span-7 space-y-6 w-full">
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="p-6 sm:p-8 bg-slate-900/50 border border-slate-800 rounded-3xl"
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-emerald-400">
                <ShieldCheck size={20} />
              </div>
              <div>
                <h2 className="text-lg font-black text-white">Trust Profile Audit Checklist</h2>
                <p className="text-xs text-slate-400">SecureVitae AI Verification Details</p>
              </div>
            </div>

            <div className="space-y-4">
              {[
                { label: 'Candidate Identity', verified: true, desc: 'Profile identity verified via signup audit protocol.' },
                { label: 'Primary Email Address', verified: profile.isEmailVerified, desc: 'Electronic email verification certified.' },
                // Only show Work Experience signal if not fresher
                ...(!isFresher && expDetails ? [{
                  label: 'Work Experience Credentials',
                  verified: true,
                  desc: `Employment history validated for: ${expDetails.title} at ${expDetails.company}.`
                }] : []),
                // Only show Education signal if fresher
                ...(isFresher && expDetails ? [{
                  label: 'Education Credentials',
                  verified: true,
                  desc: `Academic degree verified: ${expDetails.title} from ${expDetails.company}.`
                }] : []),
                // Show Certification signal if present
                ...(certDetails?.title ? [{
                  label: 'Professional Certification',
                  verified: true,
                  desc: `Top certification verified: ${certDetails.title} (${certDetails.issuer}).`
                }] : [])
              ].map((item, idx) => (
                <div key={idx} className="p-4 bg-slate-950/40 border border-slate-800/80 rounded-2xl flex items-start gap-4">
                  <div className="w-5 h-5 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 mt-0.5 shrink-0">
                    <ShieldCheck size={12} className="stroke-[2.5]" />
                  </div>
                  <div>
                    <h4 className="text-xs font-black text-slate-200">{item.label}</h4>
                    <p className="text-[10px] text-slate-500 mt-0.5">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Verified Employment Experience */}
          {!isFresher && expDetails && (
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="p-6 sm:p-8 bg-slate-900/50 border border-slate-800 rounded-3xl"
            >
              <div className="flex items-center gap-2 mb-6">
                <Briefcase size={18} className="text-emerald-400" />
                <h3 className="text-sm font-black text-white uppercase tracking-wider">Verified Professional Experience</h3>
              </div>
              <div className="p-5 bg-slate-950/40 border border-slate-800 rounded-2xl space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 text-xs">
                  <div>
                    <p className="text-slate-500 font-bold uppercase tracking-wider text-[9px]">Job Title</p>
                    <p className="font-bold text-white mt-1">{expDetails.title}</p>
                  </div>
                  <div>
                    <p className="text-slate-500 font-bold uppercase tracking-wider text-[9px]">Company / Organization</p>
                    <p className="font-bold text-white mt-1">{expDetails.company}</p>
                  </div>
                  <div>
                    <p className="text-slate-500 font-bold uppercase tracking-wider text-[9px]">Employment Period</p>
                    <p className="font-bold text-white mt-1">
                      {expDetails.startDate} to {expDetails.isCurrentlyWorking ? 'Present' : expDetails.endDate}
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-500 font-bold uppercase tracking-wider text-[9px]">Employment Type</p>
                    <p className="font-bold text-white mt-1">{expDetails.employmentType}</p>
                  </div>
                  {expDetails.workEmail && (
                    <div>
                      <p className="text-slate-500 font-bold uppercase tracking-wider text-[9px]">Corporate Email Address</p>
                      <p className="font-bold text-white mt-1 flex items-center gap-1.5">
                        <span>{expDetails.workEmail}</span>
                        {expDetails.workEmailVerified && (
                          <span className="text-[8px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-1.5 py-0.5 rounded font-black uppercase tracking-wider">Verified OTP</span>
                        )}
                      </p>
                    </div>
                  )}
                  {expDetails.verificationDocType && (
                    <div>
                      <p className="text-slate-500 font-bold uppercase tracking-wider text-[9px]">Proof Document Type</p>
                      <p className="font-bold text-white mt-1 text-[11px]">{expDetails.verificationDocType}</p>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {/* Verified Education */}
          {isFresher && expDetails && (
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="p-6 sm:p-8 bg-slate-900/50 border border-slate-800 rounded-3xl"
            >
              <div className="flex items-center gap-2 mb-6">
                <Award size={18} className="text-emerald-400" />
                <h3 className="text-sm font-black text-white uppercase tracking-wider">Verified Educational Details</h3>
              </div>
              <div className="p-5 bg-slate-950/40 border border-slate-800 rounded-2xl space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 text-xs">
                  <div>
                    <p className="text-slate-500 font-bold uppercase tracking-wider text-[9px]">Degree / Qualification</p>
                    <p className="font-bold text-white mt-1">{expDetails.title}</p>
                  </div>
                  <div>
                    <p className="text-slate-500 font-bold uppercase tracking-wider text-[9px]">Institution / University</p>
                    <p className="font-bold text-white mt-1">{expDetails.company}</p>
                  </div>
                  <div>
                    <p className="text-slate-500 font-bold uppercase tracking-wider text-[9px]">Academic Period</p>
                    <p className="font-bold text-white mt-1">
                      {expDetails.startDate} to {expDetails.isCurrentlyWorking ? 'Present' : expDetails.endDate}
                    </p>
                  </div>
                  {expDetails.verificationDocType && (
                    <div>
                      <p className="text-slate-500 font-bold uppercase tracking-wider text-[9px]">Verification Document Type</p>
                      <p className="font-bold text-white mt-1 text-[11px]">{expDetails.verificationDocType}</p>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {/* Verified Certification */}
          {certDetails?.title && (
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.4 }}
              className="p-6 sm:p-8 bg-slate-900/50 border border-slate-800 rounded-3xl"
            >
              <div className="flex items-center gap-2 mb-6">
                <Award size={18} className="text-emerald-400" />
                <h3 className="text-sm font-black text-white uppercase tracking-wider">Verified Certification</h3>
              </div>
              <div className="p-5 bg-slate-950/40 border border-slate-800 rounded-2xl space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 text-xs">
                  <div>
                    <p className="text-slate-500 font-bold uppercase tracking-wider text-[9px]">Certification Title</p>
                    <p className="font-bold text-white mt-1">{certDetails.title}</p>
                  </div>
                  <div>
                    <p className="text-slate-500 font-bold uppercase tracking-wider text-[9px]">Issuing Organization</p>
                    <p className="font-bold text-white mt-1">{certDetails.issuer}</p>
                  </div>
                  <div>
                    <p className="text-slate-500 font-bold uppercase tracking-wider text-[9px]">Issue Date</p>
                    <p className="font-bold text-white mt-1">{certDetails.issueDate}</p>
                  </div>
                  <div>
                    <p className="text-slate-500 font-bold uppercase tracking-wider text-[9px]">Expiration Date</p>
                    <p className="font-bold text-white mt-1">
                      {certDetails.doesNotExpire ? 'Does Not Expire' : certDetails.expirationDate}
                    </p>
                  </div>
                  {certDetails.credentialUrl && (
                    <div>
                      <p className="text-slate-500 font-bold uppercase tracking-wider text-[9px]">Credential Link</p>
                      <p className="mt-1">
                        <a 
                          href={certDetails.credentialUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-bold text-emerald-400 hover:underline flex items-center gap-1"
                        >
                          <span>View Credential</span>
                          <ExternalLink size={10} />
                        </a>
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}


        </div>

      </div>

      {/* Recruiter Notice / CTA */}
      <div className="w-full max-w-5xl mt-6 relative z-10 text-center text-xs text-slate-500">
        <p>
          SecureVitae™ verifies job candidate profiles with decentralized audit cryptography to guarantee 100% resume integrity.
        </p>
        <p className="mt-1">
          Are you hiring?{' '}
          <a href="/signup" className="text-emerald-400 hover:underline font-bold">
            Sign up as Employer
          </a>
        </p>
      </div>

    </div>
  );
}
