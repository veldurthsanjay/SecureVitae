import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { Briefcase, CheckCircle, ArrowRight, ShieldCheck } from 'lucide-react';

export default function SEOJobPage() {
  const { role, location } = useParams<{ role: string; location: string }>();

  // Format strings for presentation (e.g. "react-developer" -> "React Developer")
  const formatText = (text: string | undefined) => {
    if (!text) return '';
    return text.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
  };

  const formattedRole = formatText(role);
  const formattedLocation = formatText(location);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 pt-16 pb-6 px-4 sm:px-6 lg:px-8">
      <Helmet>
        <title>Hire Verified {formattedRole}s in {formattedLocation} | SecureVitae</title>
        <meta 
          name="description" 
          content={`Looking to hire a ${formattedRole} in ${formattedLocation}? Access pre-vetted, 100% verified ${formattedRole} candidates on SecureVitae with zero fake profiles.`} 
        />
        <meta name="keywords" content={`${formattedRole}, hire ${formattedRole}, jobs in ${formattedLocation}, verified candidates, recruitment`} />
      </Helmet>

      <div className="max-w-3xl mx-auto">
        <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-xl overflow-hidden border border-slate-200 dark:border-slate-700">
          
          {/* Header Banner */}
          <div className="bg-emerald-600 px-4 py-6 text-center text-white">
            <ShieldCheck className="w-8 h-8 mx-auto mb-2 text-emerald-200" />
            <h1 className="text-2xl font-extrabold tracking-tight mb-2">
              Hire Verified {formattedRole}s in {formattedLocation}
            </h1>
            <p className="text-sm text-emerald-100 max-w-2xl mx-auto">
              Stop wasting time on fake profiles. SecureVitae gives you instant access to pre-vetted {formattedRole} talent actively looking for roles in {formattedLocation}.
            </p>
          </div>

          {/* Content Body */}
          <div className="p-5 md:p-6">
            <div className="grid md:grid-cols-2 gap-6">
              
              {/* Left Column - Why Choose Us */}
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4">
                  Why hire {formattedRole}s through SecureVitae?
                </h2>
                
                <ul className="space-y-4">
                  <li className="flex items-start">
                    <CheckCircle className="w-6 h-6 text-emerald-500 mr-3 shrink-0 mt-0.5" />
                    <div>
                      <strong className="block text-slate-900 dark:text-white">100% Verified Identities</strong>
                      <p className="text-slate-600 dark:text-slate-400 text-sm">Every candidate undergoes mandatory identity verification.</p>
                    </div>
                  </li>
                  <li className="flex items-start">
                    <CheckCircle className="w-6 h-6 text-emerald-500 mr-3 shrink-0 mt-0.5" />
                    <div>
                      <strong className="block text-slate-900 dark:text-white">Validated Experience</strong>
                      <p className="text-slate-600 dark:text-slate-400 text-sm">Past employment and educational credentials are pre-checked.</p>
                    </div>
                  </li>
                  <li className="flex items-start">
                    <CheckCircle className="w-6 h-6 text-emerald-500 mr-3 shrink-0 mt-0.5" />
                    <div>
                      <strong className="block text-slate-900 dark:text-white">Zero Ghosting</strong>
                      <p className="text-slate-600 dark:text-slate-400 text-sm">Candidates are actively looking and match your exact requirements.</p>
                    </div>
                  </li>
                </ul>
              </div>

              {/* Right Column - CTA Box */}
              <div className="bg-slate-50 dark:bg-slate-900/50 p-5 rounded-2xl border border-slate-100 dark:border-slate-800 text-center flex flex-col justify-center">
                <Briefcase className="w-6 h-6 mx-auto text-blue-500 mb-2" />
                <h3 className="text-base font-bold text-slate-900 dark:text-white mb-1">
                  Ready to view candidates?
                </h3>
                <p className="text-slate-600 dark:text-slate-400 mb-4 text-xs">
                  Create a free employer account today to post your {formattedRole} role and instantly view matched candidates in {formattedLocation}.
                </p>
                
                <Link 
                  to="/signup" 
                  className="w-full flex items-center justify-center py-2 px-4 bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 dark:text-slate-900 text-white rounded-xl font-medium transition-colors group text-sm"
                >
                  Create Employer Account
                  <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                </Link>
                
                <p className="mt-4 text-xs text-slate-500">
                  Are you a {formattedRole}? <Link to="/signup" className="text-emerald-600 hover:underline">Apply here</Link>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
