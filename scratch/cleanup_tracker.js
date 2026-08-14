const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, '..', 'src', 'JobSeeker', 'ApplicationsTracker.tsx');
let content = fs.readFileSync(filePath, 'utf8');

// The corrupted block starts after:
// className="py-16 sm:py-24 text-center bg-white dark:bg-slate-900 rounded-3xl border-2 border-dashed border-slate-100 dark:border-slate-800 shadow-sm px-6"
// And goes until the duplicate motion.div/AnimatePresence close.
// Let's identify the correct clean bottom structure:
const targetStart = 'className="py-16 sm:py-24 text-center bg-white dark:bg-slate-900 rounded-3xl border-2 border-dashed border-slate-100 dark:border-slate-800 shadow-sm px-6"';
const targetEnd = 'isOpen={!!selectedJob}';

const startIdx = content.indexOf(targetStart);
if (startIdx === -1) {
  console.error("Start target not found!");
  process.exit(1);
}

const endIdx = content.indexOf(targetEnd);
if (endIdx === -1) {
  console.error("End target not found!");
  process.exit(1);
}

// Reconstruct the file with the clean empty-state tabs rendering code:
const cleanEmptyStateBlock = `className="py-16 sm:py-24 text-center bg-white dark:bg-slate-900 rounded-3xl border-2 border-dashed border-slate-100 dark:border-slate-800 shadow-sm px-6"
            >
              <div className="w-16 h-16 bg-slate-50 dark:bg-slate-800 rounded-2xl flex items-center justify-center mx-auto mb-6">
                {subTab === 'hunt' ? <Send className="text-slate-300" size={32} /> :
                  subTab === 'assignments' ? <ClipboardList className="text-slate-300" size={32} /> :
                    <Calendar className="text-slate-300" size={32} />}
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">
                {subTab === 'hunt' ? 'Ready to find your match?' :
                  subTab === 'assignments' ? 'No assignments yet' : 'Ready for the interview stage?'}
              </h3>
              <p className="text-slate-400 max-w-xs mx-auto text-xs leading-relaxed mb-8">
                {subTab === 'hunt' ? "Explore thousands of verified jobs and start your high-trust career journey today." :
                  subTab === 'assignments' ? "Keep tracking your applications. Technical tasks will appear here once requested by HR." :
                    "Scheduled interviews and final job offers will appear here when you reach this stage."}
              </p>
              {subTab === 'hunt' && (
                <button onClick={() => window.dispatchEvent(new CustomEvent('navigate-to-jobs'))} className="px-8 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-sm shadow-lg">Explore Jobs</button>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {selectedJob && (
        <JobDetailsModal
          job={selectedJob}
          `;

const cleanContent = content.substring(0, startIdx) + cleanEmptyStateBlock + content.substring(endIdx);
fs.writeFileSync(filePath, cleanContent, 'utf8');
console.log("ApplicationsTracker.tsx cleaned up successfully!");
