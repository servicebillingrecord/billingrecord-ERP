import React, { useState } from 'react';
import { Headphones, Plus, Search, AlertCircle, CheckCircle2, Clock, User } from 'lucide-react';
import { SupportTicket, Customer, Employee, TicketPriority, TicketStatus } from '../types';

interface SupportViewProps {
  tickets: SupportTicket[];
  customers: Customer[];
  employees: Employee[];
  onAddTicket: (ticket: Omit<SupportTicket, 'id' | 'ticketNo' | 'createdAt' | 'updatedAt'>) => void;
  onUpdateTicketStatus: (id: string, status: TicketStatus) => void;
}

export default function SupportView({
  tickets,
  customers,
  employees,
  onAddTicket,
  onUpdateTicketStatus
}: SupportViewProps) {
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // Form
  const [customerId, setCustomerId] = useState(customers[0]?.id || '');
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<any>('printer_hardware');
  const [priority, setPriority] = useState<TicketPriority>('medium');
  const [assignedEmployeeId, setAssignedEmployeeId] = useState(employees[0]?.id || '');

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject) return;
    const cust = customers.find(c => c.id === customerId);
    const emp = employees.find(e => e.id === assignedEmployeeId);

    onAddTicket({
      customerId,
      customerName: cust?.companyName || 'Shop',
      customerPhone: cust?.phone || '',
      businessName: cust?.companyName || '',
      subject,
      description,
      category,
      priority,
      status: 'open',
      assignedEmployeeId,
      assignedEmployeeName: emp?.name || 'Support Staff'
    });

    setIsAddModalOpen(false);
    setSubject('');
    setDescription('');
  };

  const filtered = tickets.filter(t => {
    const matchesStatus = filterStatus === 'all' || t.status === filterStatus;
    const q = searchQuery.toLowerCase().trim();
    const matchesQuery = !q || 
      t.ticketNo.toLowerCase().includes(q) || 
      t.subject.toLowerCase().includes(q) || 
      t.customerName.toLowerCase().includes(q);
    return matchesStatus && matchesQuery;
  });

  return (
    <div className="space-y-6 font-sans">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-[#171717] tracking-tight-display">
            Customer Technical Support Tickets
          </h1>
          <p className="text-xs text-[#737373]">
            Track POS software hardware printer setup, bug fixes, and feature requests.
          </p>
        </div>
        <button
          onClick={() => setIsAddModalOpen(true)}
          className="bg-[#171717] hover:bg-[#000000] text-white text-xs font-medium py-2 px-3.5 rounded-lg shadow-border flex items-center gap-1.5 transition-colors cursor-pointer self-start"
        >
          <Plus className="w-4 h-4" /> Open Support Ticket
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-3 rounded-xl shadow-border flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-2 overflow-x-auto">
          {['all', 'open', 'in_progress', 'waiting', 'resolved', 'closed'].map(st => (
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
            placeholder="Search tickets..."
            className="w-full bg-[#FAFAFA] text-xs font-medium pl-8 pr-3 py-1.5 rounded-lg shadow-border focus-ring text-[#171717]"
          />
        </div>
      </div>

      {/* Tickets List */}
      <div className="space-y-3">
        {filtered.map(t => (
          <div key={t.id} className="bg-white p-4 rounded-xl shadow-border flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono font-semibold text-[#171717] bg-[#FAFAFA] px-2 py-0.5 rounded shadow-border">
                  {t.ticketNo}
                </span>
                <span className={`text-[10px] font-semibold uppercase px-2 py-0.5 rounded ${
                  t.priority === 'urgent' ? 'bg-red-100 text-red-800 font-semibold' : 'bg-amber-50 text-amber-800'
                }`}>
                  {t.priority} Priority
                </span>
                <span className="text-[10px] text-[#737373] uppercase tracking-wider">
                  Category: {t.category.replace('_', ' ')}
                </span>
              </div>

              <h3 className="text-sm font-semibold text-[#171717] mt-1.5 tracking-tight">
                {t.subject}
              </h3>
              <p className="text-xs text-[#737373] mt-1">
                {t.description}
              </p>
              <div className="text-[11px] text-[#737373] mt-2 flex items-center gap-3">
                <span>Customer: <strong className="text-[#171717]">{t.customerName}</strong> ({t.customerPhone})</span>
                <span>Assigned Tech: <strong className="text-[#171717]">{t.assignedEmployeeName}</strong></span>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <select
                value={t.status}
                onChange={(e) => onUpdateTicketStatus(t.id, e.target.value as TicketStatus)}
                className="text-xs font-medium bg-[#FAFAFA] text-[#171717] px-2.5 py-1.5 rounded shadow-border focus-ring cursor-pointer"
              >
                <option value="open">Open Case</option>
                <option value="in_progress">In Progress</option>
                <option value="waiting">Waiting for Client</option>
                <option value="resolved">Resolved</option>
                <option value="closed">Closed</option>
              </select>
            </div>
          </div>
        ))}
      </div>

      {/* Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs z-50 flex items-center justify-center p-4 no-print">
          <div className="bg-white rounded-xl shadow-2xl border border-black/10 w-full max-w-md overflow-hidden font-sans">
            <div className="p-4 border-b border-black/8 bg-[#FAFAFA]">
              <h2 className="text-sm font-semibold text-[#171717]">Open Technical Support Ticket</h2>
            </div>
            <form onSubmit={handleCreate} className="p-4 space-y-3">
              <div>
                <label className="text-xs font-medium text-[#171717] block mb-1">Select Customer *</label>
                <select
                  value={customerId}
                  onChange={(e) => setCustomerId(e.target.value)}
                  className="w-full bg-[#FAFAFA] text-xs font-medium p-2 rounded shadow-border focus-ring text-[#171717]"
                >
                  {customers.map(c => (
                    <option key={c.id} value={c.id}>{c.companyName} ({c.name})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-medium text-[#171717] block mb-1">Subject Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Thermal printer receipt margin issue"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full bg-[#FAFAFA] text-xs font-medium p-2 rounded shadow-border focus-ring text-[#171717]"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs font-medium text-[#171717] block mb-1">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as any)}
                    className="w-full bg-[#FAFAFA] text-xs font-medium p-2 rounded shadow-border focus-ring text-[#171717]"
                  >
                    <option value="printer_hardware">Printer & Hardware</option>
                    <option value="installation">Installation & Setup</option>
                    <option value="bug">Software Bug</option>
                    <option value="feature_request">Feature Request</option>
                    <option value="training">Staff Training</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium text-[#171717] block mb-1">Priority SLA</label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as any)}
                    className="w-full bg-[#FAFAFA] text-xs font-medium p-2 rounded shadow-border focus-ring text-[#171717]"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="urgent">Urgent SLA</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-medium text-[#171717] block mb-1">Detailed Description</label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe client issue..."
                  className="w-full bg-[#FAFAFA] text-xs font-medium p-2 rounded shadow-border focus-ring text-[#171717]"
                />
              </div>

              <div>
                <label className="text-xs font-medium text-[#171717] block mb-1">Assign Support Engineer</label>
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
                  Create Ticket
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
