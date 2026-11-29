"use client";

import React from "react";

/**
 * Low-Bandwidth High-Performance Shimmer Skeleton Components
 * Designed for low-memory devices, avoiding layout reflows.
 */

export function SkeletonBlock({ className = "" }) {
  return (
    <div
      className={`skeleton-shimmer rounded-xl ${className}`}
      aria-hidden="true"
    />
  );
}

export function SkeletonText({ lines = 1, className = "", lineClassName = "h-4" }) {
  return (
    <div className={`space-y-2.5 ${className}`} aria-hidden="true">
      {Array.from({ length: lines }).map((_, i) => (
        <div
          key={i}
          className={`skeleton-shimmer rounded ${lineClassName} ${
            i === lines - 1 && lines > 1 ? "w-3/4" : "w-full"
          }`}
        />
      ))}
    </div>
  );
}

export function SkeletonBadge({ className = "w-20 h-6" }) {
  return (
    <div
      className={`skeleton-shimmer rounded-full ${className}`}
      aria-hidden="true"
    />
  );
}

export function SkeletonCard({ children, className = "" }) {
  return (
    <div
      className={`w-full bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm flex flex-col gap-6 ${className}`}
      aria-hidden="true"
    >
      {children}
    </div>
  );
}

/**
 * Scheme Matcher Results Skeleton
 * Matches the 4-card structure of the Scheme Matcher output view.
 */
export function SchemeResultsSkeleton() {
  return (
    <div className="flex flex-col gap-6 sm:gap-8 animate-fade-in" aria-busy="true" aria-live="polite">
      {/* CARD 1: 10% Margin & Project Cost Breakdown */}
      <SkeletonCard>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <SkeletonBlock className="w-10 h-10 rounded-xl" />
            <div className="space-y-1.5">
              <SkeletonBlock className="w-48 sm:w-64 h-6" />
              <SkeletonBlock className="w-32 h-4" />
            </div>
          </div>
          <SkeletonBadge className="w-28 h-7 self-start sm:self-auto" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[1, 2, 3].map((col) => (
            <div key={col} className="p-5 rounded-xl border border-slate-200/80 bg-slate-50/60 flex flex-col gap-3">
              <SkeletonBlock className="w-24 h-3.5" />
              <SkeletonBlock className="w-36 h-8" />
              <SkeletonBlock className="w-full h-3" />
            </div>
          ))}
        </div>
      </SkeletonCard>

      {/* CARD 2: Matched Schemes Listing */}
      <SkeletonCard>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <SkeletonBlock className="w-10 h-10 rounded-xl" />
            <div className="space-y-1.5">
              <SkeletonBlock className="w-56 h-6" />
              <SkeletonBlock className="w-40 h-4" />
            </div>
          </div>
          <SkeletonBadge className="w-32 h-7" />
        </div>

        <div className="space-y-4">
          {[1, 2].map((s) => (
            <div key={s} className="p-5 rounded-xl border border-slate-200 bg-white space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1.5">
                  <SkeletonBlock className="w-64 sm:w-80 h-6" />
                  <SkeletonBlock className="w-44 h-4" />
                </div>
                <SkeletonBadge className="w-24 h-7" />
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                {[1, 2, 3, 4].map((chip) => (
                  <div key={chip} className="p-3 bg-slate-50 rounded-lg space-y-1">
                    <SkeletonBlock className="w-16 h-3" />
                    <SkeletonBlock className="w-20 h-5" />
                  </div>
                ))}
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <SkeletonBlock className="w-32 h-10 rounded-lg" />
                <SkeletonBlock className="w-36 h-10 rounded-lg" />
              </div>
            </div>
          ))}
        </div>
      </SkeletonCard>

      {/* CARD 3: Bank Branches */}
      <SkeletonCard>
        <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
          <SkeletonBlock className="w-10 h-10 rounded-xl" />
          <div className="space-y-1.5">
            <SkeletonBlock className="w-48 h-6" />
            <SkeletonBlock className="w-36 h-4" />
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[1, 2, 3].map((b) => (
            <div key={b} className="p-4 rounded-xl border border-slate-200 space-y-3">
              <SkeletonBlock className="w-40 h-5" />
              <SkeletonBlock className="w-full h-3" />
              <SkeletonBlock className="w-28 h-4" />
            </div>
          ))}
        </div>
      </SkeletonCard>
    </div>
  );
}

