import React, { useState, useEffect } from 'react';
import { Search, X, Users, FileText, Repeat, Headphones, UserCheck, ArrowRight } from 'lucide-react';
import { Customer, Invoice, Subscription, Lead, SupportTicket, Employee } from '../types';
import { ActiveTab } from './Navigation';

interface GlobalSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  customers: Customer[];
  invoices: Invoice[];
  subscriptions: Subscription[];
  leads: Lead[];
  tickets?: SupportTicket[];
  employees?: Employee[];
  onNavigate?: (tab: ActiveTab, id?: string) => void;
  onSelectEntity?: (tab: ActiveTab, id?: string) => void;
  currencySymbol?: string;
}

export default function GlobalSearchModal({
  isOpen,
  onClose,
  customers,
  invoices,
  subscriptions,
  leads,
  tickets = [],
  employees = [],
  onNavigate,
  onSelectEntity,
  currencySymbol = '৳'
}: GlobalSearchModalProps) {
  const handleSelect = (tab: ActiveTab, id?: string) => {
    if (onSelectEntity) onSelectEntity(tab, id);
    else if (onNavigate) onNavigate(tab, id);
    onClose();
  };
  const [query, setQuery] = useState('');

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        if (isOpen) onClose();
      } else if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const q = query.toLowerCase().trim();

  const matchedCustomers = q ? customers.filter(c => 
    c.name.toLowerCase().includes(q) || 
    c.companyName.toLowerCase().includes(q) || 
    c.phone.includes(q) || 
    c.customerCode.toLowerCase().includes(q)
  ).slice(0, 4) : [];

  const matchedInvoices = q ? invoices.filter(i => 
    i.invoiceNo.toLowerCase().includes(q) || 
    i.customerName.toLowerCase().includes(q) ||
    (i.businessName && i.businessName.toLowerCase().includes(q))
  ).slice(0, 4) : [];

  const matchedSubscriptions = q ? subscriptions.filter(s => 
    s.subscriptionNo.toLowerCase().includes(q) || 
    s.customerName.toLowerCase().includes(q) ||
    s.businessName.toLowerCase().includes(q)
  ).slice(0, 4) : [];

  const matchedLeads = q ? leads.filter(l => 
    l.name.toLowerCase().includes(q) || 
    l.businessName.toLowerCase().includes(q) || 
    l.phone.includes(q)
  ).slice(0, 4) : [];

  const matchedTickets = q ? tickets.filter(t => 
    t.ticketNo.toLowerCase().includes(q) || 
    t.subject.toLowerCase().includes(q) || 
    t.customerName.toLowerCase().includes(q)
  ).slice(0, 4) : [];

  const matchedEmployees = q ? employees.filter(e => 
    e.name.toLowerCase().includes(q) || 
    e.employeeCode.toLowerCase().includes(q) || 
    e.department.toLowerCase().includes(q)
  ).slice(0, 4) : [];

  const hasResults = 
    matchedCustomers.length > 0 || 
    matchedInvoices.length > 0 || 
    matchedSubscriptions.length > 0 || 
    matchedLeads.length > 0 || 
    matchedTickets.length > 0 || 
    matchedEmployees.length > 0;

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-xs z-50 flex items-start justify-center pt-20 p-4 no-print">
      <div className="bg-white rounded-xl shadow-2xl border border-black/10 w-full max-w-2xl overflow-hidden font-sans flex flex-col max-h-[80vh]">
        {/* Search Header Input */}
        <div className="p-4 border-b border-black/8 flex items-center gap-3 bg-[#FAFAFA]">
          <Search className="w-5 h-5 text-[#737373]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search customers, invoices, subscriptions, leads, tickets, staff..."
            autoFocus
            className="flex-1 bg-transparent text-sm font-medium text-[#171717] focus:outline-none placeholder:text-[#737373]"
          />
          {query && (
            <button 
              onClick={() => setQuery('')} 
              className="text-[#737373] hover:text-[#171717] p-1 rounded hover:bg-black/5"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <button 
            onClick={onClose}
            className="text-xs text-[#737373] hover:text-[#171717] px-2 py-1 rounded bg-black/5"
          >
            ESC
          </button>
        </div>

        {/* Results Container */}
        <div className="p-4 overflow-y-auto space-y-4">
          {!query && (
            <div className="text-center py-8 text-[#737373] text-xs">
              Type to search instantly across all system databases...
            </div>
          )}

          {query && !hasResults && (
            <div className="text-center py-8 text-[#737373] text-xs">
              No matching records found for "{query}".
            </div>
          )}

          {/* Customers */}
          {matchedCustomers.length > 0 && (
            <div>
              <div className="text-[11px] font-semibold text-[#737373] uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5" /> Customers
              </div>
              <div className="space-y-1">
                {matchedCustomers.map(c => (
                  <div
                    key={c.id}
                    onClick={() => handleSelect('customers', c.id)}
                    className="p-2.5 rounded-lg shadow-border hover:bg-[#FAFAFA] flex items-center justify-between cursor-pointer transition-colors"
                  >
                    <div>
                      <div className="text-xs font-semibold text-[#171717]">{c.name} ({c.companyName})</div>
                      <div className="text-[11px] text-[#737373]">{c.phone} • Category: {c.businessCategory}</div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-[#737373]" />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Invoices */}
          {matchedInvoices.length > 0 && (
            <div>
              <div className="text-[11px] font-semibold text-[#737373] uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5" /> Invoices
              </div>
              <div className="space-y-1">
                {matchedInvoices.map(i => (
                  <div
                    key={i.id}
                    onClick={() => handleSelect('invoices', i.id)}
                    className="p-2.5 rounded-lg shadow-border hover:bg-[#FAFAFA] flex items-center justify-between cursor-pointer transition-colors"
                  >
                    <div>
                      <div className="text-xs font-semibold text-[#171717]">{i.invoiceNo} — {i.customerName}</div>
                      <div className="text-[11px] text-[#737373]">Date: {i.date} • Total: {currencySymbol}{i.grandTotal.toLocaleString()} • Status: <span className="uppercase font-mono">{i.paymentStatus}</span></div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-[#737373]" />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Subscriptions */}
          {matchedSubscriptions.length > 0 && (
            <div>
              <div className="text-[11px] font-semibold text-[#737373] uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <Repeat className="w-3.5 h-3.5" /> Subscriptions
              </div>
              <div className="space-y-1">
                {matchedSubscriptions.map(s => (
                  <div
                    key={s.id}
                    onClick={() => handleSelect('subscriptions', s.id)}
                    className="p-2.5 rounded-lg shadow-border hover:bg-[#FAFAFA] flex items-center justify-between cursor-pointer transition-colors"
                  >
                    <div>
                      <div className="text-xs font-semibold text-[#171717]">{s.subscriptionNo} — {s.planName}</div>
                      <div className="text-[11px] text-[#737373]">{s.customerName} • Expires: {s.expiryDate}</div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-[#737373]" />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Tickets */}
          {matchedTickets.length > 0 && (
            <div>
              <div className="text-[11px] font-semibold text-[#737373] uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <Headphones className="w-3.5 h-3.5" /> Support Tickets
              </div>
              <div className="space-y-1">
                {matchedTickets.map(t => (
                  <div
                    key={t.id}
                    onClick={() => handleSelect('support', t.id)}
                    className="p-2.5 rounded-lg shadow-border hover:bg-[#FAFAFA] flex items-center justify-between cursor-pointer transition-colors"
                  >
                    <div>
                      <div className="text-xs font-semibold text-[#171717]">{t.ticketNo}: {t.subject}</div>
                      <div className="text-[11px] text-[#737373]">{t.customerName} • Priority: {t.priority} • Status: {t.status}</div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-[#737373]" />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
