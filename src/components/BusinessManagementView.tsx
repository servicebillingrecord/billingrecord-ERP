import React, { useState } from 'react';
import { Store, Plus, Search, Building, User, CheckCircle2, AlertCircle, MapPin } from 'lucide-react';
import { Business, Customer } from '../types';

interface BusinessManagementViewProps {
  businesses: Business[];
  customers: Customer[];
  onAddBusiness: (business: Omit<Business, 'id' | 'createdAt'>) => void;
}

export default function BusinessManagementView({
  businesses,
  customers,
  onAddBusiness
}: BusinessManagementViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // Form State
  const [customerId, setCustomerId] = useState(customers[0]?.id || '');
  const [businessName, setBusinessName] = useState('');
  const [category, setCategory] = useState('Supermarket & Grocery');
  const [branchCount, setBranchCount] = useState<number>(1);
  const [address, setAddress] = useState('');

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!businessName) {
      alert('Please enter Business Name.');
      return;
    }
    const cust = customers.find(c => c.id === customerId);
    onAddBusiness({
      customerId,
      customerName: cust?.name || 'Walk-in',
      businessName,
      category,
      branchCount,
      softwareStatus: 'active',
      address
    });
    setIsAddModalOpen(false);
    setBusinessName('');
    setAddress('');
  };

  const filtered = businesses.filter(b => {
    const q = searchQuery.toLowerCase().trim();
    return !q || 
      b.businessName.toLowerCase().includes(q) || 
      b.customerName.toLowerCase().includes(q) || 
      b.category.toLowerCase().includes(q);
  });

  return (
    <div className="space-y-6 font-sans">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-[#171717] tracking-tight-display">
            Client Shops & Business Outlets
          </h1>
          <p className="text-xs text-[#737373]">
            Track all customer business branches, stores, and POS software deployments.
          </p>
        </div>
        <button
          onClick={() => setIsAddModalOpen(true)}
          className="bg-[#171717] hover:bg-[#000000] text-white text-xs font-medium py-2 px-3.5 rounded-lg shadow-border flex items-center gap-1.5 transition-colors cursor-pointer self-start"
        >
          <Plus className="w-4 h-4" /> Add Business Outlet
        </button>
      </div>

      {/* Search Bar */}
      <div className="bg-white p-3 rounded-xl shadow-border flex items-center gap-2">
        <Search className="w-3.5 h-3.5 text-[#737373]" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search business stores or category..."
          className="w-full bg-transparent text-xs font-medium focus:outline-none text-[#171717] placeholder:text-[#737373]"
        />
      </div>

      {/* Grid of Business Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map(biz => (
          <div key={biz.id} className="bg-white p-4 rounded-xl shadow-border space-y-3 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-semibold text-[#737373] uppercase tracking-wider bg-[#FAFAFA] px-2 py-0.5 rounded shadow-border">
                  {biz.category}
                </span>
                <span className={`text-[10px] font-semibold uppercase px-2 py-0.5 rounded ${
                  biz.softwareStatus === 'active' ? 'bg-emerald-50 text-emerald-800' : 'bg-amber-50 text-amber-800'
                }`}>
                  {biz.softwareStatus} Software
                </span>
              </div>

              <h3 className="text-sm font-semibold text-[#171717] mt-2 tracking-tight">
                {biz.businessName}
              </h3>

              <div className="text-xs text-[#737373] mt-1 space-y-1">
                <div className="flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-[#737373]" /> Owner: <span className="font-medium text-[#171717]">{biz.customerName}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Store className="w-3.5 h-3.5 text-[#737373]" /> Outlet Branches: <span className="font-semibold text-[#171717]">{biz.branchCount} Branch(es)</span>
                </div>
                {biz.address && (
                  <div className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#737373]" /> Address: {biz.address}
                  </div>
                )}
              </div>
            </div>

            <div className="pt-2 border-t border-black/8 text-[11px] text-[#737373] flex justify-between">
              <span>Registered:</span>
              <span className="font-mono text-[#171717]">{biz.createdAt}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs z-50 flex items-center justify-center p-4 no-print">
          <div className="bg-white rounded-xl shadow-2xl border border-black/10 w-full max-w-md overflow-hidden font-sans">
            <div className="p-4 border-b border-black/8 bg-[#FAFAFA]">
              <h2 className="text-sm font-semibold text-[#171717]">Link New Business Outlet</h2>
            </div>
            <form onSubmit={handleCreate} className="p-4 space-y-3">
              <div>
                <label className="text-xs font-medium text-[#171717] block mb-1">Select Customer Owner *</label>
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
                <label className="text-xs font-medium text-[#171717] block mb-1">Business / Outlet Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Al-Madina Supermarket - Branch 2"
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  className="w-full bg-[#FAFAFA] text-xs font-medium p-2 rounded shadow-border focus-ring text-[#171717]"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs font-medium text-[#171717] block mb-1">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full bg-[#FAFAFA] text-xs font-medium p-2 rounded shadow-border focus-ring text-[#171717]"
                  >
                    <option value="Supermarket & Grocery">Supermarket & Grocery</option>
                    <option value="Restaurant & Cafe">Restaurant & Cafe</option>
                    <option value="Fashion & Apparel">Fashion & Apparel</option>
                    <option value="Pharmacy">Pharmacy</option>
                    <option value="Electronics">Electronics</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-medium text-[#171717] block mb-1">Number of Branches</label>
                  <input
                    type="number"
                    min={1}
                    value={branchCount}
                    onChange={(e) => setBranchCount(Number(e.target.value))}
                    className="w-full bg-[#FAFAFA] text-xs font-medium p-2 rounded shadow-border focus-ring text-[#171717]"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-medium text-[#171717] block mb-1">Outlet Address</label>
                <input
                  type="text"
                  placeholder="Main road location"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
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
                  Save Business
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