/**
 * Business Advisor Full Report Skeleton
 * Matches the comprehensive viability & financial report structure.
 */
export function AdvisoryReportSkeleton() {
  return (
    <div className="flex flex-col gap-6 sm:gap-8 pt-2 animate-fade-in" aria-busy="true" aria-live="polite">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200">
        <div className="flex items-center gap-3">
          <SkeletonBadge className="w-16 h-6" />
          <SkeletonBlock className="w-48 sm:w-64 h-7" />
        </div>
        <SkeletonBadge className="w-32 h-6" />
      </div>

      {/* CARD 1: Audio Player Skeleton */}
      <SkeletonCard>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <SkeletonBlock className="w-10 h-10 rounded-xl" />
            <div className="space-y-1">
              <SkeletonBlock className="w-44 h-5" />
              <SkeletonBlock className="w-32 h-3.5" />
            </div>
          </div>
          <SkeletonBadge className="w-28 h-6" />
        </div>
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <SkeletonBlock className="w-48 h-10 rounded-lg" />
          <SkeletonBlock className="w-36 h-9 rounded-lg" />
        </div>
      </SkeletonCard>

      {/* CARD 2: Feasibility & Viability Scorecard */}
      <SkeletonCard>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <SkeletonBlock className="w-10 h-10 rounded-xl" />
            <div className="space-y-1.5">
              <SkeletonBlock className="w-52 h-6" />
              <SkeletonBlock className="w-36 h-3.5" />
            </div>
          </div>
          <SkeletonBadge className="w-32 h-7" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((stat) => (
            <div key={stat} className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-2">
              <SkeletonBlock className="w-20 h-3" />
              <SkeletonBlock className="w-28 h-7" />
              <SkeletonBlock className="w-full h-3" />
            </div>
          ))}
        </div>
      </SkeletonCard>

      {/* CARD 3: 3-Column Financial Projections */}
      <SkeletonCard>
        <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
          <SkeletonBlock className="w-10 h-10 rounded-xl" />
          <div className="space-y-1.5">
            <SkeletonBlock className="w-56 h-6" />
            <SkeletonBlock className="w-40 h-3.5" />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[1, 2, 3].map((col) => (
            <div key={col} className="p-5 rounded-xl border border-slate-200 space-y-3">
              <SkeletonBlock className="w-32 h-4" />
              <SkeletonBlock className="w-40 h-8" />
              <div className="space-y-2 pt-2">
                <SkeletonBlock className="w-full h-3" />
                <SkeletonBlock className="w-5/6 h-3" />
                <SkeletonBlock className="w-4/6 h-3" />
              </div>
            </div>
          ))}
        </div>
      </SkeletonCard>

      {/* CARD 4: Spatial & Market Demand */}
      <SkeletonCard>
        <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
          <SkeletonBlock className="w-10 h-10 rounded-xl" />
          <div className="space-y-1.5">
            <SkeletonBlock className="w-60 h-6" />
            <SkeletonBlock className="w-44 h-3.5" />
          </div>
        </div>
        <div className="h-64 w-full skeleton-shimmer rounded-xl" />
      </SkeletonCard>
    </div>
  );
}

/**
 * Companion Daily Ledger Skeleton
 * Matches the cashflow cards, bank jar, and milestone roadmap.
 */
