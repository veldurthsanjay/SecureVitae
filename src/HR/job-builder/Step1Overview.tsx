import React, { useState, useRef, useEffect } from 'react';
import { Sparkles, MapPin, Clock, User, Link, Phone, Banknote, ChevronDown, Upload, X, Building2, Briefcase, Globe, Layout, Laptop, Target, Database, TrendingUp, Search } from 'lucide-react';
import { Button } from '../../Shared/Button';
import { cn } from '../../Shared/lib/utils';
import { StepProps } from './types';
import { companyTypes, departments, industryOptions, jobTypes, workModes, experienceLevels, currencies, salaryRangesLPA, joiningTimelines } from './constants';
import { ROLES, LOCATIONS } from '../../Shared/data/searchData';

export const Step1Overview: React.FC<StepProps> = ({ formData, handleInputChange, isGenerating, generateWithAI }) => {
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
            <div className="p-6 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-800 space-y-6 animate-in fade-in duration-500">
                <div className="flex flex-col sm:flex-row gap-6">
                    <div className="space-y-3 shrink-0">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                            <Building2 size={12} />
                            Company Logo
                        </label>
                        <div className="relative group">
                            <div className={cn(
                                "w-20 h-20 rounded-2xl border-2 border-dashed flex flex-col items-center justify-center transition-all overflow-hidden bg-white dark:bg-slate-900",
                                formData.companyLogo ? "border-emerald-500" : "border-slate-200 dark:border-slate-700 hover:border-emerald-400"
                            )}>
                                {formData.companyLogo ? (
                                    <div className="relative w-full h-full">
                                        <img src={formData.companyLogo} alt="Logo" className="w-full h-full object-contain p-2" />
                                        <button
                                            onClick={() => handleInputChange('companyLogo', '')}
                                            className="absolute top-1 right-1 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                                        >
                                            <X size={10} />
                                        </button>
                                    </div>
                                ) : (
                                    <label className="cursor-pointer flex flex-col items-center gap-1 p-2 w-full h-full justify-center">
                                        <Upload size={18} className="text-slate-400 group-hover:text-emerald-500" />
                                        <span className="text-[8px] font-bold text-slate-500 uppercase">Logo</span>
                                        <input
                                            type="file"
                                            accept="image/*"
                                            className="hidden"
                                            onChange={e => {
                                                const file = e.target.files?.[0];
                                                if (file) {
                                                    if (file.size > 500 * 1024) {
                                                        alert('Logo must be < 500KB');
                                                        return;
                                                    }
                                                    const reader = new FileReader();
                                                    reader.onloadend = () => handleInputChange('companyLogo', reader.result as string);
                                                    reader.readAsDataURL(file);
                                                }
                                            }}
                                        />
                                    </label>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Company Name</label>
                            <input
                                value={formData.companyName}
                                onChange={e => handleInputChange('companyName', e.target.value)}
                                className="w-full px-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400 transition-all dark:text-slate-200 font-bold"
                                placeholder="e.g. Acme corp"
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Company Website</label>
                            <input
                                value={formData.companyWebsite}
                                onChange={e => handleInputChange('companyWebsite', e.target.value)}
                                className="w-full px-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400 transition-all dark:text-slate-200"
                                placeholder="e.g. acme.com"
                            />
                        </div>

                        <div className="col-span-full space-y-2">
                            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Company Type</label>
                            <div className="flex flex-wrap gap-2">
                                {companyTypes.map(type => (
                                    <button
                                        key={type}
                                        type="button"
                                        onClick={() => handleInputChange('companyType', type)}
                                        className={cn(
                                            "px-4 py-2 rounded-lg border text-xs font-bold transition-all",
                                            formData.companyType === type
                                                ? "bg-emerald-600 border-emerald-600 text-white shadow-lg shadow-emerald-500/10"
                                                : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:border-slate-300 dark:hover:border-slate-600"
                                        )}
                                    >
                                        {type}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="space-y-2">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                    <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-2">
                        <Briefcase size={16} className="text-emerald-500" />
                        Job Title
                    </label>
                    <Button
                        variant="primary"
                        size="sm"
                        loading={isGenerating}
                        onClick={generateWithAI}
                        className="w-full sm:w-auto gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-lg shadow-emerald-600/20"
                    >
                        <Sparkles size={16} />
                        Generate (AI)
                    </Button>
                </div>
                <div className="relative" ref={titleRef}>
                    <input
                        value={formData.title}
                        onChange={e => {
                            handleInputChange('title', e.target.value);
                            setShowTitleSugs(e.target.value.length > 0);
                        }}
                        onFocus={() => { if ((formData.title || '').length > 0) setShowTitleSugs(true); }}
                        className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400 transition-all dark:text-slate-200 font-bold"
                        placeholder="e.g. Senior Product Designer"
                        autoComplete="off"
                    />
                    {showTitleSugs && filteredRoles.length > 0 && (
                        <div className="absolute left-0 right-0 top-full mt-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-2xl z-50 overflow-hidden max-h-[240px] overflow-y-auto">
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
                        </div>
                    )}
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <div className="space-y-2">
                    <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                        Industry
                    </label>
                    <div className="relative">
                        <select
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
                    <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                        Department
                    </label>
                    <div className="relative">
                        <select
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
                    <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                        Job Mode
                    </label>
                    <div className="relative">
                        <select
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
                    <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-2">
                        <MapPin size={16} className="text-emerald-500" />
                        Job Location
                        <span className="text-[10px] font-bold text-amber-500 bg-amber-50 dark:bg-amber-900/20 px-2 py-0.5 rounded-md uppercase tracking-wider">Required for {formData.workMode}</span>
                    </label>
                    <div className="relative" ref={cityRef}>
                        <input
                            value={formData.city}
                            onChange={e => {
                                handleInputChange('city', e.target.value);
                                setShowCitySugs(e.target.value.length > 0);
                            }}
                            onFocus={() => { if ((formData.city || '').length > 0) setShowCitySugs(true); }}
                            className="w-full px-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400 transition-all dark:text-slate-200 font-bold"
                            placeholder="e.g. Hyderabad, Bangalore, Mumbai..."
                            autoComplete="off"
                        />
                        {showCitySugs && filteredCities.length > 0 && (
                            <div className="absolute left-0 right-0 top-full mt-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-2xl z-50 overflow-hidden max-h-[240px] overflow-y-auto">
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
                            </div>
                        )}
                    </div>
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-2">
                    <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                        Job Type
                    </label>
                    <div className="relative">
                        <select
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
                    <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                        Notice Period
                    </label>
                    <div className="relative">
                        <select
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
                    <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                        No. of Openings
                    </label>
                    <input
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
                    <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-2">
                        Experience Required (Years)
                    </label>
                    <div className="flex items-center gap-3">
                        <div className="relative flex-1">
                            <input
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
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Quick Select Range</label>
                        <div className="relative">
                            <select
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
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Custom / Exact Range (in LPA)</label>
                        <div className="flex items-center gap-3">
                            <input
                                placeholder="Min"
                                type="number"
                                value={formData.salaryMin}
                                onChange={e => handleInputChange('salaryMin', e.target.value)}
                                onWheel={e => e.currentTarget.blur()}
                                className="w-full px-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400 transition-all dark:text-slate-200 font-bold"
                            />
                            <span className="text-slate-300 dark:text-slate-600">—</span>
                            <input
                                placeholder="Max"
                                type="number"
                                value={formData.salaryMax}
                                onChange={e => handleInputChange('salaryMax', e.target.value)}
                                onWheel={e => e.currentTarget.blur()}
                                className="w-full px-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400 transition-all dark:text-slate-200 font-bold"
                            />
                            <select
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

            <div className="pt-6 border-t border-slate-100 dark:border-slate-800">
                <label className="flex items-center gap-3 cursor-pointer group mb-4">
                    <div
                        onClick={() => handleInputChange('isWalkIn', !formData.isWalkIn)}
                        className={cn(
                            "w-12 h-6 rounded-full transition-all relative",
                            formData.isWalkIn ? "bg-emerald-500" : "bg-slate-200 dark:bg-slate-700"
                        )}
                    >
                        <div className={cn(
                            "absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-all",
                            formData.isWalkIn ? "translate-x-6" : "translate-x-0"
                        )} />
                    </div>
                    <span className="text-sm font-bold text-slate-700 dark:text-slate-300">This is a Walk-in Interview Drive</span>
                </label>

                {formData.isWalkIn && (
                    <div className="p-6 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-800 space-y-6 animate-in fade-in slide-in-from-top-4 duration-300">
                        <div className="space-y-4">
                            <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400">
                                <MapPin size={18} />
                                <h4 className="text-sm font-bold uppercase tracking-wider">Exact Interview Location</h4>
                            </div>
                            <textarea
                                value={formData.walkInAddress}
                                onChange={e => handleInputChange('walkInAddress', e.target.value)}
                                className="w-full px-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400 transition-all dark:text-slate-200 text-sm min-h-[80px]"
                                placeholder="Full Office Address, Floor, Landmark..."
                            />
                        </div>

                        <div className="grid grid-cols-1 gap-6">
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                                    <Link size={12} /> Google Maps Link
                                </label>
                                <input
                                    value={formData.walkInGoogleMapsLink}
                                    onChange={e => handleInputChange('walkInGoogleMapsLink', e.target.value)}
                                    className="w-full px-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400 transition-all dark:text-slate-200 text-sm"
                                    placeholder="https://maps.google.com/..."
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                                    <Clock size={12} /> Date & Time Slot
                                </label>
                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                    <input
                                        type="date"
                                        value={formData.walkInDate}
                                        onChange={e => handleInputChange('walkInDate', e.target.value)}
                                        className="w-full px-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400 transition-all dark:text-slate-200 text-sm"
                                    />
                                    <div className="flex items-center gap-2 sm:col-span-2">
                                        <input
                                            type="time"
                                            value={formData.walkInStartTime}
                                            onChange={e => handleInputChange('walkInStartTime', e.target.value)}
                                            className="flex-1 px-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400 transition-all dark:text-slate-200 text-sm"
                                        />
                                        <span className="text-slate-400 font-bold text-xs uppercase">to</span>
                                        <input
                                            type="time"
                                            value={formData.walkInEndTime}
                                            onChange={e => handleInputChange('walkInEndTime', e.target.value)}
                                            className="flex-1 px-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400 transition-all dark:text-slate-200 text-sm"
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                                    <User size={12} /> Contact Person / Dept
                                </label>
                                <input
                                    value={formData.walkInContactPerson}
                                    onChange={e => handleInputChange('walkInContactPerson', e.target.value)}
                                    className="w-full px-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400 transition-all dark:text-slate-200 text-sm"
                                    placeholder="e.g. Mr. Rahul (HR)"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
                                    <Phone size={12} /> Contact Phone Number
                                </label>
                                <input
                                    value={formData.walkInContactPhone}
                                    onChange={e => handleInputChange('walkInContactPhone', e.target.value)}
                                    className="w-full px-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400 transition-all dark:text-slate-200 text-sm"
                                    placeholder="e.g. +91 9876543210"
                                />
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};
