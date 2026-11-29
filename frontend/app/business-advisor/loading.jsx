"use client";

import React from "react";
import { SkeletonBlock, SkeletonCard, AdvisoryReportSkeleton } from "../../components/Skeleton";

export default function BusinessAdvisorLoading() {
  return (
    <div className="min-h-screen bg-[#f8fafc] pt-24 pb-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto flex flex-col gap-6 animate-fade-in">
      <SkeletonCard>
        <div className="flex items-center gap-3">
          <SkeletonBlock className="w-12 h-12 rounded-2xl" />
          <div className="space-y-2">
            <SkeletonBlock className="w-64 sm:w-80 h-7" />
            <SkeletonBlock className="w-48 sm:w-96 h-4" />
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4">
          <SkeletonBlock className="h-14 rounded-xl" />
          <SkeletonBlock className="h-14 rounded-xl" />
          <SkeletonBlock className="h-14 rounded-xl" />
        </div>
      </SkeletonCard>

      <AdvisoryReportSkeleton />
    </div>
  );
}
