const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, '..', 'src', 'JobSeeker', 'JobSeekerOverview.tsx');
let content = fs.readFileSync(filePath, 'utf8');

// Target exact block in JobSeekerOverview.tsx
const targetStr = `      {/* Verification Status Nudge (Consistent with JobsSearch) */}
      {user?.role === 'jobseeker' && user.verificationStatus !== 'approved' && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className={\`p-4 rounded-2xl border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-sm \${
            user.verificationStatus === 'pending' || !user.verificationStatus || user.verificationStatus === 'none'
              ? 'bg-amber-50 border-amber-100 dark:bg-amber-900/10 dark:border-amber-800'
              : user.verificationStatus === 'rejected'
                ? 'bg-rose-50 border-rose-100 dark:bg-rose-900/10 dark:border-rose-800'
                : 'bg-emerald-50 border-emerald-100 dark:bg-emerald-900/10 dark:border-emerald-800'
          }\`}
        >
          <div className="flex items-start gap-4 w-full">
            <div className={\`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 mt-0.5 sm:mt-0 \${
              user.verificationStatus === 'pending' || !user.verificationStatus || user.verificationStatus === 'none' ? 'bg-amber-100 text-amber-600' : 
              user.verificationStatus === 'rejected' ? 'bg-rose-100 text-rose-600' : 'bg-emerald-100 text-emerald-600'
            }\`}>
              <ShieldCheck size={24} />
            </div>
            <div className="flex-1 min-w-0 text-left">
              <div className="flex items-center gap-2">
                <h4 className={\`font-bold text-sm \${
                  user.verificationStatus === 'rejected' ? 'text-rose-900 dark:text-rose-200' : 'text-amber-900 dark:text-amber-250'
                }\`}>
                  Professional Verification {user.verificationStatus === 'rejected' ? 'Action Required' : 'Pending'}
                </h4>
                <Badge 
                  icon={<ShieldCheck size={10} />}
                  className={
                    user.verificationStatus === 'rejected' 
                      ? 'bg-rose-100 dark:bg-rose-900/30 text-rose-600 dark:text-rose-400 border-rose-200 dark:border-rose-800' 
                      : 'bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 border-amber-200 dark:border-amber-800'
                  }
                >
                  {user.verificationStatus === 'rejected' ? 'Rejected' : 'Pending'}
                </Badge>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 max-w-xl">
                {user.verificationStatus === 'pending' 
                  ? 'Your professional details are under review. Once approved, you can apply to verified opportunities with a verified shield.' 
                  : user.verificationStatus === 'rejected'
                    ? 'Your verification was not approved. Please update your details and resubmit to unlock job applications.'
                    : 'Unlock the ability specifically to apply for verified opportunities by completing a quick professional verification.'}
              </p>
            </div>
          </div>
          <Button
            size="sm"
            className={\`w-full sm:w-auto rounded-xl px-6 py-2.5 font-bold whitespace-nowrap shadow-sm \${
              user.verificationStatus === 'pending' ? 'bg-blue-600 hover:bg-blue-700' : 
              user.verificationStatus === 'rejected' ? 'bg-rose-600 hover:bg-rose-700' : 'bg-amber-600 hover:bg-amber-700'
            }\`}
            onClick={() => navigate(user.verificationStatus === 'none' ? '/jobseeker/verify' : '/jobseeker/waiting')}
          >
            {user.verificationStatus === 'none' ? 'Verify Now' : 'Check Status'}
          </Button>
        </motion.div>
      )}`;

