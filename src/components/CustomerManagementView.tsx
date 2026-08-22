import React, { useState } from 'react';
import { 
  Plus, Search, Phone, Mail, MapPin, Building, User, Store, 
  Printer, Upload, Copy, Trash2, Edit3, Eye, CreditCard, 
  ChevronRight, X, Shield, Cpu, RefreshCw, CheckCircle2, 
  AlertCircle, Download, Sparkles, Filter, Users, ArrowUpRight
} from 'lucide-react';
import { Customer, Business, Subscription, Invoice, Employee } from '../types';

interface CustomerManagementViewProps {
  customers: Customer[];
  businesses: Business[];
  subscriptions: Subscription[];
  invoices: Invoice[];
  employees: Employee[];
  onAddCustomer: (customer: Omit<Customer, 'id' | 'customerCode' | 'createdAt'> & { photoUrl?: string; packageName?: string; onuMac?: string; comments?: string; dueDays?: number }) => Customer;
  onUpdateCustomer?: (customer: Customer) => void;
  onDeleteCustomers?: (ids: string[]) => void;
  onSelectCustomer?: (customerId: string) => void;
  currencySymbol: string;
}

export default function CustomerManagementView({
  customers,
  businesses,
  subscriptions,
  invoices,
  employees,
  onAddCustomer,
  onUpdateCustomer,
  onDeleteCustomers,
  onSelectCustomer,
  currencySymbol = '৳'
}: CustomerManagementViewProps) {
  const [viewMode, setViewMode] = useState<'table' | 'split'>('table');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [rowsPerPage, setRowsPerPage] = useState<number>(25);

  // Modals & Drawers
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(customers[0]?.id || null);
  const [activeDetailDrawer, setActiveDetailDrawer] = useState<Customer | null>(null);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [paymentCustomer, setPaymentCustomer] = useState<Customer | null>(null);
  
  // Quick Payment Collection Form
  const [paymentAmount, setPaymentAmount] = useState<number>(1000);
  const [paymentMethod, setPaymentMethod] = useState<'bkash' | 'nagad' | 'cash' | 'bank'>('bkash');
  const [paymentDaysToAdd, setPaymentDaysToAdd] = useState<number>(30);
  const [paymentNote, setPaymentNote] = useState('Monthly Internet Service Fee');

  // Customer Form State
  const [name, setName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [businessCategory, setBusinessCategory] = useState('ISP & Tech Services');
  const [assignedEmployeeId, setAssignedEmployeeId] = useState(employees[0]?.id || '');
  const [notes, setNotes] = useState('');
  const [packageName, setPackageName] = useState('৳1,000 / Month');
  const [onuMac, setOnuMac] = useState('40E11C009B71');
  const [comments, setComments] = useState('home');
  const [dueDays, setDueDays] = useState<number>(30);
  const [photoUrl, setPhotoUrl] = useState('');
  const [customerStatus, setCustomerStatus] = useState<'active' | 'inactive'>('active');

  const openCreateModal = () => {
    setEditingCustomer(null);
    setName('');
    setCompanyName('');
    setPhone('');
    setEmail('');
    setAddress('');
    setBusinessCategory('ISP & Tech Services');
    setAssignedEmployeeId(employees[0]?.id || '');
    setNotes('');
    setPackageName('৳1,000 / Month');
    setOnuMac('40E11C009B71');
    setComments('home');
    setDueDays(30);
    setPhotoUrl('');
    setCustomerStatus('active');
    setIsFormModalOpen(true);
  };

  const openEditModal = (cust: Customer) => {
    setEditingCustomer(cust);
    setName(cust.name);
    setCompanyName(cust.companyName || '');
    setPhone(cust.phone);
    setEmail(cust.email || '');
    setAddress(cust.address || '');
    setBusinessCategory(cust.businessCategory || 'ISP & Tech Services');
    setAssignedEmployeeId(cust.assignedEmployeeId || employees[0]?.id || '');
    setNotes(cust.notes || '');
    setPackageName(cust.packageName || '৳1,000 / Month');
    setOnuMac(cust.onuMac || 'MAC-ID');
    setComments(cust.comments || 'home');
    setDueDays(cust.dueDays ?? 30);
    setPhotoUrl(cust.photoUrl || '');
    setCustomerStatus(cust.status);
    setIsFormModalOpen(true);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !phone) {
      alert('Please enter Full Name and Mobile Phone Number.');
      return;
    }

    const emp = employees.find(e => e.id === assignedEmployeeId);
    const empName = emp?.name || 'Unassigned';

    if (editingCustomer) {
      // Update existing customer
      const updated: Customer = {
        ...editingCustomer,
        name,
        companyName: companyName || name,
        phone,
        email,
        address,
        businessCategory,
        assignedEmployeeId,
        assignedEmployeeName: empName,
        notes,
        packageName,
        onuMac,
        comments,
        dueDays,
        status: customerStatus,
        photoUrl: photoUrl || editingCustomer.photoUrl || `https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80`
      };

      if (onUpdateCustomer) {
        onUpdateCustomer(updated);
      }
      setSelectedCustomerId(updated.id);
    } else {
      // Create new customer
      const created = onAddCustomer({
        name,
        phone,
        email,
        address,
        companyName: companyName || name,
        businessCategory,
        status: customerStatus,
        assignedEmployeeId,
        assignedEmployeeName: empName,
        notes,
        photoUrl: photoUrl || `https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80`,
        packageName,
        onuMac,
        comments,
        dueDays
      });

      if (created && created.id) {
        setSelectedCustomerId(created.id);
      }
    }

    setIsFormModalOpen(false);
  };

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedIds(filteredCustomers.map(c => c.id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleToggleSelect = (id: string) => {
    setSelectedIds(prev => 
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const handleCopySelected = () => {
    if (selectedIds.length === 0) {
      alert('Please select at least one user using the checkbox.');
      return;
    }
    const selectedCustomers = customers.filter(c => selectedIds.includes(c.id));
    const text = selectedCustomers.map(c => 
      `User ID: ${c.customerCode} | Name: ${c.name} | Phone: ${c.phone} | Pkg: ${c.packageName || '40 Mbps'} | ONU MAC: ${c.onuMac || 'N/A'} | Days Left: ${c.dueDays ?? 30}`
    ).join('\n');
    navigator.clipboard.writeText(text);
    alert(`Copied details for ${selectedCustomers.length} user(s) to clipboard!`);
  };

  const handleEmailSelected = () => {
    if (selectedIds.length === 0) {
      alert('Please select at least one user using the checkbox.');
      return;
    }
    const selectedCustomers = customers.filter(c => selectedIds.includes(c.id));
    const emails = selectedCustomers.map(c => c.email).filter(Boolean).join(', ');
    if (!emails) {
      alert('Selected users do not have email addresses recorded.');
      return;
    }
    window.location.href = `mailto:${emails}?subject=BillingRecord Monthly Bill Statement`;
  };

  const handleDeleteSelected = () => {
    if (selectedIds.length === 0) {
      alert('Please select at least one user using the checkbox.');
      return;
    }
    if (confirm(`Are you sure you want to remove ${selectedIds.length} user record(s)?`)) {
      if (onDeleteCustomers) {
        onDeleteCustomers(selectedIds);
      }
      setSelectedIds([]);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleCSVImport = () => {
    alert('CSV Import Tool: Ready to bulk upload user records (.csv format). Required headers: User_ID, Full_Name, Mobile_No, Package, ONU_MAC, Due_Days.');
  };

  const handleExportCSV = () => {
    if (customers.length === 0) {
      alert('No customer data to export.');
      return;
    }
    const headers = ['User ID', 'Full Name', 'Company', 'Monthly Fee', 'Mobile No', 'Comments', 'ONU MAC', 'Status', 'Due Days'];
    const csvRows = customers.map(c => [
      c.customerCode,
      `"${c.name}"`,
      `"${c.companyName || ''}"`,
      `"${c.packageName || '৳1,000 / Month'}"`,
      c.phone,
      `"${c.comments || ''}"`,
      `"${c.onuMac || ''}"`,
      c.status,
      c.dueDays ?? 30
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...csvRows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `ISP_Users_Ledger_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleRecordPaymentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!paymentCustomer) return;

    const currentDays = paymentCustomer.dueDays ?? 30;
    const newDays = currentDays < 0 ? paymentDaysToAdd : currentDays + paymentDaysToAdd;

    const updatedCust: Customer = {
      ...paymentCustomer,
      dueDays: newDays,
      status: 'active'
    };

    if (onUpdateCustomer) {
      onUpdateCustomer(updatedCust);
    }

    alert(`Payment of ${currencySymbol}${paymentAmount.toLocaleString()} via ${paymentMethod.toUpperCase()} successfully recorded for ${paymentCustomer.name} (${paymentCustomer.customerCode})! Validity extended by ${paymentDaysToAdd} days.`);
    setIsPaymentModalOpen(false);
    setPaymentCustomer(null);
  };

  // Filtered List
  const filteredCustomers = customers.filter(c => {
    const q = searchQuery.toLowerCase().trim();
    return !q || 
      c.name.toLowerCase().includes(q) || 
      (c.companyName && c.companyName.toLowerCase().includes(q)) || 
      c.phone.includes(q) || 
      c.customerCode.toLowerCase().includes(q) ||
      (c.packageName && c.packageName.toLowerCase().includes(q)) ||
      (c.onuMac && c.onuMac.toLowerCase().includes(q)) ||
      (c.comments && c.comments.toLowerCase().includes(q));
  });

  // Calculate Metrics
  const totalUsersCount = customers.length;
  const activeUsersCount = customers.filter(c => c.status === 'active').length;
  const overdueUsersCount = customers.filter(c => (c.dueDays ?? 30) < 0).length;
  const totalRevenueCollected = customers.reduce((acc, c) => acc + 1200, 0); // Estimated monthly billing ledger

  const selectedCustomer = customers.find(c => c.id === selectedCustomerId) || customers[0];
  const customerBusinesses = selectedCustomer ? businesses.filter(b => b.customerId === selectedCustomer.id) : [];

  return (
    <div className="space-y-5 font-sans">
      {/* Top Header & Metrics Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 no-print">
        <div className="bg-white p-3.5 rounded-xl shadow-border flex items-center justify-between">
          <div>
            <div className="text-[11px] font-medium text-[#737373] uppercase tracking-wider">Total Users / Clients</div>
            <div className="text-xl font-semibold text-[#171717] mt-0.5 tracking-tight-headline">{totalUsersCount.toLocaleString()}</div>
            <div className="text-[10px] text-emerald-700 font-medium mt-0.5 flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3 text-emerald-600" /> {activeUsersCount} Active Accounts
            </div>
          </div>
          <div className="w-9 h-9 bg-[#FAFAFA] rounded-lg shadow-border flex items-center justify-center text-[#171717]">
            <Users className="w-4 h-4 text-[#0072F5]" />
          </div>
        </div>

        <div className="bg-white p-3.5 rounded-xl shadow-border flex items-center justify-between">
          <div>
            <div className="text-[11px] font-medium text-[#737373] uppercase tracking-wider">Monthly Fee Range</div>
            <div className="text-xl font-semibold text-[#171717] mt-0.5 tracking-tight-headline">৳500 - ৳2,500 / mo</div>
            <div className="text-[10px] text-[#737373] mt-0.5 font-medium">Customer Monthly Subscriptions</div>
          </div>
          <div className="w-9 h-9 bg-[#FAFAFA] rounded-lg shadow-border flex items-center justify-center text-[#171717]">
            <Cpu className="w-4 h-4 text-emerald-600" />
          </div>
        </div>

        <div className="bg-white p-3.5 rounded-xl shadow-border flex items-center justify-between">
          <div>
            <div className="text-[11px] font-medium text-[#737373] uppercase tracking-wider">Overdue Bills</div>
            <div className="text-xl font-semibold text-red-600 mt-0.5 tracking-tight-headline">{overdueUsersCount} Accounts</div>
            <div className="text-[10px] text-red-600 font-medium mt-0.5">Payment Pending & Due</div>
          </div>
          <div className="w-9 h-9 bg-red-50 rounded-lg shadow-border flex items-center justify-center text-red-600">
            <AlertCircle className="w-4 h-4" />
          </div>
        </div>

        <div className="bg-white p-3.5 rounded-xl shadow-border flex items-center justify-between">
          <div>
            <div className="text-[11px] font-medium text-[#737373] uppercase tracking-wider">Monthly Collectible</div>
            <div className="text-xl font-semibold text-[#171717] mt-0.5 tracking-tight-headline">{currencySymbol}{totalRevenueCollected.toLocaleString()}</div>
            <div className="text-[10px] text-emerald-700 font-medium mt-0.5">Recurring Ledger Revenue</div>
          </div>
          <div className="w-9 h-9 bg-[#FAFAFA] rounded-lg shadow-border flex items-center justify-center text-[#171717]">
            <CreditCard className="w-4 h-4 text-[#0072F5]" />
          </div>
        </div>
      </div>

      {/* Main Table Container & Action Toolbar */}
      <div className="bg-white rounded-xl shadow-border overflow-hidden">
        {/* Top Control Bar */}
        <div className="p-3 border-b border-black/8 bg-[#FAFAFA] flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 no-print">
          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={openCreateModal}
              className="bg-[#0072F5] hover:bg-[#005bb5] text-white text-xs font-semibold px-3.5 py-1.5 rounded-lg shadow-sm flex items-center gap-1.5 cursor-pointer transition-colors focus-ring"
            >
              <Plus className="w-4 h-4" /> Add User
            </button>

            <button
              onClick={handleCSVImport}
              className="bg-white hover:bg-[#FAFAFA] text-[#171717] text-xs font-medium px-3 py-1.5 rounded-lg shadow-border flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <Upload className="w-3.5 h-3.5 text-[#737373]" /> CSV Import
            </button>

            <button
              onClick={handleExportCSV}
              className="bg-white hover:bg-[#FAFAFA] text-[#171717] text-xs font-medium px-3 py-1.5 rounded-lg shadow-border flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <Download className="w-3.5 h-3.5 text-[#737373]" /> Export
            </button>

            <button
              onClick={handleCopySelected}
              className="bg-white hover:bg-[#FAFAFA] text-[#171717] text-xs font-medium px-3 py-1.5 rounded-lg shadow-border flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <Copy className="w-3.5 h-3.5 text-[#737373]" /> Copy
            </button>

            <button
              onClick={handleEmailSelected}
              className="bg-white hover:bg-[#FAFAFA] text-[#171717] text-xs font-medium px-3 py-1.5 rounded-lg shadow-border flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <Mail className="w-3.5 h-3.5 text-[#737373]" /> Email
            </button>

            <button
              onClick={handleDeleteSelected}
              disabled={selectedIds.length === 0}
              className={`text-xs font-medium px-3 py-1.5 rounded-lg shadow-border flex items-center gap-1.5 cursor-pointer transition-colors ${
                selectedIds.length > 0 
                  ? 'bg-red-500 text-white hover:bg-red-600' 
                  : 'bg-[#FAFAFA] text-[#737373] opacity-60 cursor-not-allowed'
              }`}
            >
              <Trash2 className="w-3.5 h-3.5" /> Delete {selectedIds.length > 0 ? `(${selectedIds.length})` : ''}
            </button>
          </div>

          <div className="flex items-center gap-2 flex-wrap justify-end">
            <button
              onClick={handlePrint}
              className="bg-white hover:bg-[#FAFAFA] text-[#171717] text-xs font-medium px-3 py-1.5 rounded-lg shadow-border flex items-center gap-1.5 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5 text-[#737373]" /> Print
            </button>

            <div className="relative flex-1 md:w-52">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search ID, name, MAC..."
                className="w-full bg-white text-xs font-medium p-1.5 pl-7 rounded-lg shadow-border text-[#171717] focus-ring"
              />
              <Search className="w-3.5 h-3.5 text-[#737373] absolute left-2 top-2" />
            </div>

            <div className="flex bg-white rounded-lg p-0.5 shadow-border">
              <button
                onClick={() => setViewMode('table')}
                className={`px-2.5 py-1 text-xs font-medium rounded ${viewMode === 'table' ? 'bg-[#FAFAFA] text-[#171717] shadow-border' : 'text-[#737373]'}`}
              >
                Table
              </button>
              <button
                onClick={() => setViewMode('split')}
                className={`px-2.5 py-1 text-xs font-medium rounded ${viewMode === 'split' ? 'bg-[#FAFAFA] text-[#171717] shadow-border' : 'text-[#737373]'}`}
              >
                Split
              </button>
            </div>
          </div>
        </div>

        {/* View Mode 1: Table View (Matching User Design) */}
        {viewMode === 'table' ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#EAEAEA] text-[#4D4D4D] font-medium border-b border-black/8 select-none">
                <tr>
                  <th className="p-3 w-8 text-center">
                    <input
                      type="checkbox"
                      onChange={handleSelectAll}
                      checked={selectedIds.length > 0 && selectedIds.length === filteredCustomers.length}
                      className="rounded border-black/20 text-[#0072F5] focus:ring-[#0072F5]"
                    />
                  </th>
                  <th className="p-3">Photo</th>
                  <th className="p-3">User ID</th>
                  <th className="p-3">Full Name</th>
                  <th className="p-3">Monthly Fee</th>
                  <th className="p-3">Mobile No</th>
                  <th className="p-3">Comments</th>
                  <th className="p-3">Onu MAC</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Due</th>
                  <th className="p-3 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/8 text-[#171717]">
                {filteredCustomers.length > 0 ? (
                  filteredCustomers.slice(0, rowsPerPage).map(cust => {
                    const isSelected = selectedIds.includes(cust.id);
                    const days = cust.dueDays ?? 30;
                    const isOverdue = days < 0;

                    return (
                      <tr 
                        key={cust.id} 
                        className={`hover:bg-[#FAFAFA] transition-colors ${isSelected ? 'bg-blue-50/40' : ''}`}
                      >
                        <td className="p-3 text-center">
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => handleToggleSelect(cust.id)}
                            className="rounded border-black/20 text-[#0072F5] focus:ring-[#0072F5]"
                          />
                        </td>
                        <td className="p-2.5">
                          <img
                            src={cust.photoUrl || `https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80`}
                            alt={cust.name}
                            className="w-8 h-8 rounded-full object-cover shadow-border flex-shrink-0"
                          />
                        </td>
                        <td className="p-3 font-mono font-semibold text-[#171717]">
                          {cust.customerCode}
                        </td>
                        <td className="p-3">
                          <div className="font-semibold text-[#171717]">{cust.name}</div>
                          {cust.companyName && (
                            <div className="text-[10px] text-[#737373]">{cust.companyName}</div>
                          )}
                        </td>
                        <td className="p-3 font-medium text-[#4D4D4D]">
                          <span className="bg-[#FAFAFA] px-2 py-0.5 rounded shadow-border text-[11px] inline-block font-mono">
                            {cust.packageName || '৳1,000 / Month'}
                          </span>
                        </td>
                        <td className="p-3 font-mono text-[#171717]">
                          {cust.phone}
                        </td>
                        <td className="p-3 text-[#737373] max-w-[150px] truncate" title={cust.comments || cust.notes || ''}>
                          {cust.comments || cust.notes || 'home'}
                        </td>
                        <td className="p-3 font-mono text-xs text-[#171717]">
                          {cust.onuMac || 'MAC-ID'}
                        </td>
                        <td className="p-3">
                          <span className={`text-[11px] font-semibold px-2 py-0.5 rounded shadow-border inline-block ${
                            cust.status === 'active'
                              ? 'bg-emerald-50 text-emerald-800'
                              : 'bg-amber-50 text-amber-800'
                          }`}>
                            {cust.status === 'active' ? 'Active' : 'Suspended'}
                          </span>
                        </td>
                        <td className="p-3 whitespace-nowrap">
                          {isOverdue ? (
                            <span className="text-[11px] font-medium text-red-700 bg-red-50 shadow-border px-2 py-0.5 rounded inline-flex items-center gap-1">
                              {Math.abs(days)} দিন বকেয়া
                            </span>
                          ) : (
                            <span className="text-[11px] font-medium text-emerald-800 bg-emerald-50 shadow-border px-2 py-0.5 rounded inline-flex items-center gap-1">
                              {days} দিন বাকি আছে
                            </span>
                          )}
                        </td>
                        <td className="p-3">
                          <div className="flex items-center justify-center gap-1.5">
                            <button
                              onClick={() => openEditModal(cust)}
                              title="Edit User Details"
                              className="w-7 h-7 bg-emerald-500 hover:bg-emerald-600 text-white rounded flex items-center justify-center cursor-pointer transition-colors shadow-sm"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => {
                                setSelectedCustomerId(cust.id);
                                setActiveDetailDrawer(cust);
                              }}
                              title="View Customer Details & History"
                              className="w-7 h-7 bg-[#0072F5] hover:bg-[#005bb5] text-white rounded flex items-center justify-center cursor-pointer transition-colors shadow-sm"
                            >
                              <Eye className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => {
                                setPaymentCustomer(cust);
                                setIsPaymentModalOpen(true);
                              }}
                              title="Record Quick Payment Collection"
                              className="w-7 h-7 bg-amber-500 hover:bg-amber-600 text-white rounded flex items-center justify-center cursor-pointer transition-colors shadow-sm"
                            >
                              <CreditCard className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={11} className="p-8 text-center text-xs text-[#737373]">
                      No customers match your search filters. Click "+ Add User" to add a new account.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        ) : (
          /* Split View Layout */
          <div className="p-4 grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 space-y-2 max-h-[calc(100vh-250px)] overflow-y-auto pr-1">
              {filteredCustomers.map(cust => {
                const isSelected = cust.id === selectedCustomerId;
                return (
                  <div
                    key={cust.id}
                    onClick={() => setSelectedCustomerId(cust.id)}
                    className={`p-3.5 rounded-xl shadow-border cursor-pointer transition-all flex items-center gap-3 ${
                      isSelected ? 'bg-[#171717] text-white' : 'bg-white hover:bg-[#FAFAFA] text-[#171717]'
                    }`}
                  >
                    <img
                      src={cust.photoUrl || `https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80`}
                      alt={cust.name}
                      className="w-10 h-10 rounded-full object-cover shadow-border flex-shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${
                          isSelected ? 'bg-white/20 text-white' : 'bg-[#FAFAFA] text-[#737373] shadow-border'
                        }`}>
                          {cust.customerCode}
                        </span>
                        <span className={`text-[10px] font-semibold uppercase px-1.5 py-0.5 rounded ${
                          cust.status === 'active' 
                            ? (isSelected ? 'bg-emerald-500/30 text-emerald-200' : 'bg-emerald-50 text-emerald-800')
                            : (isSelected ? 'bg-amber-500/30 text-amber-200' : 'bg-amber-50 text-amber-800')
                        }`}>
                          {cust.status}
                        </span>
                      </div>

                      <h3 className="text-xs font-semibold mt-1 tracking-tight truncate">
                        {cust.name}
                      </h3>
                      <div className={`text-[11px] mt-0.5 ${isSelected ? 'text-white/80' : 'text-[#737373]'}`}>
                        Fee: {cust.packageName || '৳1,000 / Month'} • {cust.phone}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="lg:col-span-7">
              {selectedCustomer ? (
                <div className="bg-[#FAFAFA] p-5 rounded-xl shadow-border space-y-5">
                  <div className="flex items-center gap-4 border-b border-black/8 pb-4">
                    <img
                      src={selectedCustomer.photoUrl || `https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80`}
                      alt={selectedCustomer.name}
                      className="w-14 h-14 rounded-full object-cover shadow-border"
                    />
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono font-medium text-[#737373] bg-white px-2 py-0.5 rounded shadow-border">
                          {selectedCustomer.customerCode}
                        </span>
                        <span className="text-[10px] uppercase font-semibold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded shadow-border">
                          Active Account
                        </span>
                      </div>
                      <h2 className="text-base font-semibold text-[#171717] mt-1 tracking-tight-headline">
                        {selectedCustomer.name}
                      </h2>
                      <p className="text-xs text-[#737373]">
                        Organization: {selectedCustomer.companyName || selectedCustomer.name}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-xs bg-white p-3.5 rounded-xl shadow-border">
                    <div>Monthly Fee: <span className="font-semibold text-[#171717]">{selectedCustomer.packageName || '৳1,000 / Month'}</span></div>
                    <div>Mobile No: <span className="font-mono text-[#171717]">{selectedCustomer.phone}</span></div>
                    <div>ONU MAC: <span className="font-mono text-[#171717]">{selectedCustomer.onuMac || 'MAC-ID'}</span></div>
                    <div>Comments: <span className="text-[#171717]">{selectedCustomer.comments || 'home'}</span></div>
                    <div>Validity Days: <span className="font-semibold text-emerald-800">{selectedCustomer.dueDays ?? 30} Days</span></div>
                    <div>Assigned Rep: <span className="font-semibold text-[#171717]">{selectedCustomer.assignedEmployeeName}</span></div>
                  </div>

                  <div className="flex items-center gap-2 pt-2">
                    <button
                      onClick={() => openEditModal(selectedCustomer)}
                      className="bg-[#0072F5] hover:bg-[#005bb5] text-white text-xs font-semibold px-4 py-2 rounded-lg shadow-sm flex items-center gap-1.5 cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" /> Edit User Profile
                    </button>
                    <button
                      onClick={() => setActiveDetailDrawer(selectedCustomer)}
                      className="bg-white hover:bg-[#FAFAFA] text-[#171717] text-xs font-medium px-4 py-2 rounded-lg shadow-border flex items-center gap-1.5 cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5 text-[#737373]" /> View Full Statement
                    </button>
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        )}

        {/* Footer info bar */}
        <div className="p-3 bg-[#FAFAFA] border-t border-black/8 text-xs text-[#737373] flex flex-col sm:flex-row items-center justify-between gap-2 no-print">
          <div>
            Showing 1 to {Math.min(filteredCustomers.length, rowsPerPage)} of {filteredCustomers.length} user accounts
          </div>
          <div className="flex items-center gap-2">
            <span>Rows per page:</span>
            <select
              value={rowsPerPage}
              onChange={(e) => setRowsPerPage(Number(e.target.value))}
              className="bg-white text-xs font-medium p-1 rounded shadow-border focus-ring text-[#171717]"
            >
              <option value={10}>10</option>
              <option value={25}>25</option>
              <option value={50}>50</option>
            </select>
          </div>
        </div>
      </div>

      {/* Add / Edit User Form Modal */}
      {isFormModalOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs z-50 flex items-center justify-center p-4 no-print font-sans">
          <div className="bg-white rounded-xl shadow-2xl border border-black/10 w-full max-w-xl overflow-hidden animate-fadeIn">
            <div className="p-4 border-b border-black/8 bg-[#FAFAFA] flex justify-between items-center">
              <h2 className="text-sm font-semibold text-[#171717] tracking-tight-headline">
                {editingCustomer ? `Edit User Profile (${editingCustomer.customerCode})` : 'Register New User Account'}
              </h2>
              <button 
                onClick={() => setIsFormModalOpen(false)} 
                className="w-7 h-7 rounded-lg hover:bg-black/5 text-[#737373] hover:text-[#171717] flex items-center justify-center text-sm"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="p-4 space-y-3 max-h-[80vh] overflow-y-auto">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-[#171717] block mb-1">Full Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Tanvir Ahmed"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-[#FAFAFA] text-xs font-medium p-2 rounded-lg shadow-border text-[#171717] focus-ring"
                  />
                </div>

                <div>
                  <label className="text-xs font-medium text-[#171717] block mb-1">Mobile Phone No *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 01712345678"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full bg-[#FAFAFA] text-xs font-mono p-2 rounded-lg shadow-border text-[#171717] focus-ring"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-[#171717] block mb-1">Monthly Service Fee (মাসিক ফি) *</label>
                  <select
                    value={packageName}
                    onChange={(e) => setPackageName(e.target.value)}
                    className="w-full bg-[#FAFAFA] text-xs font-medium p-2 rounded-lg shadow-border text-[#171717] focus-ring"
                  >
                    <option value="৳500 / Month">৳500 / Month Fee</option>
                    <option value="৳800 / Month">৳800 / Month Fee</option>
                    <option value="৳1,000 / Month">৳1,000 / Month Fee (Standard)</option>
                    <option value="৳1,200 / Month">৳1,200 / Month Fee</option>
                    <option value="৳1,500 / Month">৳1,500 / Month Fee</option>
                    <option value="৳2,000 / Month">৳2,000 / Month Fee</option>
                    <option value="৳2,500 / Month">৳2,500 / Month Fee</option>
                    <option value="৳3,000 / Month">৳3,000 / Month Fee</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-medium text-[#171717] block mb-1">ONU MAC Address</label>
                  <input
                    type="text"
                    placeholder="e.g. 40E11C009B71"
                    value={onuMac}
                    onChange={(e) => setOnuMac(e.target.value)}
                    className="w-full bg-[#FAFAFA] text-xs font-mono p-2 rounded-lg shadow-border text-[#171717] focus-ring"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-xs font-medium text-[#171717] block mb-1">Comments / Tag</label>
                  <input
                    type="text"
                    placeholder="e.g. home, office"
                    value={comments}
                    onChange={(e) => setComments(e.target.value)}
                    className="w-full bg-[#FAFAFA] text-xs font-medium p-2 rounded-lg shadow-border text-[#171717] focus-ring"
                  />
                </div>

                <div>
                  <label className="text-xs font-medium text-[#171717] block mb-1">Validity Days Left</label>
                  <input
                    type="number"
                    value={dueDays}
                    onChange={(e) => setDueDays(Number(e.target.value))}
                    className="w-full bg-[#FAFAFA] text-xs font-mono p-2 rounded-lg shadow-border text-[#171717] focus-ring"
                  />
                </div>

                <div>
                  <label className="text-xs font-medium text-[#171717] block mb-1">Status</label>
                  <select
                    value={customerStatus}
                    onChange={(e) => setCustomerStatus(e.target.value as 'active' | 'inactive')}
                    className="w-full bg-[#FAFAFA] text-xs font-medium p-2 rounded-lg shadow-border text-[#171717] focus-ring"
                  >
                    <option value="active">Active</option>
                    <option value="inactive">Suspended</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-[#171717] block mb-1">Company / Organization</label>
                  <input
                    type="text"
                    placeholder="e.g. Sylhet Supermarket"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    className="w-full bg-[#FAFAFA] text-xs font-medium p-2 rounded-lg shadow-border text-[#171717] focus-ring"
                  />
                </div>

                <div>
                  <label className="text-xs font-medium text-[#171717] block mb-1">Assigned Support Staff</label>
                  <select
                    value={assignedEmployeeId}
                    onChange={(e) => setAssignedEmployeeId(e.target.value)}
                    className="w-full bg-[#FAFAFA] text-xs font-medium p-2 rounded-lg shadow-border text-[#171717] focus-ring"
                  >
                    {employees.map(emp => (
                      <option key={emp.id} value={emp.id}>
                        {emp.name} ({emp.designation})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-medium text-[#171717] block mb-1">Photo / Avatar URL</label>
                <input
                  type="text"
                  placeholder="https://..."
                  value={photoUrl}
                  onChange={(e) => setPhotoUrl(e.target.value)}
                  className="w-full bg-[#FAFAFA] text-xs font-mono p-2 rounded-lg shadow-border text-[#171717] focus-ring"
                />
              </div>

              <div>
                <label className="text-xs font-medium text-[#171717] block mb-1">Notes / Address Details</label>
                <textarea
                  rows={2}
                  placeholder="House / Shop location, route details..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full bg-[#FAFAFA] text-xs font-medium p-2 rounded-lg shadow-border text-[#171717] focus-ring"
                />
              </div>

              <div className="pt-3 border-t border-black/8 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsFormModalOpen(false)}
                  className="px-4 py-1.5 text-xs font-medium text-[#737373] hover:text-[#171717]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-[#0072F5] hover:bg-[#005bb5] text-white text-xs font-medium px-5 py-1.5 rounded-lg shadow-sm cursor-pointer transition-colors"
                >
                  {editingCustomer ? 'Save Changes' : 'Register User'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Quick Bill Collection Modal */}
      {isPaymentModalOpen && paymentCustomer && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs z-50 flex items-center justify-center p-4 no-print font-sans">
          <div className="bg-white rounded-xl shadow-2xl border border-black/10 w-full max-w-md overflow-hidden animate-fadeIn">
            <div className="p-4 border-b border-black/8 bg-[#FAFAFA] flex justify-between items-center">
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono font-semibold bg-white px-2 py-0.5 rounded shadow-border text-[#737373]">
                  {paymentCustomer.customerCode}
                </span>
                <h2 className="text-sm font-semibold text-[#171717]">
                  Collect Monthly Internet Bill
                </h2>
              </div>
              <button onClick={() => setIsPaymentModalOpen(false)} className="text-xs text-[#737373]">✕</button>
            </div>

            <form onSubmit={handleRecordPaymentSubmit} className="p-4 space-y-3">
              <div className="bg-[#FAFAFA] p-3 rounded-xl shadow-border text-xs space-y-1">
                <div className="font-semibold text-[#171717]">{paymentCustomer.name}</div>
                <div className="text-[#737373]">Monthly Fee: {paymentCustomer.packageName || '৳1,000 / Month'} • Mobile: {paymentCustomer.phone}</div>
                <div className="text-[11px] text-emerald-800 font-medium">Current Status: {paymentCustomer.dueDays ?? 30} Days Left</div>
              </div>

              <div>
                <label className="text-xs font-medium text-[#171717] block mb-1">Collection Amount ({currencySymbol}) *</label>
                <input
                  type="number"
                  required
                  value={paymentAmount}
                  onChange={(e) => setPaymentAmount(Number(e.target.value))}
                  className="w-full bg-[#FAFAFA] text-sm font-mono font-semibold p-2 rounded-lg shadow-border text-[#0072F5] focus-ring"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-[#171717] block mb-1">Extend Validity (Days)</label>
                  <input
                    type="number"
                    value={paymentDaysToAdd}
                    onChange={(e) => setPaymentDaysToAdd(Number(e.target.value))}
                    className="w-full bg-[#FAFAFA] text-xs font-mono p-2 rounded-lg shadow-border text-[#171717] focus-ring"
                  />
                </div>

                <div>
                  <label className="text-xs font-medium text-[#171717] block mb-1">Payment Method</label>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value as any)}
                    className="w-full bg-[#FAFAFA] text-xs font-medium p-2 rounded-lg shadow-border text-[#171717] focus-ring"
                  >
                    <option value="bkash">bKash Direct</option>
                    <option value="nagad">Nagad Money</option>
                    <option value="cash">Cash Handover</option>
                    <option value="bank">Bank Transfer</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-medium text-[#171717] block mb-1">Payment Reference / Notes</label>
                <input
                  type="text"
                  value={paymentNote}
                  onChange={(e) => setPaymentNote(e.target.value)}
                  placeholder="TrxID or Cash Receipt No"
                  className="w-full bg-[#FAFAFA] text-xs font-medium p-2 rounded-lg shadow-border text-[#171717] focus-ring"
                />
              </div>

              <div className="pt-3 border-t border-black/8 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsPaymentModalOpen(false)}
                  className="px-4 py-1.5 text-xs text-[#737373] hover:text-[#171717]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-[#0072F5] hover:bg-[#005bb5] text-white text-xs font-medium px-5 py-1.5 rounded-lg shadow-sm cursor-pointer transition-colors"
                >
                  Confirm Collection
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Customer Detail Drawer Modal */}
      {activeDetailDrawer && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs z-50 flex items-center justify-center p-4 no-print font-sans">
          <div className="bg-white rounded-xl shadow-2xl border border-black/10 w-full max-w-2xl overflow-hidden animate-fadeIn">
            <div className="p-4 border-b border-black/8 bg-[#FAFAFA] flex justify-between items-center">
              <div className="flex items-center gap-3">
                <img
                  src={activeDetailDrawer.photoUrl || `https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80`}
                  alt={activeDetailDrawer.name}
                  className="w-10 h-10 rounded-full object-cover shadow-border"
                />
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-semibold bg-white px-2 py-0.5 rounded shadow-border text-[#737373]">
                      {activeDetailDrawer.customerCode}
                    </span>
                    <span className="text-[10px] uppercase font-semibold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded shadow-border">
                      Active Customer
                    </span>
                  </div>
                  <h2 className="text-base font-semibold text-[#171717] mt-0.5 tracking-tight-headline">
                    {activeDetailDrawer.name} ({activeDetailDrawer.companyName || activeDetailDrawer.name})
                  </h2>
                </div>
              </div>
              <button
                onClick={() => setActiveDetailDrawer(null)}
                className="text-xs text-[#737373] hover:text-[#171717] px-2 py-1"
              >
                ✕
              </button>
            </div>

            <div className="p-5 space-y-4 max-h-[80vh] overflow-y-auto">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div className="bg-[#FAFAFA] p-3 rounded-xl shadow-border">
                  <div className="text-[10px] text-[#737373] uppercase font-semibold">Monthly Service Fee</div>
                  <div className="text-sm font-semibold text-[#171717] mt-0.5">{activeDetailDrawer.packageName || '৳1,000 / Month'}</div>
                </div>

                <div className="bg-[#FAFAFA] p-3 rounded-xl shadow-border">
                  <div className="text-[10px] text-[#737373] uppercase font-semibold">ONU MAC Address</div>
                  <div className="text-sm font-mono font-semibold text-[#171717] mt-0.5">{activeDetailDrawer.onuMac || '40E11C009B71'}</div>
                </div>

                <div className="bg-[#FAFAFA] p-3 rounded-xl shadow-border">
                  <div className="text-[10px] text-[#737373] uppercase font-semibold">Mobile Phone</div>
                  <div className="text-sm font-mono font-semibold text-[#171717] mt-0.5">{activeDetailDrawer.phone}</div>
                </div>

                <div className="bg-[#FAFAFA] p-3 rounded-xl shadow-border">
                  <div className="text-[10px] text-[#737373] uppercase font-semibold">Comments</div>
                  <div className="text-xs text-[#171717] mt-0.5">{activeDetailDrawer.comments || 'home'}</div>
                </div>

                <div className="bg-[#FAFAFA] p-3 rounded-xl shadow-border">
                  <div className="text-[10px] text-[#737373] uppercase font-semibold">Validity Due Status</div>
                  <div className="text-xs font-semibold text-emerald-800 mt-0.5">{activeDetailDrawer.dueDays ?? 30} Days Remaining</div>
                </div>

                <div className="bg-[#FAFAFA] p-3 rounded-xl shadow-border">
                  <div className="text-[10px] text-[#737373] uppercase font-semibold">Assigned Executive</div>
                  <div className="text-xs font-semibold text-[#171717] mt-0.5">{activeDetailDrawer.assignedEmployeeName}</div>
                </div>
              </div>

              {/* Payment & Invoice Ledger */}
              <div className="space-y-2">
                <div className="text-xs font-semibold text-[#171717] uppercase tracking-wider">
                  Payment & Invoice Ledger History
                </div>
                <table className="w-full text-left text-xs bg-[#FAFAFA] rounded-xl overflow-hidden shadow-border">
                  <thead className="border-b border-black/8 text-[#737373] font-medium uppercase tracking-wider">
                    <tr>
                      <th className="p-2.5">Invoice #</th>
                      <th className="p-2.5">Date</th>
                      <th className="p-2.5">Service Description</th>
                      <th className="p-2.5 text-right">Amount</th>
                      <th className="p-2.5 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-black/8 text-[#171717]">
                    <tr>
                      <td className="p-2.5 font-mono text-[#0072F5]">INV-2026-0810</td>
                      <td className="p-2.5 font-mono text-[#737373]">2026-08-01</td>
                      <td className="p-2.5">Monthly Fee Collection ({activeDetailDrawer.packageName || '৳1,000 / Month'})</td>
                      <td className="p-2.5 text-right font-mono font-semibold">{currencySymbol}1,000</td>
                      <td className="p-2.5 text-right font-semibold text-emerald-800">Paid</td>
                    </tr>
                    <tr>
                      <td className="p-2.5 font-mono text-[#0072F5]">INV-2026-0710</td>
                      <td className="p-2.5 font-mono text-[#737373]">2026-07-01</td>
                      <td className="p-2.5">Monthly Fee Collection ({activeDetailDrawer.packageName || '৳1,000 / Month'})</td>
                      <td className="p-2.5 text-right font-mono font-semibold">{currencySymbol}1,000</td>
                      <td className="p-2.5 text-right font-semibold text-emerald-800">Paid</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  onClick={() => setActiveDetailDrawer(null)}
                  className="bg-[#0072F5] hover:bg-[#005bb5] text-white text-xs font-semibold px-5 py-1.5 rounded-lg shadow-sm cursor-pointer transition-colors"
                >
                  Close Statement
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
