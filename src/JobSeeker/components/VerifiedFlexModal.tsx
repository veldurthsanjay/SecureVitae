import React, { useRef, useState, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { QRCodeCanvas } from 'qrcode.react';
import html2canvas from 'html2canvas';
import {
  ShieldCheck, Download, Linkedin, Check, X, ExternalLink, Shield
} from 'lucide-react';
import { Button } from '../../Shared/Button';
import { useToast } from '../../Shared/context/ToastContext';

interface VerifiedFlexModalProps {
  user: any;
  onClose: () => void;
  onNavigateJobs: () => void;
}

export function VerifiedFlexModal({ user, onClose, onNavigateJobs }: VerifiedFlexModalProps) {
  const { success: showSuccess } = useToast();
  const badgeRef = useRef<HTMLDivElement>(null);
  const [downloading, setDownloading] = useState(false);

  const origin = typeof window !== 'undefined' ? window.location.origin : 'https://securevitae.com';
  const verifyUrl = `${origin}/verify/${user.id}`;
  const linkedinShareUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(`https://securevitae.com/verify/${user.id}`)}`;

  // Generate Issue Date (Current Month & Year)
  const issueDate = useMemo(() => {
    return new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  }, []);

  // Generate a premium official Credential ID based on user.id
  const credentialId = useMemo(() => {
    const cleanId = (user.id || 'xxxx').replace(/[^a-zA-Z0-9]/g, '');
    const prefix = cleanId.substring(0, 6).toUpperCase();
    const suffix = cleanId.substring(cleanId.length - 6).toUpperCase();
    return `SV-${prefix}-${suffix}`;
  }, [user.id]);

  const linkedInCaption = `?? Just became a SecureVitae Verified Professional — and it changes everything. ?\n\nBefore I apply for any role, my identity, work history, and education are independently verified. Recruiters know I'm real before the first call.\n\nScan the QR code on my resume or click the link below to see my verified credentials.\n\nThe hiring game is changing. Are you verified yet? ??\n\n?? ${verifyUrl}\n\n#SecureVitae #VerifiedProfessional #OpenToWork #Hiring #JobSearch #TrustFirst`;

  const handleDownload = useCallback(async () => {
    if (!badgeRef.current) return;
    setDownloading(true);
    try {
      const canvas = await html2canvas(badgeRef.current, {
        scale: 3, // High definition capture
        backgroundColor: '#05080e',
        useCORS: true,
        logging: false,
      });
      const dataURL = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.href = dataURL;
      link.download = `SecureVitae-Verified-${user.name?.replace(/\s+/g, '-') || 'Badge'}.png`;
      link.click();
      showSuccess('Verification badge downloaded successfully!');
    } catch (err) {
      console.error('Download failed:', err);
    } finally {
      setDownloading(false);
    }
  }, [user.name, showSuccess]);

  const handleShareLinkedIn = useCallback(async () => {
    try {
      // 1. Automatically copy the caption to clipboard
      await navigator.clipboard.writeText(linkedInCaption);
      showSuccess('LinkedIn post copied to clipboard!');
    } catch {
      // Fallback copy
      const el = document.createElement('textarea');
      el.value = linkedInCaption;
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
      showSuccess('LinkedIn post copied to clipboard!');
    }
    
    // 2. Open LinkedIn Share URL in a new tab
    window.open(linkedinShareUrl, '_blank', 'noopener,noreferrer');
  }, [linkedInCaption, linkedinShareUrl, showSuccess]);

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[100] flex items-start md:items-center justify-center bg-slate-950/90 backdrop-blur-md p-4 overflow-y-auto"
      >
        {/* Subtle background glow */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(16,185,129,0.06),transparent_70%)] pointer-events-none" />

        <motion.div
          initial={{ scale: 0.95, y: 12, opacity: 0 }}
          animate={{ scale: 1, y: 0, opacity: 1 }}
          exit={{ scale: 0.95, y: 12, opacity: 0 }}
          transition={{ type: 'spring', damping: 28, stiffness: 160 }}
          className="bg-slate-900/90 rounded-3xl shadow-2xl w-full max-w-3xl relative overflow-hidden border border-slate-800 my-4 flex flex-col"
        >
          {/* Close Button */}
          <button
            onClick={onClose}
            className="absolute top-5 right-5 z-20 p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800/60 transition-all"
          >
            <X size={18} />
          </button>

          {/* Grid Layout: Stacks on mobile, side-by-side on desktop */}
          <div className="p-6 sm:p-10 flex flex-col md:flex-row items-center gap-8 md:gap-10 relative z-10 w-full">
            
            {/* Left Column: Verification Copy & Actions */}
            <div className="flex-1 flex flex-col items-center md:items-start text-center md:text-left w-full">
              
              {/* Premium Shield Checkmark Icon */}
              <div className="flex flex-col md:flex-row items-center gap-4 mb-6">
                <div className="w-12 h-12 bg-emerald-500/10 rounded-xl border border-emerald-500/30 flex items-center justify-center relative shrink-0 shadow-[0_0_15px_rgba(16,185,129,0.1)]">
                  <ShieldCheck size={26} className="text-emerald-400 stroke-[2]" />
                </div>
                
                <div>
                  <h2 className="text-2xl font-black text-white tracking-tight leading-none">Account Successfully Verified</h2>
                  <p className="text-emerald-400/90 text-[10px] font-black uppercase tracking-widest mt-1.5">Verified once. Trusted everywhere.</p>
                </div>
              </div>

              <p className="text-slate-400 text-sm leading-relaxed mb-6 max-w-sm">
                Your professional identity has been successfully validated by SecureVitae AI. Your digital credential can now be securely shared across LinkedIn, resumes, portfolios, and job platforms.
              </p>

              {/* Action Buttons */}
              <div className="w-full max-w-md space-y-3.5">
                {/* Download Badge (PNG) */}
                <Button
                  onClick={handleDownload}
                  disabled={downloading}
                  className="w-full py-3.5 bg-emerald-500 hover:bg-emerald-600 disabled:bg-emerald-700 text-slate-950 font-black text-sm rounded-2xl shadow-xl shadow-emerald-500/10 flex items-center justify-center gap-2 transition-all duration-200"
                >
                  {downloading ? (
                    <span className="flex items-center gap-2">
                      <span className="animate-spin rounded-full w-4 h-4 border-2 border-slate-950 border-t-transparent" />
                      Generating Badge...
                    </span>
                  ) : (
                    <>
                      <Download size={15} className="stroke-[2.5]" />
                      Download Verification Badge
                    </>
                  )}
                </Button>

                {/* Share on LinkedIn */}
                <Button
                  onClick={handleShareLinkedIn}
                  className="w-full py-3.5 bg-[#0A66C2] hover:bg-[#004182] text-white font-black text-sm rounded-2xl flex items-center justify-center gap-2 transition-all shadow-lg shadow-blue-500/5"
                >
                  <Linkedin size={16} />
                  Share on LinkedIn
                </Button>

                {/* Explore Link */}
                <div className="pt-2 text-center md:text-left">
                  <button
                    onClick={() => { onClose(); onNavigateJobs(); }}
                    className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-emerald-400 font-bold transition-all"
                  >
                    <Shield size={12} className="text-emerald-400" />
                    Explore Verified Opportunities
                  </button>
                </div>
              </div>

            </div>

            {/* Right Column: Premium Badge Centerpiece */}
            <div className="flex flex-col items-center gap-4.5 shrink-0">
              <div className="relative group">
                {/* Glow behind card */}
                <div className="absolute inset-0 bg-emerald-500/10 rounded-3xl blur-2xl group-hover:bg-emerald-500/15 transition-all duration-300 pointer-events-none" />
                
                {/* The Redesigned Badge Card */}
                <div
                  ref={badgeRef}
                  className="relative w-60 rounded-[24px] p-6 flex flex-col items-center gap-5 shadow-2xl transition-all duration-300"
                  style={{ 
                    fontFamily: 'system-ui, -apple-system, sans-serif',
                    backgroundColor: '#05080e',
                    border: '1px solid rgba(16, 185, 129, 0.15)'
                  }}
                >
                  {/* Brand header */}
                  <div 
                    className="flex items-center justify-between w-full pb-3"
                    style={{ borderBottom: '1px solid rgba(30, 41, 59, 0.4)' }}
                  >
                    <div className="flex items-center gap-1.5">
                      <div 
                        className="w-4 h-4 rounded flex items-center justify-center"
                        style={{
                          backgroundColor: 'rgba(16, 185, 129, 0.15)',
                          border: '1px solid rgba(16, 185, 129, 0.4)'
                        }}
                      >
                        <ShieldCheck size={9} style={{ color: '#34d399' }} className="stroke-[3]" />
                      </div>
                      <span className="text-[9px] font-black text-white tracking-widest uppercase">SecureVitae</span>
                    </div>
                    <span className="text-[7px] font-black uppercase tracking-widest" style={{ color: 'rgba(16, 185, 129, 0.9)' }}>Verified</span>
                  </div>

                  {/* QR code */}
                  <div 
                    className="bg-white rounded-2xl p-3 shadow-lg shrink-0"
                    style={{ border: '1px solid rgba(16, 185, 129, 0.1)' }}
                  >
                    <QRCodeCanvas
                      value={verifyUrl}
                      size={124}
                      level="H"
                      bgColor="#ffffff"
                      fgColor="#05080e"
                    />
                  </div>

                  {/* Candidate Details */}
                  <div className="text-center w-full">
                    <h3 className="text-white font-black text-sm tracking-tight leading-none mb-1">{user.name}</h3>
                    <p className="text-[8.5px] font-black tracking-widest uppercase truncate px-1" style={{ color: '#34d399' }}>
                      {user.headline || 'Verified Professional'}
                    </p>
                  </div>

                  {/* Metadata block (Issue Date, Credential ID) */}
                  <div 
                    className="w-full rounded-xl p-2.5 flex flex-col gap-1.5"
                    style={{
                      backgroundColor: 'rgba(15, 23, 42, 0.4)',
                      border: '1px solid rgba(30, 41, 59, 0.6)'
                    }}
                  >
                    <div className="flex justify-between items-center text-[7.5px] font-bold" style={{ color: '#64748b' }}>
                      <span>ISSUE DATE</span>
                      <span className="font-black" style={{ color: '#cbd5e1' }}>{issueDate}</span>
                    </div>
                    <div className="flex justify-between items-center text-[7.5px] font-bold" style={{ color: '#64748b' }}>
                      <span>CREDENTIAL ID</span>
                      <span className="font-black tracking-wide" style={{ color: '#34d399' }}>{credentialId}</span>
                    </div>
                  </div>

                  {/* Footer protocol */}
                  <p className="text-[6.5px] font-black uppercase tracking-widest mt-1" style={{ color: '#475569' }}>
                    SecureVitae Trust Protocol Verified
                  </p>
                </div>
              </div>
              
              {/* Secondary link */}
              <a
                href={verifyUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-emerald-400 transition-colors font-bold mt-1"
              >
                View Public Verification Profile
                <ExternalLink size={11} className="stroke-[2.5]" />
              </a>
            </div>

          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