export function CompanionLedgerSkeleton() {
  return (
    <div className="flex flex-col gap-6 sm:gap-8 pt-2 animate-fade-in" aria-busy="true" aria-live="polite">
      {/* 3 Cashflow Ledger Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[1, 2, 3].map((card) => (
          <div key={card} className="p-6 bg-white rounded-2xl border border-slate-200 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <SkeletonBlock className="w-24 h-4" />
              <SkeletonBadge className="w-16 h-5" />
            </div>
            <SkeletonBlock className="w-36 h-9" />
            <SkeletonBlock className="w-full h-3" />
          </div>
        ))}
      </div>

      {/* Repayment Health Banner */}
      <div className="p-6 bg-white rounded-2xl border border-slate-200 shadow-sm space-y-3">
        <div className="flex items-center gap-3">
          <SkeletonBlock className="w-8 h-8 rounded-full" />
          <div className="space-y-1">
            <SkeletonBlock className="w-64 h-5" />
            <SkeletonBlock className="w-48 h-3.5" />
          </div>
        </div>
        <SkeletonBlock className="w-full h-3 rounded-full" />
      </div>

      {/* Active Loan & Bank Sakhi Summary */}
      <SkeletonCard>
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div className="space-y-1.5">
            <SkeletonBlock className="w-60 h-6" />
            <SkeletonBlock className="w-40 h-3.5" />
          </div>
          <SkeletonBadge className="w-24 h-6" />
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="p-3 bg-slate-50 rounded-lg space-y-1">
              <SkeletonBlock className="w-20 h-3" />
              <SkeletonBlock className="w-28 h-5" />
            </div>
          ))}
        </div>
      </SkeletonCard>
    </div>
  );
}

/**
 * Banker Dossier Review Skeleton
 */
export function DossierSkeleton() {
  return (
    <div className="space-y-6 animate-fade-in" aria-busy="true" aria-live="polite">
      <SkeletonCard>
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <SkeletonBlock className="w-12 h-12 rounded-xl" />
            <div className="space-y-1.5">
              <SkeletonBlock className="w-48 h-6" />
              <SkeletonBlock className="w-32 h-4" />
            </div>
          </div>
          <SkeletonBadge className="w-28 h-8" />
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="p-3 bg-slate-50 rounded-lg space-y-1">
              <SkeletonBlock className="w-20 h-3" />
              <SkeletonBlock className="w-28 h-5" />
            </div>
          ))}
        </div>
      </SkeletonCard>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <SkeletonCard>
          <SkeletonBlock className="w-44 h-5 mb-2" />
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="p-3 border border-slate-200 rounded-lg flex justify-between items-center">
                <SkeletonBlock className="w-36 h-4" />
                <SkeletonBadge className="w-16 h-5" />
              </div>
            ))}
          </div>
        </SkeletonCard>

        <SkeletonCard>
          <SkeletonBlock className="w-44 h-5 mb-2" />
          <div className="space-y-3">
            <SkeletonBlock className="w-full h-8" />
            <SkeletonBlock className="w-full h-8" />
            <SkeletonBlock className="w-2/3 h-8" />
          </div>
        </SkeletonCard>
      </div>
    </div>
  );
}

/**
 * Page Shell Skeleton for Root Loading Boundaries
 */
export function PageShellSkeleton({ title = "Loading portal..." }) {
  return (
    <div className="min-h-screen bg-[#f8fafc] pt-24 pb-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto flex flex-col gap-6 animate-fade-in">
      {/* Top Banner Skeleton */}
      <div className="w-full bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm flex flex-col gap-4">
        <div className="flex items-center gap-3">
          <SkeletonBlock className="w-12 h-12 rounded-2xl" />
          <div className="space-y-2">
            <SkeletonBlock className="w-56 sm:w-80 h-7" />
            <SkeletonBlock className="w-40 sm:w-64 h-4" />
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
          {[1, 2, 3, 4].map((i) => (
            <SkeletonBlock key={i} className="h-12 rounded-xl" />
          ))}
        </div>
      </div>

      {/* Main Content Skeleton Cards */}
      <SchemeResultsSkeleton />
    </div>
  );
}
