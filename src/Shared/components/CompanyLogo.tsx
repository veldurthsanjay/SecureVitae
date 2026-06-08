import React, { useState, useEffect } from 'react';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Building2 } from 'lucide-react';

interface CompanyLogoProps {
  companyId?: string;
  className?: string;
  imageClassName?: string;
  fallbackIcon?: React.ReactNode;
  fallbackLogo?: string;
}

// Global cache to avoid flicker on remount
const logoCache: Record<string, string> = {};

export function CompanyLogo({ 
  companyId, 
  className = "w-12 h-12 bg-white dark:bg-slate-800 rounded-xl flex items-center justify-center shadow-sm border border-slate-100 dark:border-slate-700 shrink-0 overflow-hidden",
  imageClassName = "w-full h-full object-contain p-2",
  fallbackIcon,
  fallbackLogo
}: CompanyLogoProps) {
  const [logoUrl, setLogoUrl] = useState<string | null>(companyId ? (logoCache[companyId] || fallbackLogo || null) : (fallbackLogo || null));

  useEffect(() => {
    if (!companyId) {
      if (fallbackLogo) setLogoUrl(fallbackLogo);
      return;
    }

    // Subscribe to the company's user document to get the live logo image
    const userRef = doc(db, 'users', companyId);
    const unsubscribe = onSnapshot(userRef, (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        const logo = data?.companyDetails?.logoImage || '';
        if (logo) {
          logoCache[companyId] = logo;
          setLogoUrl(logo);
        } else if (fallbackLogo) {
          setLogoUrl(fallbackLogo);
        } else {
          setLogoUrl(null);
        }
      } else if (fallbackLogo) {
        setLogoUrl(fallbackLogo);
      } else {
        setLogoUrl(null);
      }
    }, (error) => {
      console.error('Error fetching company logo:', error);
      if (fallbackLogo) setLogoUrl(fallbackLogo);
    });

    return () => unsubscribe();
  }, [companyId, fallbackLogo]);

  if (logoUrl) {
    return (
      <div className={className}>
        <img src={logoUrl} alt="Company Logo" className={imageClassName} />
      </div>
    );
  }

  return (
    <div className={className}>
      {fallbackIcon || <Building2 className="text-emerald-600" size={24} />}
    </div>
  );
}
