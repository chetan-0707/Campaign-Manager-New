import React, { useState } from 'react';
import {
  Users,
  Link,
  Settings,
  CheckSquare,
  Play,
  Pause,
  Edit2,
  Calendar,
  Layers,
  ChevronRight,
  Sparkles,
  ArrowLeft,
  ArrowUpRight,
  TrendingUp,
  TrendingDown,
  Trash2
} from 'lucide-react';
import { Campaign, ActivityLog } from '../types';
import { MOCK_ACTIVITY_LOGS } from '../mockData';

interface CampaignStatsProps {
  campaign: Campaign;
  onBack: () => void;
  onToggleStatus: (id: string) => void;
  onEditCampaignSettings?: () => void;
  onDeleteCampaign?: (id: string) => void;
}

export default function CampaignStats({
  campaign,
  onBack,
  onToggleStatus,
  onEditCampaignSettings,
  onDeleteCampaign
}: CampaignStatsProps) {
  const [activeChannelTab, setActiveChannelTab] = useState<'all' | 'linkedin' | 'email'>('all');
  const [timelineLogs, setTimelineLogs] = useState<ActivityLog[]>(MOCK_ACTIVITY_LOGS);
  
  const totalProspects = campaign.invitesSent > 0 ? campaign.invitesSent : 200;
  const [prospectsCount, setProspectsCount] = useState(
    campaign.invitesSent > 0 ? Math.floor(campaign.invitesSent * 0.37) : 74
  );

  // Toggle status inside analytics dynamically
  const isRunning = campaign.status === 'Running';
  const [isLaunched, setIsLaunched] = useState(
    () => campaign.status === 'Running' && campaign.invitesSent > 100
  );

  // Wizard steps definitions
  const stepsDef = [
    { num: 0, label: 'Define Target Audience', icon: Users, done: true },
    { num: 1, label: 'Sender Profiles', icon: Link, done: true },
    { num: 2, label: 'Settings', icon: Settings, done: true },
    { num: 3, label: 'Stats', icon: CheckSquare, active: true },
  ];

  return (
    <div className="space-y-6">
      {/* Header Wizard Breadcrumbs Navigation bar */}
      <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <button
              onClick={onBack}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-500 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400"
              title="Go back to list"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <span className="text-xs font-bold text-slate-400">Campaign Analytics</span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            {stepsDef.map((s, idx) => {
              const Icon = s.icon;
              return (
                <React.Fragment key={idx}>
                  {idx > 0 && <ChevronRight className="h-3 w-3 text-slate-300" />}
                  <div
                    className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 font-bold ${
                      s.active
                        ? 'bg-campaign-blue text-white shadow-sm'
                        : 'bg-green-50 text-green-600 dark:bg-green-950/20 dark:text-green-400'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">{s.label}</span>
                  </div>
                </React.Fragment>
              );
            })}
          </div>
        </div>
      </div>

      {!isLaunched ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-100 bg-white py-20 px-6 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-6 relative flex items-center justify-center">
            {/* Elegant gray file/chart illustration with sparkles */}
            <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-slate-50 text-slate-400 dark:bg-slate-800/80 dark:text-slate-500 border border-slate-100 dark:border-slate-800">
              <svg className="h-10 w-10 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
              </svg>
            </div>
            <span className="absolute -top-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-yellow-400 text-[10px] text-white animate-bounce">✨</span>
          </div>
          <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100">No Stats Yet</h3>
          <p className="mt-2 text-xs font-semibold text-slate-400 max-w-sm">
            Once Campaign is launched, Statistics will be shown here.
          </p>
          <button
            onClick={() => {
              setIsLaunched(true);
              if (campaign.status !== 'Running') {
                onToggleStatus(campaign.id);
              }
            }}
            className="mt-6 flex items-center gap-2 rounded-xl bg-campaign-blue px-6 py-3 text-xs font-bold text-white shadow-md shadow-brand-100 hover:bg-campaign-blue-hover transition-all hover:scale-[1.01] active:scale-[0.99] cursor-pointer"
          >
            <Sparkles className="h-4 w-4 text-yellow-300" />
            Launch Campaign
          </button>
        </div>
      ) : (
        <>
          {/* Main Campaign Running State Controller Header Card */}
          <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
              
              {/* Campaign details left */}
              <div className="space-y-4 flex-1">
                <div className="flex flex-wrap items-center gap-3">
                  <h2 className="text-xl font-extrabold text-slate-800 dark:text-slate-100">{campaign.name}</h2>
                  <div className="flex gap-1">
                    {campaign.channels.map((ch) => (
                      <span
                        key={ch}
                        className={`rounded px-2 py-0.5 text-[9px] font-extrabold tracking-wide uppercase ${
                          ch === 'LinkedIn'
                            ? 'bg-blue-50 text-blue-600 dark:bg-blue-950/20 dark:text-blue-400'
                            : 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/20 dark:text-indigo-400'
                        }`}
                      >
                        {ch}
                      </span>
                    ))}
                  </div>

                  {/* Running Status Pill badge */}
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10px] font-extrabold tracking-wide uppercase ${
                      isRunning
                        ? 'bg-green-50 text-green-600 dark:bg-green-950/30 dark:text-green-400'
                        : 'bg-amber-50 text-amber-600 dark:bg-amber-950/30 dark:text-amber-400'
                    }`}
                  >
                    <span className={`h-1.5 w-1.5 rounded-full ${isRunning ? 'bg-green-500 animate-ping' : 'bg-amber-500'}`} />
                    {campaign.status}
                  </span>
                </div>

                {/* Subtitles: Created Date & CRM connected */}
                <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-slate-400">
                  <div className="flex items-center gap-1.5">
                    <Calendar className="h-4 w-4 text-slate-300" />
                    <span>Created On: 8 Jan, 2026</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-amber-600 dark:text-amber-400">
                    <svg className="h-4 w-4 fill-current shrink-0" viewBox="0 0 24 24">
                      <path d="M12 7c-2.76 0-5 2.24-5 5s2.24 5 5 5 5-2.24 5-5-2.24-5-5-5zm0-5C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z" />
                    </svg>
                    <span>CRM Connected</span>
                  </div>
                </div>

                {/* Processed prospects progress bar */}
                <div className="max-w-md space-y-1.5">
                  <div className="flex justify-between text-[11px] font-bold text-slate-500">
                    <span>Prospects processed</span>
                    <span className="text-slate-800 dark:text-slate-200">{prospectsCount} / {totalProspects} processed</span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-campaign-blue transition-all duration-1000"
                      style={{ width: `${(prospectsCount / totalProspects) * 100}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Action buttons right */}
              <div className="flex items-center gap-2.5">
                <button
                  onClick={() => onToggleStatus(campaign.id)}
                  className={`flex h-10 w-10 items-center justify-center rounded-xl border text-slate-500 transition-all hover:scale-105 active:scale-95 ${
                    isRunning
                      ? 'border-amber-200 bg-amber-50 text-amber-600 hover:bg-amber-100'
                      : 'border-green-200 bg-green-50 text-green-600 hover:bg-green-100'
                  }`}
                  title={isRunning ? 'Pause Campaign' : 'Start Campaign'}
                >
                  {isRunning ? <Pause className="h-4.5 w-4.5" /> : <Play className="h-4.5 w-4.5" />}
                </button>
                <button
                  onClick={() => {
                    if (onEditCampaignSettings) {
                      onEditCampaignSettings();
                    } else {
                      alert('Configure settings wizard triggers.');
                    }
                  }}
                  className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                  title="Edit Campaign Settings"
                >
                  <Edit2 className="h-4 w-4" />
                </button>
                <button
                  onClick={() => {
                    if (onDeleteCampaign) {
                      onDeleteCampaign(campaign.id);
                    }
                  }}
                  className="flex h-10 w-10 items-center justify-center rounded-xl border border-red-200 bg-red-50 text-red-600 hover:bg-red-100 dark:border-red-950/40 dark:bg-red-950/10 dark:text-red-400"
                  title="Delete Campaign"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

      {/* Campaign Overview Metrics Grid Section */}
      <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b pb-4 dark:border-slate-800">
          <div>
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">Campaign Overview</h3>
            <p className="text-xs text-slate-400">Total outreach engagement statistics</p>
          </div>

          {/* Channel selector buttons */}
          <div className="flex gap-1.5 rounded-xl bg-slate-50 p-1 dark:bg-slate-800">
            <button
              onClick={() => setActiveChannelTab('all')}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-all ${
                activeChannelTab === 'all'
                  ? 'bg-white text-slate-800 shadow-sm dark:bg-slate-700 dark:text-slate-100'
                  : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'
              }`}
            >
              All Channels
            </button>
            <button
              onClick={() => setActiveChannelTab('linkedin')}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-all ${
                activeChannelTab === 'linkedin'
                  ? 'bg-white text-slate-800 shadow-sm dark:bg-slate-700 dark:text-slate-100'
                  : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'
              }`}
            >
              LinkedIn
            </button>
            <button
              onClick={() => setActiveChannelTab('email')}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-all ${
                activeChannelTab === 'email'
                  ? 'bg-white text-slate-800 shadow-sm dark:bg-slate-700 dark:text-slate-100'
                  : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'
              }`}
            >
              Email
            </button>
          </div>
        </div>

        {/* 5-Column Metrics Graph Grid */}
        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          
          {/* Column 1: New Leads */}
          <div className="flex flex-col justify-between rounded-2xl bg-slate-50/50 p-4 border border-slate-50 dark:bg-slate-800/10 dark:border-slate-800">
            <div>
              <p className="text-[11px] font-bold text-slate-400">New Leads</p>
              <h4 className="mt-1.5 text-xl font-extrabold text-slate-800 dark:text-slate-100">1,628</h4>
            </div>
            {/* Styled Solid Purple Bar */}
            <div className="mt-4 h-2 w-full rounded bg-indigo-500" />
          </div>

          {/* Column 2: Invites Sent */}
          <div className="flex flex-col justify-between rounded-2xl bg-slate-50/50 p-4 border border-slate-50 dark:bg-slate-800/10 dark:border-slate-800">
            <div>
              <p className="text-[11px] font-bold text-slate-400 flex items-center justify-between">
                Invites Sent
                <span className="flex items-center gap-0.5 text-[9px] font-extrabold text-green-500">
                  <TrendingUp className="h-3 w-3" />
                  61%
                </span>
              </p>
              <h4 className="mt-1.5 text-xl font-extrabold text-slate-800 dark:text-slate-100">988</h4>
            </div>
            {/* Styled Slate Blue Bar */}
            <div className="mt-4 h-2 w-full rounded bg-slate-400 dark:bg-slate-600" />
          </div>

          {/* Column 3: Invites Accepted */}
          <div className="flex flex-col justify-between rounded-2xl bg-slate-50/50 p-4 border border-slate-50 dark:bg-slate-800/10 dark:border-slate-800">
            <div>
              <p className="text-[11px] font-bold text-slate-400 flex items-center justify-between">
                Invites Accepted
                <span className="text-[9px] font-extrabold text-slate-500">49%</span>
              </p>
              <h4 className="mt-1.5 text-xl font-extrabold text-slate-800 dark:text-slate-100">507</h4>
            </div>
            {/* Styled Teal Bar */}
            <div className="mt-4 h-2 w-full rounded bg-teal-400" />
          </div>

          {/* Column 4: Messages Sent */}
          <div className="flex flex-col justify-between rounded-2xl bg-slate-50/50 p-4 border border-slate-50 dark:bg-slate-800/10 dark:border-slate-800">
            <div>
              <p className="text-[11px] font-bold text-slate-400 flex items-center justify-between">
                Messages Sent
                <span className="text-[9px] font-extrabold text-slate-500">91%</span>
              </p>
              <h4 className="mt-1.5 text-xl font-extrabold text-slate-800 dark:text-slate-100">460</h4>
            </div>
            {/* Styled Light Green Bar */}
            <div className="mt-4 h-2 w-full rounded bg-green-300 dark:bg-green-600" />
          </div>

          {/* Column 5: Replies */}
          <div className="flex flex-col justify-between rounded-2xl bg-slate-50/50 p-4 border border-slate-50 dark:bg-slate-800/10 dark:border-slate-800">
            <div>
              <p className="text-[11px] font-bold text-slate-400 flex items-center justify-between">
                Replies
                <span className="text-[9px] font-extrabold text-slate-500">44%</span>
              </p>
              <h4 className="mt-1.5 text-xl font-extrabold text-slate-800 dark:text-slate-100">202</h4>
            </div>
            {/* Styled Light Yellow Bar */}
            <div className="mt-4 h-2 w-full rounded bg-lime-200 dark:bg-lime-600" />
          </div>

        </div>
      </div>

      {/* Grid containing bottom actions & visual analytics cards */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        
        {/* Left Column: Campaign Actions Stats + Team */}
        <div className="lg:col-span-2 space-y-6">
          <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between border-b pb-4 dark:border-slate-800">
              <div>
                <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">Campaign Actions</h3>
                <p className="text-xs text-slate-400">Execution stats & engagement signals</p>
              </div>

              <div className="flex gap-1">
                <span className="rounded bg-blue-50 px-2 py-0.5 text-[9px] font-extrabold text-blue-600 uppercase">LinkedIn</span>
                <span className="rounded bg-indigo-50 px-2 py-0.5 text-[9px] font-extrabold text-indigo-600 uppercase">Email</span>
              </div>
            </div>

            {/* Custom 2-Column Actions Stats list */}
            <div className="mt-6 grid grid-cols-2 gap-x-8 gap-y-4 text-xs">
              <div className="flex justify-between items-center py-2 border-b dark:border-slate-800">
                <span className="font-semibold text-slate-400">Remaining Leads:</span>
                <span className="font-bold text-slate-800 dark:text-slate-200">110</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b dark:border-slate-800">
                <span className="font-semibold text-slate-400">Profile Viewed:</span>
                <span className="font-bold text-slate-800 dark:text-slate-200">45</span>
              </div>

              <div className="flex justify-between items-center py-2 border-b dark:border-slate-800">
                <span className="font-semibold text-slate-400">Follow-up message:</span>
                <span className="font-bold text-slate-800 dark:text-slate-200">10</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b dark:border-slate-800">
                <span className="font-semibold text-slate-400">Profile Followed:</span>
                <span className="font-bold text-slate-800 dark:text-slate-200">140</span>
              </div>

              <div className="flex justify-between items-center py-2 border-b dark:border-slate-800">
                <span className="font-semibold text-slate-400">InMails Sent:</span>
                <span className="font-bold text-slate-800 dark:text-slate-200">20</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b dark:border-slate-800">
                <span className="font-semibold text-slate-400">Skills Endorsed:</span>
                <span className="font-bold text-slate-800 dark:text-slate-200">50</span>
              </div>

              <div className="flex justify-between items-center py-2 border-b dark:border-slate-800">
                <span className="font-semibold text-slate-400">Emails:</span>
                <span className="font-bold text-slate-800 dark:text-slate-200">89</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b dark:border-slate-800">
                <span className="font-semibold text-slate-400">Comments Added:</span>
                <span className="font-bold text-slate-800 dark:text-slate-200">54</span>
              </div>
            </div>

            {/* Team Members List at bottom */}
            <div className="mt-8 border-t pt-5 dark:border-slate-800 flex items-center justify-between">
              <span className="text-xs font-bold text-slate-800 dark:text-slate-200">Active Team:</span>
              <div className="flex -space-x-2">
                <img
                  src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=80&h=80&fit=crop&crop=faces"
                  alt="Aman"
                  className="h-8 w-8 rounded-full border-2 border-white object-cover ring-1 ring-slate-100"
                  referrerPolicy="no-referrer"
                />
                <img
                  src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=80&h=80&fit=crop&crop=faces"
                  alt="John"
                  className="h-8 w-8 rounded-full border-2 border-white object-cover ring-1 ring-slate-100"
                  referrerPolicy="no-referrer"
                />
                <img
                  src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=80&h=80&fit=crop&crop=faces"
                  alt="Suresh"
                  className="h-8 w-8 rounded-full border-2 border-white object-cover ring-1 ring-slate-100"
                  referrerPolicy="no-referrer"
                />
              </div>
            </div>
          </div>

          {/* Reply Channel Performance card */}
          <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div>
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">Reply Performance</h3>
              <p className="text-xs text-slate-400">Top reply channel analytics</p>
            </div>

            <div className="mt-6 space-y-4">
              {/* Performance Item 1: Follow-up */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-semibold text-slate-500">
                  <span className="text-slate-700 dark:text-slate-300">Follow-up</span>
                  <span className="font-extrabold text-slate-800 dark:text-slate-100">80%</span>
                </div>
                <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div className="h-full bg-blue-500 rounded-full" style={{ width: '80%' }} />
                </div>
              </div>

              {/* Performance Item 2: InMail */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-semibold text-slate-500">
                  <span className="text-slate-700 dark:text-slate-300">InMail</span>
                  <span className="font-extrabold text-slate-800 dark:text-slate-100">32%</span>
                </div>
                <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div className="h-full bg-emerald-500 rounded-full" style={{ width: '32%' }} />
                </div>
              </div>

              {/* Performance Item 3: Email */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-semibold text-slate-500">
                  <span className="text-slate-700 dark:text-slate-300">Email</span>
                  <span className="font-extrabold text-slate-800 dark:text-slate-100">11%</span>
                </div>
                <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div className="h-full bg-rose-500 rounded-full" style={{ width: '11%' }} />
                </div>
              </div>

              {/* Performance Item 4: Connection Message */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-semibold text-slate-500">
                  <span className="text-slate-700 dark:text-slate-300">Connection Message</span>
                  <span className="font-extrabold text-slate-800 dark:text-slate-100">79%</span>
                </div>
                <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div className="h-full bg-blue-400 rounded-full" style={{ width: '79%' }} />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Reply Analysis Circular gauge + Activity timeline */}
        <div className="space-y-6">
          
          {/* 1. Reply Analysis Card */}
          <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 flex flex-col justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">Reply Analysis</h3>
              <p className="text-xs text-slate-400">Discussions rate summary</p>
            </div>

            {/* Circular Gauge Chart SVG (Image 3 right) */}
            <div className="my-6 relative flex flex-col items-center justify-center">
              <svg width="200" height="110" className="overflow-visible">
                {/* Background gauge curve */}
                <path
                  d="M 20 100 A 80 80 0 0 1 180 100"
                  fill="none"
                  stroke="#E2E8F0"
                  strokeWidth="16"
                  strokeLinecap="round"
                  className="dark:stroke-slate-800"
                />
                {/* Active gauge curve - 80% arc Discussions */}
                <path
                  d="M 20 100 A 80 80 0 0 1 148 36"
                  fill="none"
                  stroke="#4f6ef7"
                  strokeWidth="16.5"
                  strokeLinecap="round"
                  strokeDasharray="251"
                  strokeDashoffset="0"
                />
              </svg>
              
              {/* Internal percentage text */}
              <div className="absolute top-[50px] text-center">
                <span className="text-2xl font-extrabold text-slate-800 dark:text-slate-100">80%</span>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Discussions</p>
              </div>
            </div>

            {/* Custom Legend layout list */}
            <div className="space-y-2 border-t pt-4 dark:border-slate-800">
              <div className="flex items-center justify-between text-xs font-semibold">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-indigo-500 shrink-0" />
                  <span className="text-slate-600 dark:text-slate-400">Positive</span>
                </div>
                <span className="font-extrabold text-slate-800 dark:text-slate-100">12%</span>
              </div>
              <div className="flex items-center justify-between text-xs font-semibold">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-400 shrink-0" />
                  <span className="text-slate-600 dark:text-slate-400">Neutral</span>
                </div>
                <span className="font-extrabold text-slate-800 dark:text-slate-100">14%</span>
              </div>
              <div className="flex items-center justify-between text-xs font-semibold">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-rose-500 shrink-0" />
                  <span className="text-slate-600 dark:text-slate-400">Negative</span>
                </div>
                <span className="font-extrabold text-slate-800 dark:text-slate-100 font-mono">8%</span>
              </div>
            </div>
          </div>

          {/* 2. Recent Campaign Activity Card */}
          <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div>
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">Recent Campaign Activity</h3>
              <p className="text-xs text-slate-400">Recent event stream log</p>
            </div>

            {/* Activity Stream timeline */}
            <div className="mt-6 pl-2 space-y-5 border-l-2 border-slate-100 dark:border-slate-800 relative">
              {timelineLogs.map((log) => (
                <div key={log.id} className="relative pl-6">
                  {/* Timeline indicator circle bullet with custom colors based on activity type */}
                  <span
                    className={`absolute -left-[27px] top-0.5 h-3 w-3 rounded-full border-2 border-white dark:border-slate-900 ${
                      log.type === 'start'
                        ? 'bg-blue-500'
                        : log.type === 'reply'
                        ? 'bg-indigo-500'
                        : log.type === 'message'
                        ? 'bg-rose-400'
                        : log.type === 'accepted'
                        ? 'bg-emerald-400'
                        : 'bg-amber-400'
                    }`}
                  />
                  
                  {/* Time subtitle */}
                  <span className="block font-mono text-[10px] font-bold text-slate-400">
                    {log.time}
                  </span>

                  {/* Activity descriptions */}
                  <p className="text-xs font-bold text-slate-700 dark:text-slate-300">
                    {log.event}{' '}
                    {log.user && (
                      <span className="font-semibold text-slate-400 text-[11px]">
                        by {log.user}
                      </span>
                    )}
                  </p>
                </div>
              ))}
            </div>

            {/* Bottom active activity link */}
            <button
              onClick={() => {
                // Demonstrate interactive log appender
                const timeStr = new Date().toLocaleTimeString('en-US', {
                  hour: '2-digit',
                  minute: '2-digit',
                  hour12: true
                });
                const newLog: ActivityLog = {
                  id: Math.random().toString(),
                  time: timeStr,
                  event: 'Metrics synced dynamically',
                  user: 'System',
                  type: 'accepted'
                };
                setTimelineLogs([newLog, ...timelineLogs]);
                setProspectsCount(Math.min(200, prospectsCount + 3));
              }}
              className="mt-6 flex items-center gap-1 text-xs font-bold text-campaign-blue hover:underline cursor-pointer"
            >
              Simulate Active Event Update ⚡
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>

        </div>
      </div>
    </>
  )}
</div>
  );
}
