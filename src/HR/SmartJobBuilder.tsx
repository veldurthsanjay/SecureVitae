import React, { useState } from 'react';
import {
  ChevronRight,
  ChevronLeft,
  Check,
  Plus,
  Trash2,
  Info,
  Briefcase,
  Users,
  HelpCircle,
  FileText,
  Eye,
  Globe,
  Zap,
  Building2,
  Sparkles
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '../Shared/context/AuthContext';
import { Card } from '../Shared/Card';
import { Button } from '../Shared/Button';
import { Badge } from '../Shared/Badge';
import { ContentRenderer } from '../Shared/ContentRenderer';
import { cn } from '../Shared/lib/utils';
import OpenAI from "openai";

interface SmartJobBuilderProps {
  onClose: () => void;
  onPublish: (jobData: any) => void;
}

const steps = [
  { id: 1, title: 'Job Overview', icon: Briefcase },
  { id: 2, title: 'Requirements', icon: Users },
  { id: 3, title: 'Screening', icon: HelpCircle },
  { id: 4, title: 'Description', icon: FileText },
  { id: 5, title: 'Benefits & Visibility', icon: Globe },
  { id: 6, title: 'Preview', icon: Eye },
];

const organizationTypes = ['Company', 'Startup', 'Agency', 'Other'];
const departments = ['Engineering', 'Design', 'Product', 'Marketing', 'Sales', 'Customer Success', 'HR', 'Finance', 'Operations', 'Legal', 'Quality Assurance', 'Research & Development', 'Support', 'Other'];
const industryOptions = ['IT & Software', 'SaaS', 'E-commerce', 'BFSI', 'Healthcare', 'EdTech', 'FinTech', 'Manufacturing', 'Automobile', 'Real Estate', 'Logistics', 'Entertainment', 'Other'];
const jobTypes = ['Full-time', 'Part-time', 'Contract', 'Internship', 'Freelance'];
const workModes = ['On-site', 'Remote', 'Hybrid'];
const experienceLevels = ['Fresher', '0-1 Year', '1-2 Years', '1-3 Years', '2-4 Years', '3-5 Years', '5-8 Years', '8-12 Years', '12-15 Years', '15+ Years'];
const cities = ['Mumbai', 'Delhi', 'Bangalore', 'Hyderabad', 'Ahmedabad', 'Chennai', 'Kolkata', 'Surat', 'Pune', 'Jaipur', 'Remote'];
const educationOptions = [
  'B.Tech (Computer Science)', 'B.Tech (IT)', 'B.Tech (ECE)', 'B.Tech (Mechanical)', 'B.Tech (Civil)', 'B.Tech (Other)',
  'BCA', 'MCA', 'B.Sc (CS/IT)', 'M.Sc (CS/IT)', 'MBA', 'B.Com', 'M.Com', 'BBA',
  'Bachelor\'s Degree (Other)', 'Master\'s Degree (Other)', 'PhD', 'Diploma', 'High School'
];
const currencies = ['INR (₹)', 'USD ($)', 'EUR (€)', 'GBP (£)'];
const benefitOptions = [
  'Health Insurance', 'Dental Insurance', 'Vision Insurance', '401(k) / Retirement',
  'Paid Time Off', 'Remote Work', 'Flexible Hours', 'Stock Options',
  'Performance Bonus', 'Gym Membership', 'Learning Stipend', 'Free Meals'
];

export function SmartJobBuilder({ onClose, onPublish: onPublishProp }: SmartJobBuilderProps) {
  const { addJob } = useAuth();
  const [currentStep, setCurrentStep] = useState(1);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [formData, setFormData] = useState({
    organizationType: 'Company',
    companyName: '',
    companyWebsite: '',
    title: '',
    department: '',
    industry: '',
    experienceLevel: 'Mid Level',
    experienceMin: '',
    experienceMax: '',
    salaryCurrency: 'INR (₹)',
    salaryMin: '',
    salaryMax: '',
    type: 'Full-time',
    workMode: 'On-site',
    city: '',
    openings: '1',

    requiredSkills: [] as string[],
    education: [] as string[],
    noticePeriod: '',
    genderPreference: 'Any',
    ageRange: '',

    questions: [] as { type: string, text: string, options?: string[], isKnockout: boolean }[],
    aiScreening: false,

    responsibilities: '',
    requirements: '',
    aboutCompany: '',

    contactMethod: 'Platform',
    contactEmail: '',
    contactPhone: '',
    deadline: '',
    isUrgent: false,
    benefits: [] as string[],
  });

  const nextStep = () => setCurrentStep(prev => Math.min(prev + 1, steps.length));
  const prevStep = () => setCurrentStep(prev => Math.max(prev - 1, 1));

  const handleInputChange = (field: string, value: any) => {
    // Numeric validation for specific fields
    const numericFields = ['salaryMin', 'salaryMax', 'openings', 'experienceMin', 'experienceMax'];
    if (numericFields.includes(field)) {
      const sanitized = value.replace(/[^0-9]/g, '');
      setFormData(prev => ({ ...prev, [field]: sanitized }));
    } else {
      setFormData(prev => ({ ...prev, [field]: value }));
    }
  };

  const calculateJobStrength = () => {
    let score = 0;
    if (formData.title) score += 15;
    if (formData.companyName) score += 10;
    if (formData.responsibilities) score += 15;
    if (formData.requirements) score += 15;
    if (formData.requiredSkills.length > 0) score += 15;
    if (formData.salaryMax) score += 10;
    if (formData.questions.length > 0) score += 10;
    if (formData.benefits.length > 0) score += 10;
    return score;
  };

  const jobStrength = calculateJobStrength();

  const onPublish = async (jobData: any) => {
    try {
      setIsPublishing(true);
      await addJob(jobData);
      onClose();
    } catch (err: any) {
      alert('Failed to publish job: ' + err.message);
    } finally {
      setIsPublishing(false);
    }
  };

  const generateWithAI = async () => {
    if (!formData.title) {
      alert("Please enter a job title first.");
      return;
    }

    try {
      setIsGenerating(true);
      const viteKey = (import.meta as any).env?.VITE_OPENROUTER_API_KEY;
      const apiKey = viteKey || process.env.OPENROUTER_API_KEY;


      if (!apiKey || apiKey === "undefined" || apiKey === "MY_OPENROUTER_API_KEY") {
        throw new Error("OpenRouter API Key is missing or invalid. Please ensure .env.local exists with VITE_OPENROUTER_API_KEY and RESTART your dev server.");
      }

      const prompt = `Generate professional job details for a "${formData.title}" role in the "${formData.department || 'General'}" department. 
      Organization type: ${formData.organizationType}.
      Please provide:
      1. Required skills (as an array of strings, 5-8 skills)
      2. Key responsibilities (detailed, professional, bullet points)
      3. Job requirements/qualifications (detailed, professional, bullet points)
      4. Suggested experience range (min and max years as numbers only)
      5. Experience level (must be one of: ${experienceLevels.join(', ')})
      6. Suggested education level(s) (e.g. Bachelor's Degree, MCA). Provide multiple if relevant.
      Return ONLY a raw JSON object with keys: requiredSkills (array of strings), responsibilities (string), requirements (string), experienceMin (string), experienceMax (string), experienceLevel (string), education (array of strings). Do not include markdown formatting like \`\`\`json.`;

      const openai = new OpenAI({
        baseURL: "https://openrouter.ai/api/v1",
        apiKey,
        dangerouslyAllowBrowser: true,
      });

      const response = await openai.chat.completions.create({
        model: "google/gemini-2.0-flash-001",
        messages: [{ role: "user", content: prompt }]
      });

      const content = response.choices[0].message.content || "";

      // Clean up potential markdown formatting before parsing
      const cleanContent = content.trim().replace(/^```(?:json)?/, '').replace(/```$/, '');
      const data = JSON.parse(cleanContent);

      setFormData(prev => ({
        ...prev,
        requiredSkills: data.requiredSkills,
        responsibilities: data.responsibilities,
        requirements: data.requirements,
        experienceMin: data.experienceMin,
        experienceMax: data.experienceMax,
        experienceLevel: data.experienceLevel,
        education: Array.isArray(data.education)
          ? data.education
          : (typeof data.education === 'string' ? data.education.split(',').map((s: string) => s.trim()) : []),
      }));
    } catch (error: any) {
      console.error("AI Generation failed:", error);
      const errorMsg = error.message || "Unknown error";
      alert(`AI Generation failed: ${errorMsg}. Please check your console and API key.`);
    } finally {
      setIsGenerating(false);
    }
  };

  const generateScreeningQuestions = async () => {
    if (!formData.title) {
      alert("Please enter a job title first.");
      return;
    }

    setIsGenerating(true);
    try {
      const viteKey = (import.meta as any).env?.VITE_OPENROUTER_API_KEY;
      const apiKey = viteKey || process.env.OPENROUTER_API_KEY;


      if (!apiKey || apiKey === "undefined" || apiKey === "MY_OPENROUTER_API_KEY") {
        throw new Error("OpenRouter API Key is missing or invalid. Please ensure .env.local exists with VITE_OPENROUTER_API_KEY and RESTART your dev server.");
      }

      const openai = new OpenAI({
        baseURL: "https://openrouter.ai/api/v1",
        apiKey,
        dangerouslyAllowBrowser: true,
      });

      const questionsPrompt = `Generate 3-5 professional screening questions for a "${formData.title}" role. 
      Department: ${formData.department}.
      Please provide questions that help filter candidates effectively.
      Each question should have a type (Yes/No, Multiple Choice, or Short Answer).
      If Multiple Choice, provide 3-4 options.
      Return ONLY a raw JSON array of objects, where each object has keys: type (string: "Yes/No", "Multiple Choice", "Short Answer"), text (string), options (array of strings, optional), isKnockout (boolean). Do not include markdown formatting like \`\`\`json.`;

      const response = await openai.chat.completions.create({
        model: "google/gemini-2.0-flash-001",
        messages: [{ role: "user", content: questionsPrompt }]
      });

      const content = response.choices[0].message.content || "";

      // Clean up potential markdown formatting before parsing
      const cleanContent = content.trim().replace(/^```(?:json)?/, '').replace(/```$/, '');
      const questions = JSON.parse(cleanContent);

      setFormData(prev => ({
        ...prev,
        questions: [...prev.questions, ...questions],
      }));
    } catch (error) {
      console.error("AI Screening Generation failed:", error);
      alert("Failed to generate screening questions. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-8">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Organization Type</label>
              <div className="flex flex-wrap gap-2">
                {organizationTypes.map(type => (
                  <button
                    key={type}
                    onClick={() => handleInputChange('organizationType', type)}
                    className={cn(
                      "px-4 py-2 text-sm font-medium rounded-xl border transition-all",
                      formData.organizationType === type
                        ? "bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400"
                        : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-600"
                    )}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Company Name</label>
              <input
                value={formData.companyName}
                onChange={e => handleInputChange('companyName', e.target.value)}
                className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400 transition-all dark:text-slate-200"
                placeholder="e.g. Acme Corp"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Company Website</label>
              <input
                value={formData.companyWebsite}
                onChange={e => handleInputChange('companyWebsite', e.target.value)}
                className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400 transition-all dark:text-slate-200"
                placeholder="e.g. https://www.acme.com"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Job Title</label>
                <Button
                  variant="primary"
                  size="sm"
                  loading={isGenerating}
                  onClick={generateWithAI}
                  className="gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-lg shadow-emerald-600/20"
                >
                  <Sparkles size={16} />
                  Magic Generate (AI)
                </Button>
              </div>
              <input
                value={formData.title}
                onChange={e => handleInputChange('title', e.target.value)}
                className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400 transition-all dark:text-slate-200"
                placeholder="e.g. Senior Product Designer"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Industry</label>
                <select
                  value={formData.industry}
                  onChange={e => handleInputChange('industry', e.target.value)}
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400 appearance-none transition-all dark:text-slate-200"
                >
                  <option value="">Select Industry</option>
                  {industryOptions.map(ind => <option key={ind} value={ind}>{ind}</option>)}
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Department</label>
                <select
                  value={formData.department}
                  onChange={e => handleInputChange('department', e.target.value)}
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg outline-none focus:ring-2 focus:ring-emerald-500/20 focus:focus:border-emerald-400 appearance-none transition-all dark:text-slate-200"
                >
                  <option value="">Select Department</option>
                  {departments.map(dept => <option key={dept} value={dept}>{dept}</option>)}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Job Type</label>
                <select
                  value={formData.type}
                  onChange={e => handleInputChange('type', e.target.value)}
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400 appearance-none transition-all dark:text-slate-200"
                >
                  {jobTypes.map(type => <option key={type} value={type}>{type}</option>)}
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Work Mode</label>
                <select
                  value={formData.workMode}
                  onChange={e => handleInputChange('workMode', e.target.value)}
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400 appearance-none transition-all dark:text-slate-200"
                >
                  {workModes.map(mode => <option key={mode} value={mode}>{mode}</option>)}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Number of Openings</label>
                <input
                  type="number"
                  value={formData.openings}
                  onChange={e => handleInputChange('openings', e.target.value)}
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400 transition-all dark:text-slate-200"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Experience Level</label>
                <select
                  value={formData.experienceLevel}
                  onChange={e => handleInputChange('experienceLevel', e.target.value)}
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400 appearance-none transition-all dark:text-slate-200"
                >
                  {experienceLevels.map(level => <option key={level} value={level}>{level}</option>)}
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Salary Range</label>
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
                <select
                  value={formData.salaryCurrency}
                  onChange={e => handleInputChange('salaryCurrency', e.target.value)}
                  className="w-full sm:w-1/3 px-3 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400 appearance-none transition-all dark:text-slate-200 text-sm"
                >

                  {currencies.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
                <div className="flex items-center gap-3 w-full">
                  <input
                    placeholder="Min"
                    type="number"
                    value={formData.salaryMin}
                    onChange={e => handleInputChange('salaryMin', e.target.value)}
                    className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400 transition-all dark:text-slate-200"
                  />
                  <span className="text-slate-400">-</span>
                  <input
                    placeholder="Max"
                    type="number"
                    value={formData.salaryMax}
                    onChange={e => handleInputChange('salaryMax', e.target.value)}
                    className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400 transition-all dark:text-slate-200"
                  />
                </div>
              </div>
            </div>
          </div>
        );

      case 2:
        return (
          <div className="space-y-8">
            <div className="space-y-3">
              <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Required Skills (Mandatory)</label>
              <div className="flex flex-wrap gap-3 p-4 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg min-h-[120px]">
                {formData.requiredSkills.map((skill, i) => (
                  <span key={i} className="px-4 py-2 bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-400 text-sm font-semibold rounded-xl flex items-center gap-2">
                    {skill}
                    <button onClick={() => handleInputChange('requiredSkills', formData.requiredSkills.filter((_, idx) => idx !== i))}>
                      <Trash2 size={14} />
                    </button>
                  </span>
                ))}
                <input
                  onKeyDown={e => {
                    if (e.key === 'Enter') {
                      const val = (e.target as HTMLInputElement).value.trim();
                      if (val) {
                        handleInputChange('requiredSkills', [...formData.requiredSkills, val]);
                        (e.target as HTMLInputElement).value = '';
                      }
                    }
                  }}
                  className="bg-transparent outline-none text-sm flex-1 min-w-[140px] dark:text-slate-200"
                  placeholder="Type skill and press Enter..."
                />
              </div>
            </div>

            <div className="space-y-3">
              <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Target Education Levels (Mandatory)</label>
              <div className="flex flex-wrap gap-3 p-4 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg min-h-[100px]">
                {formData.education.map((edu, i) => (
                  <span key={i} className="px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-sm font-semibold rounded-xl flex items-center gap-2 border border-slate-200 dark:border-slate-700">
                    {edu}
                    <button onClick={() => handleInputChange('education', formData.education.filter((_, idx) => idx !== i))}>
                      <Trash2 size={14} />
                    </button>
                  </span>
                ))}
                <select
                  onChange={e => {
                    const val = e.target.value;
                    if (val && !formData.education.includes(val)) {
                      handleInputChange('education', [...formData.education, val]);
                    }
                    e.target.value = '';
                  }}
                  className="bg-transparent outline-none text-sm flex-1 min-w-[200px] dark:text-slate-200 cursor-pointer"
                >
                  <option value="" className="dark:bg-slate-900">+ Add Education Requirement...</option>
                  {educationOptions.map(opt => <option key={opt} value={opt} className="dark:bg-slate-900">{opt}</option>)}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-3">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Notice Period</label>
                <select
                  value={formData.noticePeriod}
                  onChange={e => handleInputChange('noticePeriod', e.target.value)}
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400 appearance-none transition-all dark:text-slate-200"
                >
                  <option value="">Select Notice Period</option>
                  <option>Immediate</option>
                  <option>15 Days</option>
                  <option>30 Days</option>
                  <option>60 Days</option>
                  <option>90 Days</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-3">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Gender Preference</label>
                <div className="flex gap-3">
                  {['Any', 'Male', 'Female'].map(g => (
                    <button
                      key={g}
                      onClick={() => handleInputChange('genderPreference', g)}
                      className={cn(
                        "flex-1 py-3 text-sm font-semibold rounded-xl border transition-all",
                        formData.genderPreference === g
                          ? "bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400"
                          : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-600"
                      )}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Age Range (Optional)</label>
                <input
                  value={formData.ageRange}
                  onChange={e => handleInputChange('ageRange', e.target.value)}
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400 transition-all dark:text-slate-200"
                  placeholder="e.g. 22 - 35"
                />
              </div>
            </div>
          </div>
        );

      case 3:
        return (
          <div className="space-y-8">
            <div className="flex items-center justify-between p-5 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-100 dark:border-emerald-800 rounded-xl">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-emerald-600 rounded-xl flex items-center justify-center text-white">
                  <Zap size={24} />
                </div>
                <div>
                  <h4 className="text-base font-semibold text-slate-900 dark:text-white">AI Screening Assistant</h4>
                  <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">Auto-generate smart screening questions</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={generateScreeningQuestions}
                  disabled={isGenerating || !formData.title}
                  className="gap-2 rounded-lg px-4 border-emerald-200 dark:border-emerald-800 text-emerald-600 dark:text-emerald-400"
                >
                  <Sparkles size={16} className={isGenerating ? "animate-pulse" : ""} />
                  {isGenerating ? "Generating..." : "Generate Questions"}
                </Button>
                <button
                  onClick={() => handleInputChange('aiScreening', !formData.aiScreening)}
                  className={cn(
                    "w-14 h-7 rounded-full transition-all relative shadow-inner",
                    formData.aiScreening ? "bg-emerald-600" : "bg-slate-200 dark:bg-slate-700"
                  )}
                >
                  <div className={cn(
                    "absolute top-1 w-5 h-5 bg-white rounded-full transition-all shadow-md",
                    formData.aiScreening ? "right-1" : "left-1"
                  )} />
                </button>
              </div>
            </div>

            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <h4 className="text-base font-semibold text-slate-900 dark:text-white">Custom Questions</h4>
                <Button variant="outline" size="sm" className="gap-2 rounded-xl px-5 py-2 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800" onClick={() => {
                  handleInputChange('questions', [...formData.questions, { type: 'Yes/No', text: '', isKnockout: false }]);
                }}>
                  <Plus size={16} /> Add Question
                </Button>
              </div>

              {formData.questions.map((q, i) => (
                <Card key={i} className="p-5 border-purple-100 dark:border-slate-700 rounded-lg space-y-4">
                  <div className="flex items-center justify-between">
                    <select
                      value={q.type}
                      onChange={e => {
                        const newQs = [...formData.questions];
                        newQs[i].type = e.target.value;
                        handleInputChange('questions', newQs);
                      }}
                      className="text-sm font-semibold text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-800 px-4 py-2 rounded-lg outline-none border border-slate-200 dark:border-slate-700"
                    >
                      <option>Yes/No</option>
                      <option>Multiple Choice</option>
                      <option>Short Answer</option>
                    </select>
                    <button onClick={() => handleInputChange('questions', formData.questions.filter((_, idx) => idx !== i))}>
                      <Trash2 size={18} className="text-red-400 hover:text-red-600 transition-colors" />
                    </button>
                  </div>
                  <input
                    placeholder="Enter your question here..."
                    value={q.text}
                    onChange={e => {
                      const newQs = [...formData.questions];
                      newQs[i].text = e.target.value;
                      handleInputChange('questions', newQs);
                    }}
                    className="w-full text-base bg-transparent border-b-2 border-slate-200 dark:border-slate-700 pb-2 outline-none focus:border-emerald-500 transition-colors dark:text-slate-200"
                  />
                  <div className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={q.isKnockout}
                      onChange={e => {
                        const newQs = [...formData.questions];
                        newQs[i].isKnockout = e.target.checked;
                        handleInputChange('questions', newQs);
                      }}
                      className="w-5 h-5 rounded border-slate-300 dark:border-slate-600 text-emerald-600 focus:ring-emerald-500 bg-transparent"
                    />
                    <label className="text-sm font-medium text-slate-600 dark:text-slate-400">Knockout Question (Auto-reject if answer is wrong)</label>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        );

      case 4:
        return (
          <div className="space-y-8">
            <div className="flex items-center justify-between p-4 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-100 dark:border-emerald-800 rounded-xl">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-white dark:bg-slate-800 rounded-lg flex items-center justify-center shadow-sm">
                  <Sparkles className="text-emerald-600 dark:text-emerald-400" size={20} />
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-900 dark:text-white">AI Assistant</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Let AI help you write the perfect job description.</p>
                </div>
              </div>
              <Button
                size="sm"
                onClick={generateWithAI}
                disabled={isGenerating || !formData.title}
                className="gap-2 rounded-lg px-4"
              >
                {isGenerating ? "Generating..." : "Regenerate Content"}
              </Button>
            </div>

            <div className="space-y-3">
              <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Job Responsibilities</label>
              <textarea
                value={formData.responsibilities}
                onChange={e => handleInputChange('responsibilities', e.target.value)}
                className="w-full h-40 px-5 py-4 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400 transition-all text-base resize-none dark:text-slate-200"
                placeholder="List the key responsibilities..."
              />
            </div>

            <div className="space-y-3">
              <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Job Requirements</label>
              <textarea
                value={formData.requirements}
                onChange={e => handleInputChange('requirements', e.target.value)}
                className="w-full h-40 px-5 py-4 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400 transition-all text-base resize-none dark:text-slate-200"
                placeholder="List the required qualifications and skills..."
              />
            </div>

            <div className="space-y-3">
              <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">About Company</label>
              <textarea
                value={formData.aboutCompany}
                onChange={e => handleInputChange('aboutCompany', e.target.value)}
                className="w-full h-32 px-5 py-4 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400 transition-all text-base resize-none dark:text-slate-200"
                placeholder="Briefly describe your company culture and mission..."
              />
            </div>
          </div>
        );

      case 5:
        return (
          <div className="space-y-8">
            <div className="space-y-4">
              <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Job Benefits</label>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {benefitOptions.map(benefit => (
                  <button
                    key={benefit}
                    onClick={() => {
                      const newBenefits = formData.benefits.includes(benefit)
                        ? formData.benefits.filter(b => b !== benefit)
                        : [...formData.benefits, benefit];
                      handleInputChange('benefits', newBenefits);
                    }}
                    className={cn(
                      "flex items-center gap-3 px-4 py-3 rounded-xl border transition-all text-left",
                      formData.benefits.includes(benefit)
                        ? "bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400"
                        : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-600"
                    )}
                  >
                    <div className={cn(
                      "w-4 h-4 rounded border flex items-center justify-center shrink-0",
                      formData.benefits.includes(benefit) ? "bg-emerald-600 border-emerald-600" : "border-slate-300 dark:border-slate-600"
                    )}>
                      {formData.benefits.includes(benefit) && <Check size={12} className="text-white" />}
                    </div>
                    <span className="text-xs font-semibold">{benefit}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-3">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Contact Method</label>
                <div className="grid grid-cols-1 gap-3">
                  {['Platform', 'Email', 'Phone'].map(method => (
                    <button
                      key={method}
                      onClick={() => handleInputChange('contactMethod', method)}
                      className={cn(
                        "flex items-center gap-4 px-6 py-3.5 rounded-xl border transition-all text-left shadow-sm",
                        formData.contactMethod === method
                          ? "bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400"
                          : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-600"
                      )}
                    >
                      <div className={cn(
                        "w-5 h-5 rounded-full border-2 flex items-center justify-center",
                        formData.contactMethod === method ? "border-emerald-600" : "border-slate-300 dark:border-slate-600"
                      )}>
                        {formData.contactMethod === method && <div className="w-3 h-3 bg-emerald-600 rounded-full" />}
                      </div>
                      <span className="font-semibold text-base">{method}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Application Details</label>
                {formData.contactMethod === 'Email' && (
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase">Email ID (Required)</label>
                    <input
                      type="email"
                      required
                      value={formData.contactEmail}
                      onChange={e => handleInputChange('contactEmail', e.target.value)}
                      className="w-full px-5 py-3.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400 transition-all text-base dark:text-slate-200"
                      placeholder="e.g. careers@company.com"
                    />
                  </div>
                )}
                {formData.contactMethod === 'Phone' && (
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase">Phone Number (Required)</label>
                    <input
                      type="tel"
                      required
                      value={formData.contactPhone}
                      onChange={e => handleInputChange('contactPhone', e.target.value)}
                      className="w-full px-5 py-3.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400 transition-all text-base dark:text-slate-200"
                      placeholder="e.g. +91 98765 43210"
                    />
                  </div>
                )}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 uppercase">Application Deadline</label>
                  <input
                    type="date"
                    value={formData.deadline}
                    onChange={e => handleInputChange('deadline', e.target.value)}
                    className="w-full px-5 py-3.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400 transition-all text-base dark:text-slate-200"
                  />
                </div>
                <div className="mt-6 p-5 bg-amber-50 dark:bg-amber-900/20 border border-amber-100 dark:border-amber-900/40 rounded-xl flex gap-4">
                  <Info className="text-amber-600 dark:text-amber-400 shrink-0" size={20} />
                  <p className="text-sm text-amber-700 dark:text-amber-300 leading-relaxed">
                    Setting a deadline helps create urgency for candidates and keeps your pipeline fresh.
                  </p>
                </div>
              </div>
            </div>

            <div className="p-8 bg-slate-900 dark:bg-slate-950 rounded-2xl text-white flex items-center justify-between shadow-xl border border-slate-800">
              <div className="flex items-center gap-5">
                <div className="w-14 h-14 bg-emerald-500 rounded-xl flex items-center justify-center">
                  <Zap size={28} />
                </div>
                <div>
                  <h4 className="text-xl font-semibold">Urgent Hiring</h4>
                  <p className="text-base text-slate-300 dark:text-slate-400 mt-1">Boost visibility and add 'Urgent' badge</p>
                </div>
              </div>
              <button
                onClick={() => handleInputChange('isUrgent', !formData.isUrgent)}
                className={cn(
                  "w-16 h-8 rounded-full transition-all relative shadow-inner",
                  formData.isUrgent ? "bg-emerald-500" : "bg-slate-700 dark:bg-slate-800"
                )}
              >
                <div className={cn(
                  "absolute top-1.5 w-5 h-5 bg-white rounded-full transition-all shadow-md",
                  formData.isUrgent ? "right-1.5" : "left-1.5"
                )} />
              </button>
            </div>
          </div>
        );
      case 6:
        return (
          <div className="space-y-8">
            <div className="p-8 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-100 dark:border-emerald-800 rounded-2xl shadow-inner transition-colors duration-200">
              <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-5">
                  <div className="w-16 h-16 bg-white dark:bg-slate-800 rounded-xl flex items-center justify-center shadow-md">
                    <Building2 className="text-emerald-600 dark:text-emerald-400" size={32} />
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-slate-900 dark:text-white">{formData.title || 'Untitled Job'}</h3>
                    <p className="text-base text-slate-600 dark:text-slate-400 mt-1">{formData.companyName} • {formData.city}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Job Strength</p>
                  <div className="flex items-center gap-3 mt-2">
                    <div className="w-40 h-3 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                      <div className="h-full bg-emerald-500 transition-all duration-500" style={{ width: `${jobStrength}%` }} />
                    </div>
                    <span className="text-lg font-bold text-emerald-600 dark:text-emerald-400">{jobStrength}%</span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
                {[
                  { label: 'Experience', value: formData.experienceLevel },
                  { label: 'Salary', value: formData.salaryMax ? `${formData.salaryCurrency} ${formData.salaryMin}-${formData.salaryMax}` : 'Negotiable' },
                  { label: 'Job Type', value: formData.type },
                  { label: 'Org Type', value: formData.organizationType },
                  { label: 'Education', value: formData.education.length > 0 ? (formData.education.length > 2 ? `${formData.education[0]} +${formData.education.length - 1}` : formData.education.join(', ')) : 'Not specified' },
                  { label: 'Industry', value: formData.industry || 'Not specified' },
                  { label: 'Notice Period', value: formData.noticePeriod || 'Not specified' },
                ].map((item, i) => (
                  <div key={i} className="bg-white/60 dark:bg-slate-800/60 p-5 rounded-xl shadow-sm">
                    <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">{item.label}</p>
                    <p className="text-lg font-bold text-slate-900 dark:text-white mt-2">{item.value}</p>
                  </div>
                ))}
              </div>

              <div className="space-y-5 mb-8">
                <div className="flex flex-col gap-6">
                  <div>
                    <h4 className="text-base font-bold text-slate-900 dark:text-white mb-3">Required Skills</h4>
                    <div className="flex flex-wrap gap-2">
                      {formData.requiredSkills.map((skill, i) => (
                        <span key={i} className="px-4 py-2 bg-white dark:bg-slate-800 border border-emerald-100 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400 text-sm font-bold rounded-xl shadow-sm">
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                  {formData.benefits.length > 0 && (
                    <div>
                      <h4 className="text-base font-bold text-slate-900 dark:text-white mb-3">Company Benefits</h4>
                      <div className="flex flex-wrap gap-2">
                        {formData.benefits.map((benefit, i) => (
                          <span key={i} className="px-4 py-2 bg-emerald-50 dark:bg-emerald-900/10 border border-emerald-100 dark:border-emerald-800 text-emerald-600 dark:text-emerald-400 text-xs font-bold rounded-xl">
                            {benefit}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="border-t border-slate-200 dark:border-slate-700 pt-8 space-y-8">
                <div className="space-y-3">
                  <h4 className="text-base font-bold text-slate-900 dark:text-white">Responsibilities</h4>
                  <ContentRenderer content={formData.responsibilities || 'No responsibilities listed.'} />
                </div>

                <div className="space-y-3">
                  <h4 className="text-base font-bold text-slate-900 dark:text-white">Requirements</h4>
                  <ContentRenderer content={formData.requirements || 'No requirements listed.'} />
                </div>

                <div className="space-y-3">
                  <h4 className="text-base font-bold text-slate-900 dark:text-white">About Company</h4>
                  <ContentRenderer content={formData.aboutCompany || 'No company description listed.'} />
                </div>
              </div>
            </div>

            <div className="flex items-center gap-4 p-6 bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-800 rounded-xl">
              <Info className="text-blue-600 dark:text-blue-400 shrink-0" size={24} />
              <p className="text-sm text-blue-700 dark:text-blue-300 leading-relaxed">
                By publishing, this job will be visible to millions of candidates on SecureVitae and partner networks.
              </p>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="w-full flex flex-col">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <button
            onClick={onClose}
            className="p-1.5 md:p-2 text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-all"
          >
            <ChevronLeft size={20} className="md:w-6 md:h-6" />
          </button>
          <div>
            <h2 className="text-xl md:text-2xl font-bold text-slate-900 dark:text-white">Smart Job Builder</h2>
            <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400">Create a high-impact job posting in minutes</p>
          </div>
        </div>
        <div className="hidden md:flex items-center gap-2">
          {steps.map((step) => (
            <div
              key={step.id}
              className={cn(
                "w-10 h-10 rounded-xl flex items-center justify-center transition-all",
                currentStep === step.id
                  ? "bg-emerald-600 text-white shadow-lg shadow-emerald-600/20"
                  : currentStep > step.id
                    ? "bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600"
                    : "bg-slate-100 dark:bg-slate-800 text-slate-400"
              )}
              title={step.title}
            >
              <step.icon size={18} />
            </div>
          ))}
        </div>
      </div>

      <Card className="flex-1 flex flex-col overflow-hidden shadow-xl border-slate-200 dark:border-slate-800 rounded-2xl bg-white dark:bg-slate-900 transition-colors duration-200">
        <div className="flex-1 overflow-y-auto p-6 md:p-10 no-scrollbar min-h-[500px]">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentStep}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
            >
              {renderStepContent()}
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="px-4 md:px-10 py-4 md:py-6 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/40 dark:bg-slate-900/50 shrink-0 transition-colors duration-200">
          <Button
            variant="outline"
            onClick={prevStep}
            disabled={currentStep === 1}
            className="gap-1.5 md:gap-2 rounded-xl px-4 md:px-8 py-2 md:py-3 text-sm md:text-base dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 h-11 md:h-auto"
          >
            <ChevronLeft size={18} className="md:w-5 md:h-5" />
            Back
          </Button>

          <div className="flex items-center gap-3 md:gap-6">
            <div className="flex flex-col items-end sm:items-center">
              <span className="text-[10px] md:text-sm font-bold text-slate-400 md:text-slate-500 uppercase md:normal-case tracking-wider md:tracking-normal">
                Step {currentStep} <span className="hidden sm:inline">of {steps.length}</span>
                <span className="sm:hidden">/ {steps.length}</span>
              </span>
            </div>

            {currentStep === steps.length ? (
              <Button
                variant="secondary"
                className="gap-2 md:gap-3 rounded-xl px-5 md:px-10 py-2 md:py-3.5 shadow-lg shadow-emerald-600/20 text-sm md:text-base h-11 md:h-auto"
                loading={isPublishing}
                onClick={() => onPublish({
                  title: formData.title,
                  companyName: formData.companyName,
                  companyWebsite: formData.companyWebsite,
                  companyType: formData.organizationType,
                  department: formData.department,
                  industry: formData.industry,
                  experience: formData.experienceLevel,
                  location: `${formData.workMode} • ${formData.city}`,
                  type: formData.type,
                  salary: formData.salaryMax ? `${formData.salaryCurrency} ${formData.salaryMin}-${formData.salaryMax}` : 'Negotiable',
                  openings: parseInt(formData.openings) || 1,
                  skills: formData.requiredSkills,
                  description: formData.responsibilities + "\n\n" + formData.requirements,
                  responsibilities: formData.responsibilities,
                  requirements: formData.requirements,
                  aboutCompany: formData.aboutCompany,
                  deadline: formData.deadline,
                  isUrgent: formData.isUrgent,
                  benefits: formData.benefits,
                  education: formData.education,
                  noticePeriod: formData.noticePeriod,
                  contactMethod: formData.contactMethod,
                  contactEmail: formData.contactEmail,
                  contactPhone: formData.contactPhone,
                  questions: formData.questions,
                  applicantsCount: 0,
                  status: 'open',
                  postedAt: new Date().toISOString()
                })}
              >
                Publish
                <Check size={18} className="md:w-5 md:h-5" />
              </Button>
            ) : (
              <Button
                variant="secondary"
                className="gap-2 md:gap-3 rounded-xl px-5 md:px-10 py-2 md:py-3.5 shadow-lg shadow-emerald-600/20 text-sm md:text-base h-11 md:h-auto"
                onClick={nextStep}
              >
                Continue
                <ChevronRight size={18} className="md:w-5 md:h-5" />
              </Button>
            )}
          </div>
        </div>
      </Card>
    </div>
  );
}
