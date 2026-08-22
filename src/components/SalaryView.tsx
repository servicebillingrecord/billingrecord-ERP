import React, { useState } from 'react';
import { 
  Plus, Search, Trash2, Printer, Download, Eye, Calendar, 
  User, Mail, Phone, MapPin, Building, CreditCard, DollarSign, 
  CheckCircle2, AlertCircle, Sparkles, Filter, RefreshCw, X 
} from 'lucide-react';
import { Employee, SalaryRecord } from '../types';

interface SalaryViewProps {
  employees: Employee[];
  salaries: SalaryRecord[];
  onAddSalary: (salary: Omit<SalaryRecord, 'id' | 'createdAt'>) => void;
  onDeleteSalaries?: (ids: string[]) => void;
  currencySymbol: string;
}

export default function SalaryView({
  employees,
  salaries,
  onAddSalary,
  onDeleteSalaries,
  currencySymbol = '৳'
}: SalaryViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterDate, setFilterDate] = useState<string>('2026-08-09');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [rowsPerPage, setRowsPerPage] = useState<number>(25);

  // Modals
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [historyEmployee, setHistoryEmployee] = useState<Employee | null>(null);

  // Add Salary Form State
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<string>(employees[0]?.id || '');
  const [trnDate, setTrnDate] = useState<string>('2026-08-09');
  const [category, setCategory] = useState<string>('Regular Salary');
  const [paymentType, setPaymentType] = useState<string>('bKash');
  const [sessionMonth, setSessionMonth] = useState<string>('August 2026');
  const [advanceDeduction, setAdvanceDeduction] = useState<number>(0);
  const [bonusAmount, setBonusAmount] = useState<number>(0);
  const [description, setDescription] = useState<string>('');
  const [customAmount, setCustomAmount] = useState<number | ''>('');

  const selectedEmployee = employees.find(e => e.id === selectedEmployeeId) || employees[0];
  const calculatedBase = selectedEmployee ? selectedEmployee.salary : 0;
  const calculatedNet = customAmount !== '' ? Number(customAmount) : Math.max(0, calculatedBase - advanceDeduction + bonusAmount);

  // Filtered Salaries
  const filteredSalaries = salaries.filter(s => {
    const q = searchQuery.toLowerCase().trim();
    const matchesQuery = !q || 
      s.employeeName.toLowerCase().includes(q) || 
      s.employeeCode.toLowerCase().includes(q) || 
      s.category.toLowerCase().includes(q) || 
      s.paymentType.toLowerCase().includes(q) || 
      s.description.toLowerCase().includes(q);
    
    return matchesQuery;
  });

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedIds(filteredSalaries.map(s => s.id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleToggleSelect = (id: string) => {
    setSelectedIds(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const handleDeleteSelected = () => {
    if (selectedIds.length === 0) {
      alert('Please select at least one salary transaction row.');
      return;
    }
    if (confirm(`Are you sure you want to delete ${selectedIds.length} salary transaction record(s)?`)) {
      if (onDeleteSalaries) {
        onDeleteSalaries(selectedIds);
      }
      setSelectedIds([]);
    }
  };

  const handleCreateSalarySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEmployee) return;

    onAddSalary({
      trnDate,
      employeeId: selectedEmployee.id,
      employeeName: selectedEmployee.name,
      employeeCode: selectedEmployee.employeeCode,
      employeeEmail: selectedEmployee.email,
      employeePhone: selectedEmployee.phone,
      category,
      paymentType,
      description: description || sessionMonth,
      baseSalary: calculatedBase,
      advanceSalaryDeduction: advanceDeduction,
      bonusAmount: bonusAmount,
      amount: calculatedNet,
      nextMonthSalary: calculatedBase,
      recordedBy: 'Accounts Lead'
    });

    setIsAddModalOpen(false);
    // Reset form
    setAdvanceDeduction(0);
    setBonusAmount(0);
    setDescription('');
    setCustomAmount('');
  };

  const handlePrint = () => {
    window.print();
  };

  const handleExportCSV = () => {
    if (salaries.length === 0) {
      alert('No salary data to export.');
      return;
    }
    const headers = ['Trn Date', 'Employee Code', 'Employee Name', 'Category', 'Payment Type', 'Description', 'Amount'];
    const csvRows = salaries.map(s => [
      s.trnDate,
      s.employeeCode,
      `"${s.employeeName}"`,
      `"${s.category}"`,
      `"${s.paymentType}"`,
      `"${s.description}"`,
      s.amount
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...csvRows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Salary_Ledger_${filterDate}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Calculate history for selected history employee
  const employeeSalaryHistory = historyEmployee 
    ? salaries.filter(s => s.employeeId === historyEmployee.id || s.employeeName.toLowerCase() === historyEmployee.name.toLowerCase())
    : [];

  const totalDisbursedForEmployee = employeeSalaryHistory.reduce((sum, s) => sum + s.amount, 0);
  const latestTransaction = employeeSalaryHistory[0];

  return (
    <div className="space-y-6 font-sans">
      {/* Top Header Row */}
      <div className="bg-white p-4 rounded-xl shadow-border flex flex-col md:flex-row items-start md:items-center justify-between gap-3 no-print">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="bg-[#0072F5] hover:bg-[#005bb5] text-white text-xs font-semibold px-4 py-2 rounded-lg shadow-sm flex items-center gap-1.5 cursor-pointer transition-colors focus-ring"
          >
            <Plus className="w-4 h-4" /> Add Salary
          </button>
          <div className="text-xs font-medium text-[#737373] hidden sm:block">
            Disburse employee payroll, advance payments & bonuses
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={handlePrint}
            className="bg-[#FAFAFA] hover:bg-[#F0F0F0] text-[#171717] text-xs font-medium px-3 py-1.5 rounded-lg shadow-border flex items-center gap-1.5 cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5 text-[#737373]" /> Print
          </button>
          <button
            onClick={handleExportCSV}
            className="bg-[#FAFAFA] hover:bg-[#F0F0F0] text-[#171717] text-xs font-medium px-3 py-1.5 rounded-lg shadow-border flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-[#737373]" /> CSV Export
          </button>
        </div>
      </div>

      {/* Main Salary Table Container (Matching Image 1) */}
      <div className="bg-white rounded-xl shadow-border overflow-hidden">
        {/* Table Controls & Filter Bar */}
        <div className="p-3 border-b border-black/8 bg-[#FAFAFA] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 no-print">
          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={handleDeleteSelected}
              disabled={selectedIds.length === 0}
              className={`text-xs font-medium px-3 py-1.5 rounded-lg flex items-center gap-1.5 cursor-pointer transition-colors ${
                selectedIds.length > 0
                  ? 'bg-red-500 text-white hover:bg-red-600 shadow-sm'
                  : 'bg-black/5 text-[#737373] cursor-not-allowed opacity-60'
              }`}
            >
              <Trash2 className="w-3.5 h-3.5" /> Delete {selectedIds.length > 0 ? `(${selectedIds.length})` : ''}
            </button>

            <div className="relative">
              <input
                type="date"
                value={filterDate}
                onChange={(e) => setFilterDate(e.target.value)}
                className="bg-white text-xs font-mono p-1.5 rounded-lg shadow-border text-[#171717] focus-ring"
              />
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap justify-end">
            <div className="relative flex-1 sm:w-52">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search staff, code, session..."
                className="w-full bg-white text-xs font-medium p-1.5 pl-7 rounded-lg shadow-border text-[#171717] focus-ring"
              />
              <Search className="w-3.5 h-3.5 text-[#737373] absolute left-2 top-2" />
            </div>

            <div className="flex items-center gap-1 text-xs text-[#737373] font-medium">
              <span>Show</span>
              <select
                value={rowsPerPage}
                onChange={(e) => setRowsPerPage(Number(e.target.value))}
                className="bg-white text-xs font-medium p-1.5 rounded-lg shadow-border text-[#171717] focus-ring"
              >
                <option value={10}>10</option>
                <option value={25}>25</option>
                <option value={50}>50</option>
              </select>
              <span>rows</span>
            </div>
          </div>
        </div>

        {/* Salary Ledger Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#EAEAEA] text-[#4D4D4D] font-medium border-b border-black/8 select-none">
              <tr>
                <th className="p-3 w-8 text-center">
                  <input
                    type="checkbox"
                    onChange={handleSelectAll}
                    checked={selectedIds.length > 0 && selectedIds.length === filteredSalaries.length}
                    className="rounded border-black/20 text-[#0072F5] focus:ring-[#0072F5]"
                  />
                </th>
                <th className="p-3">Trn Date</th>
                <th className="p-3">Employee</th>
                <th className="p-3">Category</th>
                <th className="p-3">Payment Type</th>
                <th className="p-3">Description</th>
                <th className="p-3 text-right">Amount</th>
                <th className="p-3 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/8 text-[#171717]">
              {filteredSalaries.length > 0 ? (
                filteredSalaries.slice(0, rowsPerPage).map(sal => {
                  const isSelected = selectedIds.includes(sal.id);
                  const empObj = employees.find(e => e.id === sal.employeeId || e.name.toLowerCase() === sal.employeeName.toLowerCase());

                  return (
                    <tr 
                      key={sal.id} 
                      className={`hover:bg-[#FAFAFA] transition-colors ${isSelected ? 'bg-blue-50/40' : ''}`}
                    >
                      <td className="p-3 text-center">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => handleToggleSelect(sal.id)}
                          className="rounded border-black/20 text-[#0072F5] focus:ring-[#0072F5]"
                        />
                      </td>
                      <td className="p-3 font-mono font-medium text-[#737373]">
                        {sal.trnDate}
                      </td>
                      <td className="p-3">
                        <div className="flex items-center gap-2">
                          <img
                            src={empObj?.photoUrl || `https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=80&auto=format&fit=crop&q=80`}
                            alt={sal.employeeName}
                            className="w-7 h-7 rounded-full object-cover shadow-border flex-shrink-0"
                          />
                          <div>
                            <div className="font-semibold text-[#171717]">{sal.employeeName}</div>
                            <div className="text-[10px] text-[#737373] font-mono">{sal.employeeCode}</div>
                          </div>
                        </div>
                      </td>
                      <td className="p-3">
                        <span className={`text-[10px] font-semibold px-2 py-0.5 rounded shadow-border inline-block ${
                          sal.category.includes('Advance')
                            ? 'bg-amber-50 text-amber-800'
                            : sal.category.includes('Bonus')
                            ? 'bg-purple-50 text-purple-800'
                            : 'bg-emerald-50 text-emerald-800'
                        }`}>
                          {sal.category}
                        </span>
                      </td>
                      <td className="p-3 font-medium text-[#4D4D4D]">
                        <span className="bg-[#FAFAFA] px-2 py-0.5 rounded shadow-border text-[11px]">
                          {sal.paymentType}
                        </span>
                      </td>
                      <td className="p-3 text-[#737373] max-w-xs truncate" title={sal.description}>
                        {sal.description}
                      </td>
                      <td className="p-3 text-right font-mono font-semibold text-[#171717]">
                        {currencySymbol}{sal.amount.toLocaleString()}
                      </td>
                      <td className="p-3 text-center">
                        <button
                          onClick={() => setHistoryEmployee(empObj || {
                            id: sal.employeeId,
                            employeeCode: sal.employeeCode,
                            name: sal.employeeName,
                            designation: 'Staff',
                            department: 'Support',
                            phone: sal.employeePhone || 'N/A',
                            email: sal.employeeEmail || 'N/A',
                            joiningDate: '2026-01-01',
                            salary: sal.baseSalary || sal.amount,
                            status: 'active'
                          })}
                          title="View Payment History"
                          className="bg-[#0072F5]/10 hover:bg-[#0072F5] text-[#0072F5] hover:text-white px-2.5 py-1 rounded text-xs font-medium cursor-pointer transition-colors shadow-border inline-flex items-center gap-1"
                        >
                          <Eye className="w-3 h-3" /> History
                        </button>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-xs text-[#737373]">
                    No salary transactions found. Click "+ Add Salary" above to disburse salary.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Footer info bar */}
        <div className="p-3 bg-[#FAFAFA] border-t border-black/8 text-xs text-[#737373] flex items-center justify-between">
          <div>
            Showing 1 to {Math.min(filteredSalaries.length, rowsPerPage)} of {filteredSalaries.length} transactions
          </div>
          <div className="font-mono font-medium text-[#171717]">
            Total Disbursed: <span className="font-semibold text-[#0072F5]">{currencySymbol}{filteredSalaries.reduce((a, b) => a + b.amount, 0).toLocaleString()}</span>
          </div>
        </div>
      </div>

      {/* Staff Cards Grid Section (Directly inspired by Image 1) */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-[#171717] tracking-tight-headline uppercase">
            Employee Payroll Cards ({employees.length})
          </h2>
          <span className="text-xs text-[#737373]">
            Click "History" on any employee card to view full salary ledger
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {employees.map(emp => {
            const empSalaries = salaries.filter(s => s.employeeId === emp.id || s.employeeName.toLowerCase() === emp.name.toLowerCase());
            const totalPaid = empSalaries.reduce((sum, s) => sum + s.amount, 0);

            return (
              <div 
                key={emp.id}
                className="bg-white p-4 rounded-xl shadow-border flex flex-col items-center text-center hover:shadow-md transition-all group"
              >
                <div className="relative mb-3">
                  <img
                    src={emp.photoUrl || `https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80`}
                    alt={emp.name}
                    className="w-20 h-20 rounded-full object-cover shadow-border border-2 border-white ring-2 ring-[#0072F5]/20 group-hover:ring-[#0072F5]"
                  />
                  <span className="absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full bg-emerald-500 border-2 border-white" title="Active Staff" />
                </div>

                <h3 className="text-xs font-semibold text-[#171717] tracking-tight truncate w-full">
                  {emp.name}
                </h3>
                <div className="text-[11px] text-[#737373] truncate w-full mt-0.5 font-mono">
                  {emp.email}
                </div>
                <div className="text-[11px] text-[#737373] font-mono mt-0.5">
                  {emp.phone}
                </div>

                <div className="mt-2 text-[10px] font-mono font-medium text-[#4D4D4D] bg-[#FAFAFA] px-2 py-0.5 rounded shadow-border w-full truncate">
                  Salary: {currencySymbol}{emp.salary.toLocaleString()}
                </div>

                <button
                  onClick={() => setHistoryEmployee(emp)}
                  className="mt-3 w-full bg-[#38bdf8] hover:bg-[#0284c7] text-white text-xs font-semibold py-1.5 px-3 rounded-lg shadow-sm transition-colors cursor-pointer flex items-center justify-center gap-1"
                >
                  History
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Employee Salary History Modal (Directly inspired by Image 2) */}
      {historyEmployee && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs z-50 flex items-center justify-center p-4 no-print font-sans">
          <div className="bg-white rounded-xl shadow-2xl border border-black/10 w-full max-w-3xl overflow-hidden animate-fadeIn">
            {/* Modal Header */}
            <div className="p-4 border-b border-black/8 bg-[#FAFAFA] flex justify-between items-center">
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono font-semibold bg-white px-2 py-0.5 rounded shadow-border text-[#737373]">
                  {historyEmployee.employeeCode}
                </span>
                <h2 className="text-base font-semibold text-[#171717] tracking-tight-headline">
                  Employee Payment History & Statement
                </h2>
              </div>
              <button 
                onClick={() => setHistoryEmployee(null)}
                className="w-7 h-7 rounded-lg hover:bg-black/5 text-[#737373] hover:text-[#171717] flex items-center justify-center text-sm"
              >
                ✕
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-5 grid grid-cols-1 md:grid-cols-12 gap-6 max-h-[80vh] overflow-y-auto">
              {/* Left Column: Staff Info Card */}
              <div className="md:col-span-5 space-y-3 bg-[#FAFAFA] p-4 rounded-xl shadow-border text-xs">
                <div className="flex flex-col items-center text-center border-b border-black/8 pb-3">
                  <img
                    src={historyEmployee.photoUrl || `https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80`}
                    alt={historyEmployee.name}
                    className="w-20 h-20 rounded-full object-cover shadow-border mb-2"
                  />
                  <h3 className="font-semibold text-sm text-[#171717]">{historyEmployee.name}</h3>
                  <div className="text-[11px] text-[#737373]">{historyEmployee.designation}</div>
                </div>

                <div className="space-y-2 text-[#4D4D4D]">
                  <div className="flex items-center gap-2">
                    <Mail className="w-3.5 h-3.5 text-[#737373] flex-shrink-0" />
                    <span className="font-mono text-[11px] truncate">{historyEmployee.email}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Phone className="w-3.5 h-3.5 text-[#737373] flex-shrink-0" />
                    <span className="font-mono text-[11px]">{historyEmployee.phone}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5 text-[#737373] flex-shrink-0" />
                    <span>Address: {historyEmployee.address || 'Sylhet tv gate'}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Building className="w-3.5 h-3.5 text-[#737373] flex-shrink-0" />
                    <span>Village: {historyEmployee.village || 'TV Gate'}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar className="w-3.5 h-3.5 text-[#737373] flex-shrink-0" />
                    <span>Joined Date: {historyEmployee.joiningDate}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <User className="w-3.5 h-3.5 text-[#737373] flex-shrink-0" />
                    <span>Position: {historyEmployee.department} ({historyEmployee.designation})</span>
                  </div>
                  <div className="flex items-center gap-2 font-semibold text-[#171717]">
                    <DollarSign className="w-3.5 h-3.5 text-[#0072F5] flex-shrink-0" />
                    <span>Contract Salary: {currencySymbol}{historyEmployee.salary.toLocaleString()}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CreditCard className="w-3.5 h-3.5 text-[#737373] flex-shrink-0" />
                    <span>N.I.D: {historyEmployee.nid || 'n/a'}</span>
                  </div>
                </div>
              </div>

              {/* Right Column: Payment Ledger & Financial Breakdown */}
              <div className="md:col-span-7 space-y-4">
                <h3 className="text-sm font-semibold text-[#171717] tracking-tight">
                  Payment History Ledger
                </h3>

                {/* Ledger Table */}
                <div className="border border-black/8 rounded-lg overflow-hidden text-xs">
                  <table className="w-full text-left">
                    <thead className="bg-[#0072F5] text-white font-medium">
                      <tr>
                        <th className="p-2">Date</th>
                        <th className="p-2">Transaction</th>
                        <th className="p-2">Session</th>
                        <th className="p-2 text-right">Amount</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-black/8 text-[#171717]">
                      {employeeSalaryHistory.length > 0 ? (
                        employeeSalaryHistory.map(s => (
                          <tr key={s.id} className="hover:bg-[#FAFAFA]">
                            <td className="p-2 font-mono text-[#737373]">{s.trnDate}</td>
                            <td className="p-2 font-medium">{s.category}</td>
                            <td className="p-2 text-[#737373]">{s.description}</td>
                            <td className="p-2 text-right font-mono font-semibold">{s.amount.toLocaleString()}</td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={4} className="p-4 text-center text-[#737373]">
                            No previous salary disbursements recorded for this employee.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>

                {/* Calculation Summary Box (Matching Image 2) */}
                <div className="bg-[#FAFAFA] p-3.5 rounded-xl shadow-border space-y-2 text-xs">
                  <div className="flex justify-between items-center text-[#4D4D4D]">
                    <span>Advance Salary</span>
                    <span className="font-mono">{currencySymbol}{(latestTransaction?.advanceSalaryDeduction || 0).toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between items-center text-[#4D4D4D]">
                    <span>Regular Salary</span>
                    <span className="font-mono">{currencySymbol}{(totalDisbursedForEmployee || historyEmployee.salary).toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between items-center pt-1 border-t border-black/8 font-semibold text-[#171717]">
                    <span>Subtotal</span>
                    <span className="font-mono">{currencySymbol}{(totalDisbursedForEmployee || historyEmployee.salary).toLocaleString()}</span>
                  </div>

                  {/* Bonus Highlight Pill */}
                  <div className="my-2">
                    <span className="bg-amber-500 text-white font-semibold text-xs px-3 py-1 rounded inline-block shadow-sm">
                      Bonus {currencySymbol} {(latestTransaction?.bonusAmount || 0).toLocaleString()}
                    </span>
                  </div>

                  <div className="flex justify-between items-center pt-2 border-t border-black/8 font-semibold text-[#171717]">
                    <span>Total Payable Salary</span>
                    <span className="font-mono text-sm text-[#0072F5]">{currencySymbol}{(totalDisbursedForEmployee || historyEmployee.salary).toLocaleString()}</span>
                  </div>

                  <div className="flex justify-between items-center text-[#737373]">
                    <span>Next Month Salary</span>
                    <span className="font-mono">{currencySymbol}{historyEmployee.salary.toLocaleString()}</span>
                  </div>

                  <div className="flex justify-between items-center text-[#737373]">
                    <span>Employee Salary</span>
                    <span className="font-mono">{currencySymbol}{historyEmployee.salary.toLocaleString()}</span>
                  </div>
                </div>

                {/* Close Button */}
                <div className="pt-2 flex justify-end">
                  <button
                    onClick={() => setHistoryEmployee(null)}
                    className="bg-[#0072F5] hover:bg-[#005bb5] text-white text-xs font-semibold px-6 py-2 rounded-lg shadow-sm cursor-pointer transition-colors"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Salary Disbursal Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs z-50 flex items-center justify-center p-4 no-print font-sans">
          <div className="bg-white rounded-xl shadow-2xl border border-black/10 w-full max-w-lg overflow-hidden">
            <div className="p-4 border-b border-black/8 bg-[#FAFAFA] flex justify-between items-center">
              <h2 className="text-sm font-semibold text-[#171717]">
                Record / Disburse Salary Payment
              </h2>
              <button onClick={() => setIsAddModalOpen(false)} className="text-xs text-[#737373]">✕</button>
            </div>

            <form onSubmit={handleCreateSalarySubmit} className="p-4 space-y-3 max-h-[80vh] overflow-y-auto">
              <div>
                <label className="text-xs font-medium text-[#171717] block mb-1">Select Employee *</label>
                <select
                  value={selectedEmployeeId}
                  onChange={(e) => setSelectedEmployeeId(e.target.value)}
                  className="w-full bg-[#FAFAFA] text-xs font-medium p-2 rounded shadow-border focus-ring text-[#171717]"
                >
                  {employees.map(emp => (
                    <option key={emp.id} value={emp.id}>
                      {emp.name} ({emp.employeeCode} - {emp.department}) — {currencySymbol}{emp.salary.toLocaleString()}/mo
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-[#171717] block mb-1">Transaction Date *</label>
                  <input
                    type="date"
                    required
                    value={trnDate}
                    onChange={(e) => setTrnDate(e.target.value)}
                    className="w-full bg-[#FAFAFA] text-xs font-mono p-2 rounded shadow-border focus-ring text-[#171717]"
                  />
                </div>

                <div>
                  <label className="text-xs font-medium text-[#171717] block mb-1">Session / Month *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. August 2026"
                    value={sessionMonth}
                    onChange={(e) => setSessionMonth(e.target.value)}
                    className="w-full bg-[#FAFAFA] text-xs font-medium p-2 rounded shadow-border focus-ring text-[#171717]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-[#171717] block mb-1">Salary Category *</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full bg-[#FAFAFA] text-xs font-medium p-2 rounded shadow-border focus-ring text-[#171717]"
                  >
                    <option value="Regular Salary">Regular Monthly Salary</option>
                    <option value="Advance Salary">Advance Salary Disbursal</option>
                    <option value="Bonus & Incentive">Bonus & Sales Incentive</option>
                    <option value="Overtime Allowance">Overtime Allowance</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-medium text-[#171717] block mb-1">Payment Method *</label>
                  <select
                    value={paymentType}
                    onChange={(e) => setPaymentType(e.target.value)}
                    className="w-full bg-[#FAFAFA] text-xs font-medium p-2 rounded shadow-border focus-ring text-[#171717]"
                  >
                    <option value="bKash">bKash Mobile Money</option>
                    <option value="Nagad">Nagad Direct</option>
                    <option value="Bank Transfer">Bank Transfer (DBBL / EBL)</option>
                    <option value="Cash">Cash Handover</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3 bg-[#FAFAFA] p-3 rounded-xl shadow-border">
                <div>
                  <label className="text-[10px] uppercase font-semibold text-[#737373] block mb-0.5">Contract Base</label>
                  <div className="text-xs font-mono font-semibold text-[#171717]">
                    {currencySymbol}{calculatedBase.toLocaleString()}
                  </div>
                </div>

                <div>
                  <label className="text-[10px] uppercase font-semibold text-[#737373] block mb-0.5">Advance Deduct</label>
                  <input
                    type="number"
                    value={advanceDeduction}
                    onChange={(e) => setAdvanceDeduction(Number(e.target.value))}
                    className="w-full bg-white text-xs font-mono p-1 rounded shadow-border focus-ring text-[#171717]"
                  />
                </div>

                <div>
                  <label className="text-[10px] uppercase font-semibold text-[#737373] block mb-0.5">Bonus Add</label>
                  <input
                    type="number"
                    value={bonusAmount}
                    onChange={(e) => setBonusAmount(Number(e.target.value))}
                    className="w-full bg-white text-xs font-mono p-1 rounded shadow-border focus-ring text-[#171717]"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-medium text-[#171717] block mb-1">Net Disbursed Amount ({currencySymbol}) *</label>
                <input
                  type="number"
                  required
                  placeholder={`Default: ${calculatedNet}`}
                  value={customAmount}
                  onChange={(e) => setCustomAmount(e.target.value === '' ? '' : Number(e.target.value))}
                  className="w-full bg-[#FAFAFA] text-xs font-mono font-semibold p-2 rounded shadow-border focus-ring text-[#0072F5]"
                />
                <span className="text-[10px] text-[#737373] mt-0.5 block">
                  Calculated Net: {currencySymbol}{calculatedNet.toLocaleString()}
                </span>
              </div>

              <div>
                <label className="text-xs font-medium text-[#171717] block mb-1">Description / Notes</label>
                <input
                  type="text"
                  placeholder="e.g. August 2026 salary via bKash TrxID 8X92M10"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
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
                  className="bg-[#0072F5] hover:bg-[#005bb5] text-white text-xs font-medium px-4 py-1.5 rounded shadow-border cursor-pointer transition-colors"
                >
                  Confirm Disbursal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
