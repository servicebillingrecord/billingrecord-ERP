import React, { useState } from 'react';
import { History, Search, User, Clock, ShieldCheck } from 'lucide-react';
import { ActivityLog } from '../types';

interface ActivityLogViewProps {
  activityLogs: ActivityLog[];
}

export default function ActivityLogView({ activityLogs }: ActivityLogViewProps) {
  const [searchQuery, setSearchQuery] = useState('');

  const filtered = activityLogs.filter(a => {
    const q = searchQuery.toLowerCase().trim();
    const typeStr = (a.entityType || a.module || '').toLowerCase();
    const userStr = (a.performedByName || a.userName || '').toLowerCase();
    return !q || 
      a.action.toLowerCase().includes(q) || 
      typeStr.includes(q) || 
      userStr.includes(q) || 
      a.details.toLowerCase().includes(q);
  });

  return (
    <div className="space-y-6 font-sans">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-[#171717] tracking-tight-display">
            System Audit Trail & Log History
          </h1>
          <p className="text-xs text-[#737373]">
            Comprehensive security log of actions performed across leads, payments, and invoices.
          </p>
        </div>
      </div>

      {/* Search Bar */}
      <div className="bg-white p-3 rounded-xl shadow-border flex items-center gap-2">
        <Search className="w-3.5 h-3.5 text-[#737373]" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search activity logs..."
          className="w-full bg-transparent text-xs font-medium focus:outline-none text-[#171717] placeholder:text-[#737373]"
        />
      </div>

      {/* Log Feed */}
      <div className="bg-white rounded-xl shadow-border divide-y divide-black/8 overflow-hidden text-xs">
        {filtered.map((log, idx) => (
          <div key={`${log.id}_${idx}`} className="p-3.5 hover:bg-[#FAFAFA] transition-colors flex items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded bg-[#FAFAFA] text-[#171717] shadow-border">
                  {log.entityType || log.module || 'System'}
                </span>
                <span className="font-semibold text-[#171717]">
                  {log.action}
                </span>
              </div>
              <p className="text-[#4D4D4D] text-[11px]">
                {log.details}
              </p>
              <div className="text-[10px] text-[#737373] flex items-center gap-1">
                <User className="w-3 h-3 text-[#737373]" /> Executed by <span className="font-semibold text-[#171717]">{log.performedByName || log.userName || 'Admin'}</span>
              </div>
            </div>

            <div className="text-right text-[10px] font-mono text-[#737373] shrink-0">
              {log.timestamp}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
