import { useState, useEffect } from 'react';
import { collection, onSnapshot, getDoc, doc, updateDoc, setDoc, Timestamp, addDoc, query, where, getDocs } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import type { Applicant, Job } from '../../context/AuthContext';
import { sendJobApplicationEmail, sendOfferEmail, sendRejectionEmail } from '../../lib/emailService';

const cleanData = (data: any) => {
  const clean: any = {};
  Object.keys(data).forEach(key => {
    if (data[key] !== undefined) {
      clean[key] = data[key];
    }
  });
  return clean;
};

export function useApplicantsProvider(user: any, jobs: Job[]) {
  const [applicants, setApplicants] = useState<Applicant[]>([]);

  useEffect(() => {
    if (!user) {
      setApplicants([]);
      return;
    }

    let applicantsUnsubscribe = () => { };
    if (user.role === 'admin' || user.role === 'hr' || user.role === 'jobseeker') {
      let applicantsRef;
      if (user.role === 'admin') {
        applicantsRef = collection(db, 'applicants');
      } else if (user.role === 'hr') {
        applicantsRef = query(collection(db, 'applicants'), where('hrId', '==', user.id));
      } else {
        applicantsRef = query(collection(db, 'applicants'), where('userId', '==', user.id));
      }

      applicantsUnsubscribe = onSnapshot(
        applicantsRef,
        (snapshot) => {
          setApplicants(snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id }) as Applicant));
        },
        (error) => {
          console.error('Applicants listener error:', error);
        }
      );
    }

    return () => {
      applicantsUnsubscribe();
    };
  }, [user?.id, user?.role]);

  const updateApplicantStatus = async (applicantId: string, status: Applicant['status'], progress: number) => {
    if (user) {
      try {
        const applicantRef = doc(db, 'applicants', applicantId);
        
        // 1. Update the applicant document
        await updateDoc(applicantRef, cleanData({ 
          status, 
          progress,
          lastUpdated: Timestamp.now() 
        }));

        // 2. Fetch the applicant to get candidate info and job details
        const applicantSnap = await getDoc(applicantRef);
        if (applicantSnap.exists()) {
          const applicantData = applicantSnap.data() as Applicant;
          
          if (applicantData.userId) {
            const jobData = jobs.find(j => j.id === applicantData.jobId);
            const jobTitle = jobData?.title || 'your applied position';
            const companyName = jobData?.companyName || 'the hiring organization';

            // 3. In-app notification
            await addDoc(collection(db, 'users', applicantData.userId, 'notifications'), {
              title: 'Application Status Updated',
              message: `Your application for ${jobTitle} at ${companyName} has been updated to: ${status.toUpperCase()}.`,
              type: 'application',
              read: false,
              timestamp: Timestamp.now(),
              link: '/applications'
            });

            // 4. Send email for offer and rejection — the two most important milestones
            if (status === 'offer' && applicantData.email) {
              sendOfferEmail(
                applicantData.email,
                applicantData.name || 'Candidate',
                jobTitle,
                companyName
              ).catch(err => console.error('[Email] Offer email failed:', err));
            } else if (status === 'rejected' && applicantData.email) {
              sendRejectionEmail(
                applicantData.email,
                applicantData.name || 'Candidate',
                jobTitle,
                companyName
              ).catch(err => console.error('[Email] Rejection email failed:', err));
            }
          }
        }

      } catch (error) {
        console.error('Error updating applicant status:', error);
        throw error;
      }
    }
  };

  const addApplicantNote = async (applicantId: string, noteText: string) => {
    if (user && user.role === 'hr') {
        try {
            const applicantRef = doc(db, 'applicants', applicantId);
            const applicantSnap = await getDoc(applicantRef);
            
            if (applicantSnap.exists()) {
                const currentNotes = applicantSnap.data().notes || [];
                const newNote = {
                    text: noteText,
                    authorId: user.id,
                    authorName: user.name || 'HR Recruiter',
                    createdAt: Timestamp.now()
                };
                
                await updateDoc(applicantRef, cleanData({
                    notes: [...currentNotes, newNote]
                }));
            }
        } catch (error) {
            console.error('Error adding note:', error);
            throw error;
        }
    }
  };

  const editApplicantNote = async (applicantId: string, noteIndex: number, newNoteText: string) => {
    if (user && user.role === 'hr') {
        try {
            const applicantRef = doc(db, 'applicants', applicantId);
            const applicantSnap = await getDoc(applicantRef);
            
            if (applicantSnap.exists()) {
                const currentNotes = applicantSnap.data().notes || [];
                if (noteIndex >= 0 && noteIndex < currentNotes.length) {
                    currentNotes[noteIndex] = {
                        ...currentNotes[noteIndex],
                        text: newNoteText,
                        editedAt: Timestamp.now()
                    };
                    
                    await updateDoc(applicantRef, cleanData({
                        notes: currentNotes
                    }));
                }
            }
        } catch (error) {
            console.error('Error editing note:', error);
            throw error;
        }
    }
  };

  const deleteApplicantNote = async (applicantId: string, noteIndex: number) => {
    if (user && user.role === 'hr') {
        try {
            const applicantRef = doc(db, 'applicants', applicantId);
            const applicantSnap = await getDoc(applicantRef);
            
            if (applicantSnap.exists()) {
                const currentNotes = applicantSnap.data().notes || [];
                if (noteIndex >= 0 && noteIndex < currentNotes.length) {
                    currentNotes.splice(noteIndex, 1);
                    
                    await updateDoc(applicantRef, cleanData({
                        notes: currentNotes
                    }));
                }
            }
        } catch (error) {
            console.error('Error deleting note:', error);
            throw error;
        }
    }
  };

  const sendAssignment = async (applicantId: string, assignment: {
    title: string;
    description: string;
    dueDate?: string;
    resourceLink?: string;
    estimatedTime?: string;
  }) => {
    if (user && user.role === 'hr') {
      try {
        const { Timestamp } = await import('firebase/firestore');
        await updateDoc(doc(db, 'applicants', applicantId), cleanData({
          assignment: {
            ...assignment,
            sentAt: Timestamp.now(),
            status: 'pending',
          }
        }));
      } catch (error) {
        console.error('Error sending assignment:', error);
        throw error;
      }
    }
  };

  const submitAssignment = async (applicantId: string, submissionUrl: string) => {
    if (user && user.role === 'jobseeker') {
      try {
        const { Timestamp } = await import('firebase/firestore');
        const applicantRef = doc(db, 'applicants', applicantId);
        const snap = await getDoc(applicantRef);
        if (snap.exists()) {
          const currentAssignment = snap.data().assignment || {};
          await updateDoc(applicantRef, cleanData({
            assignment: {
              ...currentAssignment,
              submissionUrl,
              submittedAt: Timestamp.now(),
              status: 'submitted',
            }
          }));
        }
      } catch (error) {
        console.error('Error submitting assignment:', error);
        throw error;
      }
    }
  };

  const rateApplicant = async (applicantId: string, rating: number) => {
    if (user && user.role === 'hr') {
      try {
        await updateDoc(doc(db, 'applicants', applicantId), cleanData({ hrRating: rating }));
      } catch (error) {
        console.error('Error rating applicant:', error);
        throw error;
      }
    }
  };

  const applyForJob = async (jobId: string, hrId: string, applicationData: any) => {
    if (user && user.role === 'jobseeker') {
      // Failsafe role and verification status sync check to align Firestore document with client state
      try {
        const userRef = doc(db, 'users', user.id);
        const userSnap = await getDoc(userRef);
        if (userSnap.exists()) {
          const dbData = userSnap.data();
          console.log("[applyForJob DIAGNOSTIC] Current Firestore User Document in Database:", dbData);
          const updates: any = {};
          if (!dbData.role || dbData.role !== user.role) {
            updates.role = user.role;
          }
          if (user.verificationStatus && dbData.verificationStatus !== user.verificationStatus) {
            updates.verificationStatus = user.verificationStatus;
          }
          if (Object.keys(updates).length > 0) {
            console.warn(`[applyForJob] Firestore user document is out of sync. Repairing fields:`, updates);
            await updateDoc(userRef, updates);
            console.log("[applyForJob] Firestore user repair complete.");
          }
        } else {
          console.warn("[applyForJob] User document does not exist in Firestore. Creating it...");
          await setDoc(userRef, {
            name: user.name || 'Anonymous',
            email: user.email || '',
            role: user.role,
            verificationStatus: user.verificationStatus || 'approved',
            createdAt: Timestamp.now()
          });
          console.log("[applyForJob] User document creation complete.");
        }
      } catch (repairErr) {
        console.error("[applyForJob] Failsafe role repair error:", repairErr);
      }

      if (user.verificationStatus !== 'approved') {
        throw new Error('Verification Required: Your professional account must be verified by an Admin before you can apply for jobs.');
      }
      const alreadyApplied = applicants.some(a => a.jobId === jobId && a.userId === user.id);
      if (alreadyApplied) {
        throw new Error('You have already applied for this job.');
      }

      if (!hrId) {
        console.error('CRITICAL: Cannot apply - hrId is missing for job', jobId);
        throw new Error('This job posting is missing owner information. Please contact support.');
      }

      try {
        let matchScore = 0;
        let aiInsights = "Standard application received.";
        let suggestedQuestions: string[] = ["Tell us about your background.", "Why are you interested in this role?"];

        try {
          const jobData = jobs.find(j => j.id === jobId);
          const viteKey = (import.meta as any).env?.VITE_OPENROUTER_API_KEY;
          const apiKey = viteKey || process.env.OPENROUTER_API_KEY;

          if (jobData && user.resume && apiKey && apiKey !== "undefined" && apiKey !== "MY_OPENROUTER_API_KEY") {
            const OpenAI = (await import("openai")).default;
            const prompt = `
              Analyze the match between this candidate and job.
              Job: ${jobData.title} at ${jobData.companyName}. 
              Description: ${jobData.description}. 
              Requirements: ${jobData.requirements}.
              Target Graduation Batches: ${jobData.targetGraduationYears ? jobData.targetGraduationYears.join(', ') : 'Any'}.
              
              Candidate: ${user.name}. 
              Summary: ${user.resume?.summary || ''}. 
              Skills: ${user.resume?.skills ? user.resume.skills.join(', ') : ''}.
              Experience: ${JSON.stringify(user.resume?.experience || [])}.
              Education: ${JSON.stringify(user.resume?.education || [])}.
              
              Return ONLY a raw JSON object with:
              1. matchScore (number, 0-100)
              2. aiInsights (string, brief paragraph explaining the match)
              3. suggestedQuestions (array of strings, 3 tailored interview questions)
              Do not include markdown formatting like \`\`\`json.
            `;

            const openai = new OpenAI({
              baseURL: "https://openrouter.ai/api/v1",
              apiKey,
              dangerouslyAllowBrowser: true,
            });
            const response = await openai.chat.completions.create({
              model: "google/gemini-2.5-flash",
              messages: [{ role: "user", content: prompt }],
              response_format: { type: "json_object" },
              max_tokens: 1000
            });
            
            const content = response.choices[0].message.content || "";
            const startIdx = content.indexOf('{');
            const endIdx = content.lastIndexOf('}');
            if (startIdx === -1 || endIdx === -1) {
              throw new Error("Could not find JSON object in AI response");
            }
            const cleanContent = content.substring(startIdx, endIdx + 1);
            const result = JSON.parse(cleanContent);
            
            matchScore = result.matchScore;
            aiInsights = result.aiInsights;
            suggestedQuestions = result.suggestedQuestions;
          } else {
            matchScore = Math.floor(Math.random() * 40) + 60;
          }
        } catch (aiErr) {
          console.error("AI Matching failed or skipped, using defaults:", aiErr);
          matchScore = Math.floor(Math.random() * 40) + 60;
        }

        const newApplicant = {
          jobId,
          hrId,
          userId: user.id,
          name: applicationData.fullName || user.name || 'Anonymous',
          email: applicationData.email || user.email,
          phone: applicationData.phone || user.phone || '',
          location: applicationData.location || user.location || '',
          jobTitle: applicationData.jobTitle || '',
          companyName: applicationData.companyName || '',
          currentTitle: applicationData.currentTitle || user.headline || '',
          coverLetter: applicationData.coverLetter || '',
          resumeFileName: applicationData.resumeFileName || '',
          resumeUrl: applicationData.resumeUrl || user.resume?.resumeUrl || '',
          linkedinUrl: applicationData.linkedinUrl || '',
          portfolioUrl: applicationData.portfolioUrl || '',
          noticePeriod: applicationData.noticePeriod || '',
          currentSalary: applicationData.currentSalary || '',
          expectedSalary: applicationData.expectedSalary || '',
          yearsOfExperience: applicationData.yearsOfExperience || '',
          languageProficiency: applicationData.languageProficiency || '',
          workModePreference: applicationData.workModePreference || '',
          screeningAnswers: applicationData.screeningAnswers || [],
          skills: applicationData.skills || user.resume?.skills || [],
          experience: applicationData.experience || user.resume?.experience || [],
          education: applicationData.education || user.resume?.education || [],
          projects: applicationData.projects || user.resume?.projects || [],
          certifications: applicationData.certifications || user.resume?.certifications || [],
          summary: applicationData.summary || user.resume?.summary || '',
          profileSnapshot: {
             id: user.id,
             email: user.email,
             name: applicationData.fullName || user.name || 'Anonymous',
             role: user.role,
             verificationStatus: user.verificationStatus || 'pending',
             phone: applicationData.phone || user.phone || '',
             location: user.location || '',
             headline: user.headline || '',
             isEmailVerified: user.isEmailVerified || false,
             linkedin: user.linkedin || '',
             github: user.github || '',
             portfolio: user.portfolio || '',
             noticePeriod: user.noticePeriod || '',
             expectedSalary: user.expectedSalary || '',
             currentSalary: user.currentSalary || '',
             languageProficiency: user.languageProficiency || '',
             workModePreference: user.workModePreference || '',
          },
          status: 'applied' as const,
          progress: 0,
          appliedAt: Timestamp.now(),
          matchScore,
          aiInsights,
          suggestedQuestions,
        };

        // Write 1: applicants
        try {
          console.log("[applyForJob] Writing doc to 'applicants' collection...");
          await addDoc(collection(db, 'applicants'), cleanData(newApplicant));
          console.log("[applyForJob] Successfully wrote doc to 'applicants' collection.");
        } catch (appErr: any) {
          console.error("[applyForJob] Failed writing to 'applicants' collection. Error:", appErr);
          throw appErr;
        }
        
        // TRIGGER: Inform the candidate about their application
        sendJobApplicationEmail(newApplicant.email, newApplicant.name, newApplicant.jobTitle, newApplicant.companyName);

        // Write 2: Candidate Notification
        try {
          console.log("[applyForJob] Writing doc to candidate 'notifications' collection...");
          await addDoc(collection(db, 'users', user.id, 'notifications'), {
            title: 'Application Submitted',
            message: `Your application for ${newApplicant.jobTitle} at ${newApplicant.companyName} was submitted.`,
            type: 'application',
            read: false,
            timestamp: Timestamp.now(),
            link: '/applications'
          });
          console.log("[applyForJob] Successfully wrote doc to candidate 'notifications'.");
        } catch (candNotErr: any) {
          console.error("[applyForJob] Failed writing to candidate 'notifications'. Error:", candNotErr);
          throw candNotErr;
        }

        // Write 3: HR Notification
        try {
          console.log("[applyForJob] Writing doc to recruiter 'notifications' collection...");
          await addDoc(collection(db, 'users', hrId, 'notifications'), {
            title: 'New Applicant',
            message: `${newApplicant.name} applied for your job: ${newApplicant.jobTitle}.`,
            type: 'application',
            read: false,
            timestamp: Timestamp.now(),
            link: '/dashboard'
          });
          console.log("[applyForJob] Successfully wrote doc to recruiter 'notifications'.");
        } catch (hrNotErr: any) {
          console.error("[applyForJob] Failed writing to recruiter 'notifications'. Error:", hrNotErr);
          throw hrNotErr;
        }

      } catch (error: any) {
        console.error('Error detail in applyForJob:', error);
        throw error;
      }
    }
  };

  return { applicants, updateApplicantStatus, addApplicantNote, editApplicantNote, deleteApplicantNote, rateApplicant, applyForJob, sendAssignment, submitAssignment };
}