const replacementStr = `      {/* Verification Status Nudge (Consistent with JobsSearch) */}
      {user?.role === 'jobseeker' && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className={\`p-4 rounded-2xl border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-sm \${
            user.verificationStatus === 'approved'
              ? 'bg-emerald-50 border-emerald-100 dark:bg-emerald-900/10 dark:border-emerald-800/85'
              : user.verificationStatus === 'pending' || !user.verificationStatus || user.verificationStatus === 'none'
                ? 'bg-amber-50 border-amber-100 dark:bg-amber-900/10 dark:border-amber-800'
                : 'bg-rose-50 border-rose-100 dark:bg-rose-900/10 dark:border-rose-800'
          }\`}
        >
          <div className="flex items-start gap-4 w-full">
            <div className={\`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 mt-0.5 sm:mt-0 \${
              user.verificationStatus === 'approved' ? 'bg-emerald-100 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-400' :
              user.verificationStatus === 'pending' || !user.verificationStatus || user.verificationStatus === 'none' ? 'bg-amber-100 text-amber-600' : 
              'bg-rose-100 text-rose-600'
            }\`}>
              <ShieldCheck size={24} />
            </div>
            <div className="flex-1 min-w-0 text-left">
              <div className="flex items-center gap-2">
                <h4 className={\`font-bold text-sm \${
                  user.verificationStatus === 'approved' ? 'text-emerald-950 dark:text-emerald-200' :
                  user.verificationStatus === 'rejected' ? 'text-rose-900 dark:text-rose-200' : 'text-amber-900 dark:text-amber-250'
                }\`}>
                  {user.verificationStatus === 'approved' ? 'Profile Credentials Verified' :
                   user.verificationStatus === 'rejected' ? 'Professional Verification Action Required' : 'Professional Verification Pending'}
                </h4>
                <Badge 
                  icon={<ShieldCheck size={10} />}
                  className={
                    user.verificationStatus === 'approved'
                      ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 border-emerald-250 dark:border-emerald-800'
                      : user.verificationStatus === 'rejected' 
                        ? 'bg-rose-100 dark:bg-rose-900/30 text-rose-600 dark:text-rose-400 border-rose-200 dark:border-rose-800' 
                        : 'bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 border-amber-200 dark:border-amber-800'
                  }
                >
                  {user.verificationStatus === 'approved' ? 'Verified' :
                   user.verificationStatus === 'rejected' ? 'Rejected' : 'Pending'}
                </Badge>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 max-w-xl">
                {user.verificationStatus === 'approved'
                  ? 'Your profile credentials are fully verified. View and share your verification badge with QR code and LinkedIn Integration.'
                  : user.verificationStatus === 'pending' 
                    ? 'Your professional details are under review. Once approved, you can apply to verified opportunities with a verified shield.' 
                    : user.verificationStatus === 'rejected'
                      ? 'Your verification was not approved. Please update your details and resubmit to unlock job applications.'
                      : 'Unlock the ability specifically to apply for verified opportunities by completing a quick professional verification.'}
              </p>
            </div>
          </div>
          <Button
            size="sm"
            className={\`w-full sm:w-auto rounded-xl px-6 py-2.5 font-bold whitespace-nowrap shadow-sm \${
              user.verificationStatus === 'approved' ? 'bg-emerald-600 hover:bg-emerald-700' :
              user.verificationStatus === 'pending' ? 'bg-blue-600 hover:bg-blue-700' : 
              user.verificationStatus === 'rejected' ? 'bg-rose-600 hover:bg-rose-700' : 'bg-amber-600 hover:bg-amber-700'
            }\`}
            onClick={() => {
              if (user.verificationStatus === 'approved') {
                setShowShareModal(true);
              } else {
                navigate(user.verificationStatus === 'none' ? '/jobseeker/verify' : '/jobseeker/waiting');
              }
            }}
          >
            {user.verificationStatus === 'approved' ? 'View Badge' :
             user.verificationStatus === 'none' ? 'Verify Now' : 'Check Status'}
          </Button>
        </motion.div>
      )}`;

if (!content.includes(targetStr.trim())) {
  console.error("Target string not found in JobSeekerOverview.tsx!");
  process.exit(1);
}

content = content.replace(targetStr.trim(), replacementStr.trim());

// Also inject the VerifiedFlexModal import
const importTarget = "import { CompanyLogo } from '../Shared/components/CompanyLogo';";
const importReplacement = `import { CompanyLogo } from '../Shared/components/CompanyLogo';\nimport { VerifiedFlexModal } from './components/VerifiedFlexModal';`;
content = content.replace(importTarget, importReplacement);

// Also inject the showShareModal state inside SeekerOverview
const stateTarget = "const [selectedJob, setSelectedJob] = useState<Job | null>(null);";
const stateReplacement = `const [selectedJob, setSelectedJob] = useState<Job | null>(null);\n  const [showShareModal, setShowShareModal] = useState(false);`;
content = content.replace(stateTarget, stateReplacement);

// Also render VerifiedFlexModal inside the return block
const modalTarget = `<LiveReviewsFeed />`;
const modalReplacement = `<LiveReviewsFeed />\n      {showShareModal && (\n        <VerifiedFlexModal \n          user={user} \n          onClose={() => setShowShareModal(false)} \n          onNavigateJobs={() => onNavigate('jobs')} \n        />\n      )}`;
content = content.replace(modalTarget, modalReplacement);

fs.writeFileSync(filePath, content, 'utf8');
console.log("Successfully patched JobSeekerOverview.tsx!");
