import React, { useState, useRef, useEffect } from 'react';
import { Sparkles, MapPin, Clock, User, Link, Phone, Banknote, ChevronDown, Upload, X, Building2, Briefcase, Globe, Layout, Laptop, Target, Database, TrendingUp, Search } from 'lucide-react';
import { motion } from 'motion/react';
import { Button } from '../../Shared/Button';
import { cn } from '../../Shared/lib/utils';
import { StepProps } from './types';
import { companyTypes, departments, industryOptions, jobTypes, workModes, experienceLevels, currencies, salaryRangesLPA, joiningTimelines } from './constants';
import { ROLES, LOCATIONS } from '../../Shared/data/searchData';

export const Step1Overview: React.FC<StepProps> = ({ formData, handleInputChange, isGenerating, generateWithAI }) => {
    const getTodayString = () => {
        const today = new Date();
        const yyyy = today.getFullYear();
        const mm = String(today.getMonth() + 1).padStart(2, '0');
        const dd = String(today.getDate()).padStart(2, '0');
        return `${yyyy}-${mm}-${dd}`;
    };

    const [showTitleSugs, setShowTitleSugs] = useState(false);
    const titleRef = useRef<HTMLDivElement>(null);
    const [showCitySugs, setShowCitySugs] = useState(false);
    const cityRef = useRef<HTMLDivElement>(null);

    const filteredRoles = ROLES
        .filter(r => r.toLowerCase().includes((formData.title || '').toLowerCase()) && r.toLowerCase() !== (formData.title || '').toLowerCase())
        .slice(0, 8);

    const filteredCities = LOCATIONS
        .filter(l => l.toLowerCase().includes((formData.city || '').toLowerCase()) && l.toLowerCase() !== (formData.city || '').toLowerCase())
        .slice(0, 8);

    useEffect(() => {
        const handleClickOutside = (e: MouseEvent) => {
            if (titleRef.current && !titleRef.current.contains(e.target as Node)) {
                setShowTitleSugs(false);
            }
            if (cityRef.current && !cityRef.current.contains(e.target as Node)) {
                setShowCitySugs(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    return (
        <div className="space-y-8">


            <div className="space-y-2">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                    <label htmlFor="title" className="text-sm font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-2">
                        <Briefcase size={16} className="text-emerald-500" />
                        Job Title
                    </label>
                    <Button
                        variant="primary"
                        size="sm"
                        loading={isGenerating}
                        onClick={generateWithAI}
                        className="w-full sm:w-auto gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-lg shadow-emerald-600/20 transition-all duration-200 hover:-translate-y-0.5"
                    >
                        <Sparkles size={16} />
                        Generate with Secure AI
                    </Button>
                </div>
                <div className="relative" ref={titleRef}>
                    <input
                        id="title"
                        name="title"
                        value={formData.title}
                        onChange={e => {
                            handleInputChange('title', e.target.value);
                            setShowTitleSugs(e.target.value.length > 0);
                        }}
                        onFocus={() => { if ((formData.title || '').length > 0) setShowTitleSugs(true); }}
                        className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 focus:bg-white dark:focus:bg-slate-900/50 focus:shadow-lg focus:shadow-emerald-500/5 transition-all dark:text-slate-200 font-bold"
                        placeholder="e.g. Senior Product Designer"
                        autoComplete="off"
                    />
                    {showTitleSugs && filteredRoles.length > 0 && (
                        <motion.div
                            initial={{ opacity: 0, y: -8, scale: 0.98 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            className="absolute left-0 right-0 top-full mt-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-2xl z-50 overflow-hidden max-h-[240px] overflow-y-auto"
                        >
                            {filteredRoles.map(role => (
                                <button
                                    key={role}
                                    type="button"
                                    onMouseDown={() => {
                                        handleInputChange('title', role);
                                        setShowTitleSugs(false);
                                    }}
                                    className="w-full text-left px-5 py-3 text-sm font-bold text-slate-600 dark:text-slate-300 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 hover:text-emerald-600 transition-all border-b last:border-0 border-slate-50 dark:border-slate-800"
                                >
                                    {role}
                                </button>
                            ))}
                        </motion.div>
                    )}
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <div className="space-y-2">
                    <label htmlFor="industry" className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                        Industry
                    </label>
                    <div className="relative">
                        <select
                            id="industry"
                            name="industry"
                            value={formData.industry}
                            onChange={e => handleInputChange('industry', e.target.value)}
                            className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400 appearance-none transition-all dark:text-slate-200 font-bold"
                        >
                            <option value="">Select Industry</option>
                            {industryOptions.map(ind => <option key={ind} value={ind}>{ind}</option>)}
                        </select>
                        <ChevronDown size={16} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                    </div>
                </div>

                <div className="space-y-2">
                    <label htmlFor="department" className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                        Department
                    </label>
                    <div className="relative">
                        <select
                            id="department"
                            name="department"
                            value={formData.department}
                            onChange={e => handleInputChange('department', e.target.value)}
                            className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400 appearance-none transition-all dark:text-slate-200 font-bold"
                        >
                            <option value="">Select Department</option>
                            {departments.map(dept => <option key={dept} value={dept}>{dept}</option>)}
                        </select>
                        <ChevronDown size={16} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                    </div>
                </div>

                <div className="space-y-2">
                    <label htmlFor="workMode" className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                        Job Mode
                    </label>
                    <div className="relative">
                        <select
                            id="workMode"
                            name="workMode"
                            value={formData.workMode}
                            onChange={e => handleInputChange('workMode', e.target.value)}
                            className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400 appearance-none transition-all dark:text-slate-200 font-bold"
                        >
                            <option value="">Select Mode</option>
                            {workModes.map(mode => <option key={mode} value={mode}>{mode}</option>)}
                        </select>
                        <ChevronDown size={16} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                    </div>
                </div>
            </div>

            {(formData.workMode === 'On-site' || formData.workMode === 'Hybrid') && (
                <div className="space-y-2">
                    <label htmlFor="city" className="text-sm font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-2">
                        <MapPin size={16} className="text-emerald-500" />
                        Job Location
                        <span className="text-[10px] font-bold text-amber-500 bg-amber-50 dark:bg-amber-900/20 px-2 py-0.5 rounded-md uppercase tracking-wider">Required for {formData.workMode}</span>
                    </label>
                    <div className="relative" ref={cityRef}>
                        <input
                            id="city"
                            name="city"
                            value={formData.city}
                            onChange={e => {
                                handleInputChange('city', e.target.value);
                                setShowCitySugs(e.target.value.length > 0);
                            }}
                            onFocus={() => { if ((formData.city || '').length > 0) setShowCitySugs(true); }}
                            className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 focus:bg-white dark:focus:bg-slate-900/50 focus:shadow-lg focus:shadow-emerald-500/5 transition-all dark:text-slate-200 font-bold"
                            placeholder="e.g. Hyderabad, Bangalore, Mumbai..."
                            autoComplete="off"
                        />
                        {showCitySugs && filteredCities.length > 0 && (
                            <motion.div
                                initial={{ opacity: 0, y: -8, scale: 0.98 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                className="absolute left-0 right-0 top-full mt-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-2xl z-50 overflow-hidden max-h-[240px] overflow-y-auto"
                            >
                                {filteredCities.map(city => (
                                    <button
                                        key={city}
                                        type="button"
                                        onMouseDown={() => {
                                            handleInputChange('city', city);
                                            setShowCitySugs(false);
                                        }}
                                        className="w-full text-left px-5 py-3 text-sm font-bold text-slate-600 dark:text-slate-300 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 hover:text-emerald-600 transition-all border-b last:border-0 border-slate-50 dark:border-slate-800"
                                    >
                                        {city}
                                    </button>
                                ))}
                            </motion.div>
                        )}
                    </div>
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-2">
                    <label htmlFor="type" className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                        Job Type
                    </label>
                    <div className="relative">
                        <select
                            id="type"
                            name="type"
                            value={formData.type}
                            onChange={e => handleInputChange('type', e.target.value)}
                            className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400 appearance-none transition-all dark:text-slate-200 font-bold"
                        >
                            <option value="">Select Type</option>
                            {jobTypes.map(type => <option key={type} value={type}>{type}</option>)}
                        </select>
                        <ChevronDown size={16} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                    </div>
                </div>

                <div className="space-y-2">
                    <label htmlFor="noticePeriod" className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                        Notice Period
                    </label>
                    <div className="relative">
                        <select
                            id="noticePeriod"
                            name="noticePeriod"
                            value={formData.noticePeriod}
                            onChange={e => handleInputChange('noticePeriod', e.target.value)}
                            className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400 appearance-none transition-all dark:text-slate-200 font-bold"
                        >
                            <option value="">Select Notice Period</option>
                            {joiningTimelines.map(v => <option key={v} value={v}>{v}</option>)}
                        </select>
                        <ChevronDown size={16} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                    </div>
                </div>

                <div className="space-y-2">
                    <label htmlFor="openings" className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                        No. of Openings
                    </label>
                    <input
                        id="openings"
                        name="openings"
                        type="number"
                        min="1"
                        value={formData.openings}
                        onChange={e => handleInputChange('openings', e.target.value)}
                        onWheel={e => e.currentTarget.blur()}
                        className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400 transition-all dark:text-slate-200 font-bold"
                        placeholder="e.g. 3"
                    />
                </div>
            </div>

            <div className="grid grid-cols-1 gap-6">
                <div className="space-y-2">
                    <label htmlFor="experienceMin" className="text-sm font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-2">
                        Experience Required (Years)
                    </label>
                    <div className="flex items-center gap-3">
                        <div className="relative flex-1">
                            <input
                                id="experienceMin"
                                name="experienceMin"
                                placeholder="Min"
                                type="number"
                                min="0"
                                value={formData.experienceMin}
                                onChange={e => handleInputChange('experienceMin', e.target.value)}
                                onWheel={e => e.currentTarget.blur()}
                                className="w-full px-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400 transition-all dark:text-slate-200 font-bold"
                            />
                            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-slate-400 lowercase italic">Min</span>
                        </div>
                        <span className="text-slate-300 dark:text-slate-600">—</span>
                        <div className="relative flex-1">
                            <input
                                id="experienceMax"
                                name="experienceMax"
                                placeholder="Max"
                                type="number"
                                min="0"
                                value={formData.experienceMax}
                                onChange={e => handleInputChange('experienceMax', e.target.value)}
                                onWheel={e => e.currentTarget.blur()}
                                className="w-full px-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400 transition-all dark:text-slate-200 font-bold"
                            />
                            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-slate-400 lowercase italic">Max</span>
                        </div>
                    </div>
                </div>
            </div>

            <div className="space-y-4">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-2">
                    Salary Budget (LPA)
                </label>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                        <label htmlFor="quickSalary" className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Quick Select Range</label>
                        <div className="relative">
                            <select
                                id="quickSalary"
                                name="quickSalary"
                                onChange={e => {
                                    const val = e.target.value;
                                    if (val === 'Negotiable' || val === '50+ LPA') {
                                        handleInputChange('salaryMin', val === 'Negotiable' ? '0' : '50');
                                        handleInputChange('salaryMax', val === 'Negotiable' ? '0' : '100');
                                    } else {
                                        const match = val.match(/(\d+)-(\d+)/);
                                        if (match) {
                                            handleInputChange('salaryMin', match[1]);
                                            handleInputChange('salaryMax', match[2]);
                                        }
                                    }
                                }}
                                className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400 appearance-none transition-all dark:text-slate-200 font-bold text-sm"
                            >
                                <option value="">Choose standard range...</option>
                                {salaryRangesLPA.map(range => <option key={range} value={range}>{range}</option>)}
                            </select>
                            <ChevronDown size={16} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label htmlFor="salaryMin" className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Custom / Exact Range (in LPA)</label>
                        <div className="flex items-center gap-3">
                            <input
                                id="salaryMin"
                                name="salaryMin"
                                placeholder="Min"
                                type="number"
                                value={formData.salaryMin}
                                onChange={e => handleInputChange('salaryMin', e.target.value)}
                                onWheel={e => e.currentTarget.blur()}
                                className="w-full px-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400 transition-all dark:text-slate-200 font-bold"
                            />
                            <span className="text-slate-300 dark:text-slate-600">—</span>
                            <input
                                id="salaryMax"
                                name="salaryMax"
                                placeholder="Max"
                                type="number"
                                value={formData.salaryMax}
                                onChange={e => handleInputChange('salaryMax', e.target.value)}
                                onWheel={e => e.currentTarget.blur()}
                                className="w-full px-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400 transition-all dark:text-slate-200 font-bold"
                            />
                            <select
                                id="salaryCurrency"
                                name="salaryCurrency"
                                value={formData.salaryCurrency}
                                onChange={e => handleInputChange('salaryCurrency', e.target.value)}
                                className="w-[80px] px-2 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400 appearance-none transition-all dark:text-slate-200 text-xs font-bold"
                            >
                                {currencies.map(c => <option key={c} value={c}>{c}</option>)}
                            </select>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
