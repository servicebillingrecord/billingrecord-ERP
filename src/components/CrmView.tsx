import React, { useState } from 'react';
import { Plus, Search, Phone, Mail, User, Building, ArrowRight, CheckCircle2, XCircle, Calendar, Sparkles } from 'lucide-react';
import { Lead, Employee, LeadStatus } from '../types';

interface CrmViewProps {
  leads: Lead[];
  employees: Employee[];
  onAddLead: (lead: Omit<Lead, 'id' | 'createdAt' | 'updatedAt'>) => void;
  onUpdateLeadStatus: (id: string, status: LeadStatus) => void;
  onConvertLeadToCustomer: (lead: Lead) => void;
  currencySymbol: string;
}

export default function CrmView({
  leads,
  employees,
  onAddLead,
  onUpdateLeadStatus,
  onConvertLeadToCustomer,
  currencySymbol
}: CrmViewProps) {
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // Form State for new lead
  const [name, setName] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [source, setSource] = useState('Website');
  const [assignedEmployeeId, setAssignedEmployeeId] = useState(employees[0]?.id || '');
  const [estimatedValue, setEstimatedValue] = useState<number>(12000);
  const [notes, setNotes] = useState('');

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !businessName || !phone) {
      alert('Please fill in Lead Name, Business Name, and Phone.');
      return;
    }
    const emp = employees.find(e => e.id === assignedEmployeeId);
    onAddLead({
      name,
      businessName,
      phone,
      email,
      source,
      status: 'new',
      assignedEmployeeId,
      assignedEmployeeName: emp?.name || 'Unassigned',
      estimatedValue,
      notes
    });
    setIsAddModalOpen(false);
    // Reset
    setName('');
    setBusinessName('');
    setPhone('');
    setEmail('');
    setNotes('');
  };

  const filteredLeads = leads.filter(l => {
    const matchesStatus = filterStatus === 'all' || l.status === filterStatus;
    const q = searchQuery.toLowerCase().trim();
    const matchesQuery = !q || 
      l.name.toLowerCase().includes(q) || 
      l.businessName.toLowerCase().includes(q) || 
      l.phone.includes(q);
    return matchesStatus && matchesQuery;
  });

  const getStatusBadge = (status: LeadStatus) => {
    switch (status) {
      case 'new': return 'bg-blue-50 text-blue-700 shadow-border';
      case 'contacted': return 'bg-purple-50 text-purple-700 shadow-border';
      case 'demo_scheduled': return 'bg-amber-50 text-amber-800 shadow-border';
      case 'proposal_sent': return 'bg-indigo-50 text-indigo-700 shadow-border';
      case 'trial': return 'bg-cyan-50 text-cyan-800 shadow-border';
      case 'won': return 'bg-emerald-50 text-emerald-800 shadow-border';
      case 'lost': return 'bg-red-50 text-red-700 shadow-border';
      default: return 'bg-[#FAFAFA] text-[#171717] shadow-border';
    }
  };

  return (
    <div className="space-y-6 font-sans">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-[#171717] tracking-tight-display">
            CRM & Lead Pipeline
          </h1>
          <p className="text-xs text-[#737373]">
            Track prospective POS software buyers from initial inquiry to closed customer.
          </p>
        </div>
        <button
          onClick={() => setIsAddModalOpen(true)}
          className="bg-[#171717] hover:bg-[#000000] text-white text-xs font-medium py-2 px-3.5 rounded-lg shadow-border flex items-center gap-1.5 transition-colors cursor-pointer self-start"
        >
          <Plus className="w-4 h-4" /> Add Sales Lead
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-3 rounded-xl shadow-border flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0">
          {['all', 'new', 'contacted', 'demo_scheduled', 'proposal_sent', 'trial', 'won', 'lost'].map(st => (
            <button
              key={st}
              onClick={() => setFilterStatus(st)}
              className={`text-xs font-medium px-3 py-1.5 rounded-lg capitalize transition-colors cursor-pointer whitespace-nowrap ${
                filterStatus === st 
                  ? 'bg-[#171717] text-white shadow-border' 
                  : 'bg-[#FAFAFA] text-[#4D4D4D] hover:bg-[#F0F0F0]'
              }`}
            >
              {st.replace('_', ' ')}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-64">
          <Search className="w-3.5 h-3.5 text-[#737373] absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search leads..."
            className="w-full bg-[#FAFAFA] text-xs font-medium pl-8 pr-3 py-1.5 rounded-lg shadow-border focus-ring text-[#171717]"
          />
        </div>
      </div>

      {/* Leads List Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredLeads.map(lead => (
          <div key={lead.id} className="bg-white p-4 rounded-xl shadow-border flex flex-col justify-between space-y-3">
            <div>
              <div className="flex items-center justify-between">
                <span className={`text-[10px] font-semibold uppercase px-2 py-0.5 rounded-md ${getStatusBadge(lead.status)}`}>
                  {lead.status.replace('_', ' ')}
                </span>
                <span className="text-xs font-semibold text-[#171717]">
                  {currencySymbol}{lead.estimatedValue.toLocaleString()}
                </span>
              </div>

              <h3 className="text-sm font-semibold text-[#171717] mt-2 tracking-tight">
                {lead.businessName}
              </h3>
              <div className="text-xs text-[#4D4D4D] font-medium flex items-center gap-1 mt-0.5">
                <User className="w-3.5 h-3.5 text-[#737373]" /> {lead.name}
              </div>

              <div className="mt-2 text-[11px] text-[#737373] space-y-1">
                <div className="flex items-center gap-1.5">
                  <Phone className="w-3 h-3 text-[#737373]" /> {lead.phone}
                </div>
                {lead.email && (
                  <div className="flex items-center gap-1.5">
                    <Mail className="w-3 h-3 text-[#737373]" /> {lead.email}
                  </div>
                )}
                <div className="text-[10px] text-[#737373]">
                  Source: <span className="font-medium text-[#171717]">{lead.source}</span> • Rep: <span className="font-medium text-[#171717]">{lead.assignedEmployeeName}</span>
                </div>
              </div>

              {lead.notes && (
                <p className="text-[11px] text-[#4D4D4D] bg-[#FAFAFA] p-2 rounded-md mt-2 shadow-border">
                  "{lead.notes}"
                </p>
              )}
            </div>

            {/* Stage Actions */}
            <div className="pt-2 border-t border-black/8 flex items-center justify-between">
              <select
                value={lead.status}
                onChange={(e) => onUpdateLeadStatus(lead.id, e.target.value as LeadStatus)}
                className="text-xs font-medium bg-[#FAFAFA] text-[#171717] px-2 py-1 rounded shadow-border focus-ring cursor-pointer"
              >
                <option value="new">New</option>
                <option value="contacted">Contacted</option>
                <option value="demo_scheduled">Demo Scheduled</option>
                <option value="proposal_sent">Proposal Sent</option>
                <option value="trial">Free Trial</option>
                <option value="won">Won Deal</option>
                <option value="lost">Lost</option>
              </select>

              {lead.status !== 'won' ? (
                <button
                  onClick={() => onConvertLeadToCustomer(lead)}
                  className="bg-[#0072F5] hover:bg-[#005BB5] text-white text-[11px] font-medium px-2.5 py-1 rounded shadow-border flex items-center gap-1 cursor-pointer transition-colors"
                >
                  <Sparkles className="w-3 h-3" />
                  Convert
                </button>
              ) : (
                <span className="text-[11px] font-semibold text-emerald-700 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Customer Won
                </span>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Add Lead Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs z-50 flex items-center justify-center p-4 no-print">
          <div className="bg-white rounded-xl shadow-2xl border border-black/10 w-full max-w-md overflow-hidden font-sans">
            <div className="p-4 border-b border-black/8 bg-[#FAFAFA]">
              <h2 className="text-sm font-semibold text-[#171717]">Add New Sales Lead</h2>
            </div>
            <form onSubmit={handleCreate} className="p-4 space-y-3">
              <div>
                <label className="text-xs font-medium text-[#171717] block mb-1">Business Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. City Life General Store"
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  className="w-full bg-[#FAFAFA] text-xs font-medium p-2 rounded shadow-border focus-ring text-[#171717]"
                />
              </div>

              <div>
                <label className="text-xs font-medium text-[#171717] block mb-1">Contact Person Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Nazmul Huda"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-[#FAFAFA] text-xs font-medium p-2 rounded shadow-border focus-ring text-[#171717]"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs font-medium text-[#171717] block mb-1">Phone Number *</label>
                  <input
                    type="text"
                    required
                    placeholder="+880 1712 000000"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full bg-[#FAFAFA] text-xs font-medium p-2 rounded shadow-border focus-ring text-[#171717]"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-[#171717] block mb-1">Email Address</label>
                  <input
                    type="email"
                    placeholder="contact@gmail.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-[#FAFAFA] text-xs font-medium p-2 rounded shadow-border focus-ring text-[#171717]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs font-medium text-[#171717] block mb-1">Lead Source</label>
                  <select
                    value={source}
                    onChange={(e) => setSource(e.target.value)}
                    className="w-full bg-[#FAFAFA] text-xs font-medium p-2 rounded shadow-border focus-ring text-[#171717]"
                  >
                    <option value="Website">Website Direct</option>
                    <option value="Facebook Ad">Facebook Ad</option>
                    <option value="Referral">Customer Referral</option>
                    <option value="Direct Call">Direct Call / Visit</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium text-[#171717] block mb-1">Est. Value ({currencySymbol})</label>
                  <input
                    type="number"
                    value={estimatedValue}
                    onChange={(e) => setEstimatedValue(Number(e.target.value))}
                    className="w-full bg-[#FAFAFA] text-xs font-medium p-2 rounded shadow-border focus-ring text-[#171717]"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-medium text-[#171717] block mb-1">Assigned Sales Executive</label>
                <select
                  value={assignedEmployeeId}
                  onChange={(e) => setAssignedEmployeeId(e.target.value)}
                  className="w-full bg-[#FAFAFA] text-xs font-medium p-2 rounded shadow-border focus-ring text-[#171717]"
                >
                  {employees.map(e => (
                    <option key={e.id} value={e.id}>{e.name} ({e.department})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-medium text-[#171717] block mb-1">Lead Notes</label>
                <textarea
                  rows={2}
                  placeholder="Requirement details, preferred demo time..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full bg-[#FAFAFA] text-xs font-medium p-2 rounded shadow-border focus-ring text-[#171717]"
                />
              </div>

              <div className="pt-3 border-t border-black/8 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-3 py-1.5 text-xs text-[#737373] hover:text-[#171717]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-[#171717] hover:bg-[#000000] text-white text-xs font-medium px-4 py-1.5 rounded shadow-border"
                >
                  Save Lead
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
