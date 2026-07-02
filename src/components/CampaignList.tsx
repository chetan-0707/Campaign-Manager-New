import React, { useState } from 'react';
import { Search, ChevronDown, Download, Check, MoreVertical, Play, Pause, Trash2, Copy, BarChart2, Plus, RefreshCw, Layers, Edit2 } from 'lucide-react';
import { Campaign } from '../types';

interface CampaignListProps {
  campaigns: Campaign[];
  onSelectCampaign: (id: string) => void;
  onNewCampaign: () => void;
  onSyncCRM: (id: string) => void;
  onToggleStatus: (id: string) => void;
  onDuplicate: (id: string) => void;
  onDelete: (id: string) => void;
  onEditCampaign: (id: string) => void;
}

export default function CampaignList({
  campaigns,
  onSelectCampaign,
  onNewCampaign,
  onSyncCRM,
  onToggleStatus,
  onDuplicate,
  onDelete,
  onEditCampaign,
}: CampaignListProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Running' | 'Paused'>('All');
  const [channelFilter, setChannelFilter] = useState<'All' | 'LinkedIn' | 'Email'>('All');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);
  const [syncingId, setSyncingId] = useState<string | null>(null);

  // Filters
  const filteredCampaigns = campaigns.filter((c) => {
    const matchesSearch =
      c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.status.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'All' || c.status === statusFilter;
    const matchesChannel =
      channelFilter === 'All' || c.channels.includes(channelFilter as 'LinkedIn' | 'Email');
    return matchesSearch && matchesStatus && matchesChannel;
  });

  const toggleSelectAll = () => {
    if (selectedIds.length === filteredCampaigns.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredCampaigns.map((c) => c.id));
    }
  };

  const toggleSelectOne = (id: string) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter((item) => item !== id));
    } else {
      setSelectedIds([...selectedIds, id]);
    }
  };

  const handleSyncClick = async (id: string) => {
    setSyncingId(id);
    // Simulate beautiful 800ms CRM sync spinner
    await new Promise((resolve) => setTimeout(resolve, 800));
    onSyncCRM(id);
    setSyncingId(null);
  };

  const handleExportCSV = () => {
    if (filteredCampaigns.length === 0) {
      alert("No campaigns found to export.");
      return;
    }

    const headers = [
      "Campaign ID",
      "Campaign Name",
      "Status",
      "Created At",
      "Channels",
      "CRM Status",
      "CRM Last Synced",
      "Invites Sent",
      "Invites Accepted Rate (%)",
      "Replies Received",
      "Reply Rate (%)",
      "Emails Sent",
      "Email Opened Rate (%)",
      "Daily Limit",
      "Sender Names"
    ];

    const escapeCSV = (val: any) => {
      if (val === undefined || val === null) return "";
      let str = String(val);
      str = str.replace(/"/g, '""');
      if (str.includes(",") || str.includes("\n") || str.includes("\r") || str.includes('"')) {
        return `"${str}"`;
      }
      return str;
    };

    const csvRows = [
      headers.join(","),
      ...filteredCampaigns.map((c) => {
        const channelsStr = c.channels.join(" & ");
        const sendersStr = c.senders ? c.senders.map((s) => s.name).join("; ") : "";
        return [
          escapeCSV(c.id),
          escapeCSV(c.name),
          escapeCSV(c.status),
          escapeCSV(c.createdAt),
          escapeCSV(channelsStr),
          escapeCSV(c.crmStatus),
          escapeCSV(c.crmLastSynced || "N/A"),
          escapeCSV(c.invitesSent),
          escapeCSV(c.invitesAcceptedRate),
          escapeCSV(c.repliesReceived),
          escapeCSV(c.replyRate),
          escapeCSV(c.emailSent),
          escapeCSV(c.emailOpenedRate),
          escapeCSV(c.dailyLimit),
          escapeCSV(sendersStr)
        ].join(",");
      })
    ];

    const csvContent = csvRows.join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `campaigns_export_${new Date().toISOString().slice(0, 10)}.csv`);
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Search and Quick Empty State Check */}
      {campaigns.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-white py-16 px-4 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="mb-6 relative flex items-center justify-center">
            {/* Custom SVG Illustration for New Campaign Empty State */}
            <svg width="240" height="180" viewBox="0 0 240 180" fill="none" className="max-w-full">
              <rect x="30" y="40" width="180" height="110" rx="16" fill="#F1F5F9" className="dark:fill-slate-800" />
              <rect x="50" y="60" width="140" height="70" rx="12" fill="#E2E8F0" className="dark:fill-slate-700" />
              {/* Giant Folder */}
              <path d="M70 75H170V120C170 124.418 166.418 128 162 128H78C73.5817 128 70 124.418 70 120V75Z" fill="#93C5FD" className="opacity-80" />
              <path d="M70 85L120 75H170V120H70V85Z" fill="#3B82F6" className="opacity-40" />
              <circle cx="155" cy="115" r="18" fill="#FFFFFF" shadow="lg" className="dark:fill-slate-600" />
              <circle cx="155" cy="115" r="10" stroke="#3B82F6" strokeWidth="2.5" fill="none" />
              <line x1="162" y1="122" x2="172" y2="132" stroke="#3B82F6" strokeWidth="3" strokeLinecap="round" />
            </svg>
            <div className="absolute top-10 right-14 h-4 w-4 rounded-full bg-yellow-400 animate-ping opacity-75" />
            <div className="absolute bottom-12 left-16 h-3 w-3 rounded-full bg-campaign-blue animate-bounce" />
          </div>
          <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">Create your first campaign</h2>
          <p className="mt-2 text-sm text-slate-400 max-w-sm">
            Launch customized multichannel outreaches, map contacts automatically, and analyze performance with live AI analytics.
          </p>
          <button
            onClick={onNewCampaign}
            className="mt-6 flex items-center gap-2 rounded-xl bg-campaign-blue px-6 py-3 font-semibold text-white shadow-md shadow-brand-200 hover:bg-campaign-blue-hover dark:shadow-none transition-all hover:scale-[1.02] active:scale-[0.98]"
          >
            <Plus className="h-5 w-5" />
            New Campaign
          </button>
        </div>
      ) : (
        <>
          {/* Header Row */}
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">All Campaigns List</h1>
              <p className="text-sm font-medium text-slate-400">A quick look at all of your outreach initiatives.</p>
            </div>
            <button
              onClick={onNewCampaign}
              className="flex items-center justify-center gap-2 rounded-xl bg-campaign-blue px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-brand-100 hover:bg-campaign-blue-hover dark:shadow-none transition-all hover:scale-[1.01] active:scale-[0.99]"
            >
              <Plus className="h-4.5 w-4.5" />
              New Campaign
            </button>
          </div>

          {/* Filters and Search Bar */}
          <div className="flex flex-col gap-4 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-3">
              {/* Channel Filter */}
              <div className="relative">
                <select
                  value={channelFilter}
                  onChange={(e) => setChannelFilter(e.target.value as any)}
                  className="appearance-none rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-4 pr-10 text-xs font-semibold text-slate-600 focus:border-campaign-blue focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                >
                  <option value="All">Channel: All</option>
                  <option value="LinkedIn">LinkedIn Only</option>
                  <option value="Email">Email Only</option>
                </select>
                <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              </div>

              {/* Status Filter */}
              <div className="relative">
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as any)}
                  className="appearance-none rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-4 pr-10 text-xs font-semibold text-slate-600 focus:border-campaign-blue focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                >
                  <option value="All">Status: All</option>
                  <option value="Running">Running</option>
                  <option value="Paused">Paused</option>
                </select>
                <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              </div>

              {/* Clear All Filters Button */}
              {(channelFilter !== 'All' || statusFilter !== 'All') && (
                <button
                  onClick={() => {
                    setChannelFilter('All');
                    setStatusFilter('All');
                  }}
                  className="text-xs font-bold text-slate-500 hover:text-campaign-blue transition-colors bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700"
                >
                  Clear All
                </button>
              )}
            </div>

            {/* Right Search Input and Export button */}
            <div className="flex items-center gap-3 w-full sm:w-auto">
              <div className="relative w-full sm:w-64">
                <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search by name or status..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-10 text-xs font-medium text-slate-700 placeholder-slate-400 focus:border-campaign-blue focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:placeholder-slate-500"
                />
                {searchTerm && (
                  <button
                    onClick={() => setSearchTerm('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-0.5 text-slate-400 hover:bg-slate-200 hover:text-slate-600 dark:hover:bg-slate-700 dark:hover:text-slate-200 transition-colors"
                    title="Clear search"
                  >
                    <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                )}
              </div>

              <button
                className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 transition-colors shrink-0"
                title="Export list data"
                onClick={handleExportCSV}
              >
                <Download className="h-4 w-4" />
                <span className="hidden md:inline">Export List</span>
              </button>
            </div>
          </div>

          {/* Active Filter Summary Feedback Row */}
          {(searchTerm || statusFilter !== 'All' || channelFilter !== 'All') && (
            <div className="flex items-center justify-between text-xs font-semibold text-slate-400 bg-white dark:bg-slate-900 rounded-2xl px-5 py-3 border border-slate-100 dark:border-slate-800 shadow-sm animate-in fade-in duration-200">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-campaign-blue animate-pulse" />
                <span>
                  Found <strong className="text-slate-700 dark:text-slate-200">{filteredCampaigns.length}</strong> matching campaigns
                  {searchTerm && (
                    <> for search: "<strong className="text-slate-700 dark:text-slate-200">{searchTerm}</strong>"</>
                  )}
                  {statusFilter !== 'All' && (
                    <> • status: <strong className="text-slate-700 dark:text-slate-200">{statusFilter}</strong></>
                  )}
                  {channelFilter !== 'All' && (
                    <> • channel: <strong className="text-slate-700 dark:text-slate-200">{channelFilter}</strong></>
                  )}
                </span>
              </div>
              <button
                onClick={() => {
                  setSearchTerm('');
                  setStatusFilter('All');
                  setChannelFilter('All');
                }}
                className="text-xs font-bold text-campaign-blue hover:underline"
              >
                Reset filters
              </button>
            </div>
          )}

          {/* Listing Table Section */}
          <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm text-slate-500 dark:text-slate-400">
                <thead className="bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:bg-slate-800/60 dark:text-slate-400 border-b border-slate-100 dark:border-slate-800">
                  <tr>
                    <th scope="col" className="p-4 w-12 text-center">
                      <div className="flex items-center justify-center">
                        <input
                          type="checkbox"
                          checked={
                            filteredCampaigns.length > 0 &&
                            selectedIds.length === filteredCampaigns.length
                          }
                          onChange={toggleSelectAll}
                          className="h-4 w-4 rounded border-slate-300 text-campaign-blue focus:ring-campaign-blue"
                        />
                      </div>
                    </th>
                    <th scope="col" className="px-6 py-4.5 font-bold">
                      All Campaigns
                    </th>
                    <th scope="col" className="px-6 py-4.5 font-bold">
                      CRM
                    </th>
                    <th scope="col" className="px-6 py-4.5 font-bold text-center">
                      Invites Sent
                    </th>
                    <th scope="col" className="px-6 py-4.5 font-bold text-center">
                      Reply Rate
                    </th>
                    <th scope="col" className="px-6 py-4.5 font-bold text-center">
                      Email Sent
                    </th>
                    <th scope="col" className="px-6 py-4.5 font-bold">
                      Sender
                    </th>
                    <th scope="col" className="px-6 py-4.5 font-bold">
                      Status
                    </th>
                    <th scope="col" className="px-6 py-4.5 font-bold">
                      Daily Limit
                    </th>
                    <th scope="col" className="px-4 py-4.5 text-center"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50 dark:divide-slate-800">
                  {filteredCampaigns.length === 0 ? (
                    <tr>
                      <td colSpan={10} className="py-12 text-center text-sm font-semibold text-slate-400">
                        No campaigns matches your current search or filters.
                      </td>
                    </tr>
                  ) : (
                    filteredCampaigns.map((c) => {
                      const isSelected = selectedIds.includes(c.id);
                      return (
                        <tr
                          key={c.id}
                          className={`group hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors ${
                            isSelected ? 'bg-brand-50/20 dark:bg-slate-800/20' : ''
                          }`}
                        >
                          {/* Checkbox */}
                          <td className="p-4 text-center">
                            <div className="flex items-center justify-center">
                              <input
                                type="checkbox"
                                checked={isSelected}
                                onChange={() => toggleSelectOne(c.id)}
                                className="h-4 w-4 rounded border-slate-300 text-campaign-blue focus:ring-campaign-blue"
                              />
                            </div>
                          </td>

                          {/* Campaign Info */}
                          <td className="px-6 py-4.5">
                            <div className="flex flex-col gap-1.5">
                              <button
                                onClick={() => onSelectCampaign(c.id)}
                                className="text-left font-bold text-slate-800 dark:text-slate-100 hover:text-campaign-blue hover:underline transition-colors focus:outline-none"
                              >
                                {c.name}
                              </button>
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-mono text-[10px] font-semibold text-slate-400">
                                  Created On: {c.createdAt}
                                </span>
                                <div className="flex gap-1">
                                  {c.channels.map((chan) => (
                                    <span
                                      key={chan}
                                      className={`rounded px-1.5 py-0.5 text-[9px] font-bold tracking-tight ${
                                        chan === 'LinkedIn'
                                          ? 'bg-blue-50 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400'
                                          : 'bg-indigo-50 text-indigo-600 dark:bg-indigo-900/30 dark:text-indigo-400'
                                      }`}
                                    >
                                      {chan}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            </div>
                          </td>

                          {/* CRM sync status */}
                          <td className="px-6 py-4.5">
                            {c.crmStatus === 'Synced' ? (
                              <div className="flex flex-col gap-0.5">
                                <div className="flex items-center gap-1.5 text-amber-600 dark:text-amber-400">
                                  <svg className="h-4 w-4 fill-current shrink-0" viewBox="0 0 24 24">
                                    <path d="M12 7c-2.76 0-5 2.24-5 5s2.24 5 5 5 5-2.24 5-5-2.24-5-5-5zm0-5C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z" />
                                  </svg>
                                  <span className="text-xs font-bold">Synced</span>
                                </div>
                                <span className="text-[10px] font-semibold text-slate-400">
                                  {c.crmLastSynced}
                                </span>
                              </div>
                            ) : (
                              <button
                                onClick={() => handleSyncClick(c.id)}
                                disabled={syncingId === c.id}
                                className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-500 hover:bg-slate-50 hover:text-slate-800 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400 dark:hover:bg-slate-700 dark:hover:text-slate-200 transition-colors"
                              >
                                {syncingId === c.id ? (
                                  <RefreshCw className="h-3 w-3 animate-spin text-campaign-blue" />
                                ) : (
                                  <Layers className="h-3 w-3" />
                                )}
                                Sync to CRM
                              </button>
                            )}
                          </td>

                          {/* Invites Sent */}
                          <td className="px-6 py-4.5 text-center">
                            <div className="flex flex-col">
                              <span className="text-xs font-extrabold text-slate-700 dark:text-slate-200">
                                {c.invitesSent}
                              </span>
                              <span className="text-[10px] font-semibold text-slate-400">
                                {c.invitesAcceptedRate}% Accepted
                              </span>
                            </div>
                          </td>

                          {/* Reply Rate */}
                          <td className="px-6 py-4.5 text-center">
                            <div className="flex flex-col">
                              <span className="text-xs font-extrabold text-slate-700 dark:text-slate-200">
                                {c.repliesReceived}
                              </span>
                              <span className="text-[10px] font-semibold text-slate-400">
                                {c.replyRate}% Received
                              </span>
                            </div>
                          </td>

                          {/* Email Sent */}
                          <td className="px-6 py-4.5 text-center">
                            <div className="flex flex-col">
                              <span className="text-xs font-extrabold text-slate-700 dark:text-slate-200">
                                {c.emailSent}
                              </span>
                              <span className="text-[10px] font-semibold text-slate-400">
                                {c.emailOpenedRate}% Mail Opened
                              </span>
                            </div>
                          </td>

                          {/* Sender User Avatars */}
                          <td className="px-6 py-4.5">
                            <div className="flex -space-x-2">
                              {c.senders.map((send, sIdx) => (
                                <img
                                  key={sIdx}
                                  src={send.avatar}
                                  alt={send.name}
                                  title={send.name}
                                  className="h-7 w-7 rounded-full border-2 border-white object-cover ring-1 ring-slate-100 dark:border-slate-900 dark:ring-slate-800"
                                  referrerPolicy="no-referrer"
                                />
                              ))}
                            </div>
                          </td>

                          {/* Status badge toggler */}
                          <td className="px-6 py-4.5">
                            <button
                              onClick={() => onToggleStatus(c.id)}
                              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold transition-all hover:scale-105 cursor-pointer ${
                                c.status === 'Running'
                                  ? 'bg-green-50 text-green-600 dark:bg-green-950/30 dark:text-green-400'
                                  : 'bg-amber-50 text-amber-600 dark:bg-amber-950/30 dark:text-amber-400'
                              }`}
                              title={`Click to ${c.status === 'Running' ? 'Pause' : 'Start'} campaign`}
                            >
                              <span
                                className={`h-1.5 w-1.5 rounded-full ${
                                  c.status === 'Running' ? 'bg-green-500' : 'bg-amber-500'
                                }`}
                              />
                              00 {c.status}
                            </button>
                          </td>

                          {/* Daily Limit */}
                          <td className="px-6 py-4.5">
                            <span className="rounded-full bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 px-3 py-1 text-[11px] font-bold text-slate-500 dark:text-slate-400 whitespace-nowrap">
                              {c.dailyLimit}
                            </span>
                          </td>

                          {/* Actions Dot Menu */}
                          <td className="px-4 py-4.5 text-center relative">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setActiveMenuId(activeMenuId === c.id ? null : c.id);
                              }}
                              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-300"
                            >
                              <MoreVertical className="h-4 w-4" />
                            </button>

                            {/* Popup actions menu */}
                            {activeMenuId === c.id && (
                              <>
                                <div
                                  className="fixed inset-0 z-10"
                                  onClick={() => setActiveMenuId(null)}
                                />
                                <div className="absolute right-4 mt-1 w-44 rounded-xl border border-slate-100 bg-white p-1.5 shadow-xl dark:border-slate-800 dark:bg-slate-950 z-20 text-left">
                                  <button
                                    onClick={() => {
                                      onSelectCampaign(c.id);
                                      setActiveMenuId(null);
                                    }}
                                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800/60"
                                  >
                                    <BarChart2 className="h-4 w-4 text-slate-400" />
                                    View Analytics
                                  </button>
                                  <button
                                    onClick={() => {
                                      onEditCampaign(c.id);
                                      setActiveMenuId(null);
                                    }}
                                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800/60"
                                  >
                                    <Edit2 className="h-4 w-4 text-slate-400" />
                                    Edit Campaign
                                  </button>
                                  <button
                                    onClick={() => {
                                      onDuplicate(c.id);
                                      setActiveMenuId(null);
                                    }}
                                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800/60"
                                  >
                                    <Copy className="h-4 w-4 text-slate-400" />
                                    Duplicate
                                  </button>
                                  <div className="my-1 border-t border-slate-50 dark:border-slate-800" />
                                  <button
                                    onClick={() => {
                                      onDelete(c.id);
                                      setActiveMenuId(null);
                                    }}
                                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-bold text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/20"
                                  >
                                    <Trash2 className="h-4 w-4" />
                                    Delete
                                  </button>
                                </div>
                              </>
                            )}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
