"use client";

import React from "react";
import { SkeletonBlock, SkeletonCard, SkeletonText } from "../../components/Skeleton";

export default function FaqLoading() {
  return (
    <div className="min-h-screen bg-[#f8fafc] pt-24 sm:pt-28 pb-20 px-4 max-w-5xl mx-auto flex flex-col gap-6 animate-fade-in">
      {/* Header Banner Skeleton */}
      <SkeletonCard className="border-slate-200 bg-white">
        <div className="flex items-center gap-3">
          <SkeletonBlock className="w-10 h-10 rounded-xl" />
          <div className="space-y-2">
            <SkeletonBlock className="w-64 sm:w-96 h-7" />
            <SkeletonBlock className="w-48 sm:w-80 h-4" />
          </div>
        </div>
        <SkeletonBlock className="w-full h-12 rounded-xl mt-4" />
      </SkeletonCard>

      {/* Category Pills Skeleton */}
      <div className="flex gap-2 overflow-hidden py-1">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <SkeletonBlock key={i} className="w-28 sm:w-36 h-9 rounded-full" />
        ))}
      </div>

      {/* Accordion Questions Skeleton */}
      <div className="space-y-3.5">
        {[1, 2, 3, 4, 5].map((i) => (
          <SkeletonCard key={i} className="p-5 border-slate-200 bg-white gap-3">
            <div className="flex items-center justify-between">
              <SkeletonBlock className="w-3/4 sm:w-1/2 h-5" />
              <SkeletonBlock className="w-6 h-6 rounded-full" />
            </div>
            <SkeletonText lines={2} lineClassName="h-3" />
          </SkeletonCard>
        ))}
      </div>
    </div>
  );
}
