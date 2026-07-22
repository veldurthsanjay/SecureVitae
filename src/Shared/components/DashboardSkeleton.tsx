import React from 'react';
import { Skeleton } from './Skeleton';

/**
 * A premium, responsive Dashboard Skeleton loading layout.
 * - Matches the layout grid of both Job Seeker and HR Dashboards
 * - Shimmers smoothly during bundle lazy-loading or initial bootstrapping
 */
export function DashboardSkeleton() {
  return (
    <div className="min-h-screen bg-slate-50/30 dark:bg-slate-950 flex flex-col transition-colors duration-200">
      {/* TopNav Skeleton */}
      <header className="h-16 md:h-[84px] lg:h-[88px] xl:h-[94px] bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200/50 dark:border-slate-800/50 px-6 md:px-12 flex items-center justify-between fixed top-0 left-0 right-0 z-50">
        <div className="flex items-center gap-3">
          <Skeleton variant="rectangular" width={34} height={34} className="rounded-xl" />
          <div className="flex flex-col gap-1.5">
            <Skeleton variant="rectangular" width={110} height={18} />
            <Skeleton variant="rectangular" width={70} height={10} />
          </div>
        </div>
        <div className="hidden md:flex items-center gap-2 lg:gap-4">
          <Skeleton variant="rectangular" width={84} height={38} className="rounded-2xl" />
          <Skeleton variant="rectangular" width={84} height={38} className="rounded-2xl" />
          <Skeleton variant="rectangular" width={84} height={38} className="rounded-2xl" />
          <Skeleton variant="rectangular" width={84} height={38} className="rounded-2xl" />
        </div>
        <div className="flex items-center gap-3.5">
          <Skeleton variant="circular" width={38} height={38} />
          <Skeleton variant="circular" width={38} height={38} />
        </div>
      </header>

      {/* Main Content Grid Skeleton */}
      <main className="max-w-7xl mx-auto p-4 md:p-8 pb-24 md:pb-8 w-full flex flex-col pt-20 md:pt-28 gap-6 flex-1">
        {/* Header/Title block */}
        <div className="flex flex-col gap-2 text-left">
          <Skeleton variant="rectangular" width={240} height={28} />
          <Skeleton variant="rectangular" width={380} height={16} />
        </div>

        {/* Dashboard grid template */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 flex flex-col gap-6">
            <Skeleton variant="rounded" height={130} className="w-full" />
            <Skeleton variant="rounded" height={340} className="w-full" />
          </div>
          <div className="flex flex-col gap-6">
            <Skeleton variant="rounded" height={220} className="w-full" />
            <Skeleton variant="rounded" height={250} className="w-full" />
          </div>
        </div>
      </main>

      {/* Mobile Bottom Navigation Bar Skeleton */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white/80 dark:bg-slate-900/80 border-t border-slate-200/50 dark:border-slate-800/50 px-4 py-3 flex items-center justify-around z-50">
        <Skeleton variant="circular" width={30} height={30} />
        <Skeleton variant="circular" width={30} height={30} />
        <Skeleton variant="circular" width={30} height={30} />
        <Skeleton variant="circular" width={30} height={30} />
      </nav>
    </div>
  );
}
