import React, { useState } from 'react';
import { UserCheck, Plus, Search, Mail, Phone, Calendar, DollarSign, Users, History, FileText, ArrowUpRight, ArrowDownRight, CreditCard } from 'lucide-react';
import { Employee, Department } from '../types';

interface TeamViewProps {
  employees: Employee[];
  onAddEmployee: (emp: Omit<Employee, 'id' | 'employeeCode'>) => void;
  currencySymbol: string;
}

export default function TeamView({ employees, onAddEmployee, currencySymbol }: TeamViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedEmployeeForHistory, setSelectedEmployeeForHistory] = useState<Employee | null>(null);

  // Salary adjustments state for the history modal
  const [bonusAmount, setBonusAmount] = useState<number>(0);
  const [advanceAmount, setAdvanceAmount] = useState<number>(0);
  const [advanceDeduction, setAdvanceDeduction] = useState<number>(0);
  const [salaryNote, setSalaryNote] = useState('');

  // Form
  const [name, setName] = useState('');
  const [designation, setDesignation] = useState('');
  const [department, setDepartment] = useState<Department>('Sales');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [salary, setSalary] = useState<number>(35000);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name) return;
    onAddEmployee({
      name,
      designation,
      department,
      phone,
      email,
      joiningDate: new Date().toISOString().split('T')[0],
      salary,
      status: 'active'
    });
    setIsAddModalOpen(false);
    setName('');
    setDesignation('');
  };

  const filtered = employees.filter(e => {
    const q = searchQuery.toLowerCase().trim();
    return !q || 
      e.name.toLowerCase().includes(q) || 
      e.department.toLowerCase().includes(q) || 
      e.employeeCode.toLowerCase().includes(q);
  });

  return (
    <div className="space-y-6 font-sans">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-[#171717] tracking-tight-display">
            Team & Staff Directory
          </h1>
          <p className="text-xs text-[#737373]">
            Manage POS company sales executives, support engineers, developers, and accountants with salary payroll history.
          </p>
        </div>
        <button
          onClick={() => setIsAddModalOpen(true)}
          className="bg-[#171717] hover:bg-[#000000] text-white text-xs font-medium py-2 px-3.5 rounded-lg shadow-border flex items-center gap-1.5 transition-colors cursor-pointer self-start"
        >
          <Plus className="w-4 h-4" /> Add Team Member
        </button>
      </div>

      {/* Search Bar */}
      <div className="bg-white p-3 rounded-xl shadow-border flex items-center gap-2">
        <Search className="w-3.5 h-3.5 text-[#737373]" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search staff by name, code, or department..."
          className="w-full bg-transparent text-xs font-medium focus:outline-none text-[#171717] placeholder:text-[#737373]"
        />
      </div>

      {/* Staff Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map(emp => (
          <div key={emp.id} className="bg-white p-4 rounded-xl shadow-border space-y-3 flex flex-col justify-between">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono font-semibold text-[#737373] bg-[#FAFAFA] px-2 py-0.5 rounded shadow-border">
                  {emp.employeeCode}
                </span>
                <span className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded bg-emerald-50 text-emerald-800">
                  {emp.department}
                </span>
              </div>

              <div>
                <h3 className="text-sm font-semibold text-[#171717] tracking-tight">
                  {emp.name}
                </h3>
                <p className="text-xs text-[#737373] mt-0.5">
                  {emp.designation}
                </p>
              </div>

              <div className="text-[11px] text-[#737373] space-y-1 bg-[#FAFAFA] p-2.5 rounded-lg shadow-border">
                <div>Phone: <span className="font-mono text-[#171717] font-medium">{emp.phone}</span></div>
                <div>Email: <span className="text-[#171717]">{emp.email}</span></div>
                <div>Joined: <span className="font-mono text-[#171717]">{emp.joiningDate}</span></div>
              </div>
            </div>

            <div className="pt-3 border-t border-black/8 text-[11px] text-[#737373] flex items-center justify-between">
              <div>
                <div>Monthly Salary:</div>
                <div className="font-mono font-semibold text-[#171717] text-xs">{currencySymbol}{emp.salary.toLocaleString()}</div>
              </div>

              <button
                onClick={() => {
                  setSelectedEmployeeForHistory(emp);
                  setBonusAmount(0);
                  setAdvanceAmount(0);
                  setAdvanceDeduction(0);
                  setSalaryNote('');
                }}
                className="bg-[#FAFAFA] hover:bg-[#F0F0F0] text-[#171717] text-xs font-medium px-2.5 py-1.5 rounded-lg shadow-border flex items-center gap-1 cursor-pointer"
              >
                <History className="w-3.5 h-3.5 text-[#0072F5]" /> Salary & History
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Employee Salary & History Modal */}
      {selectedEmployeeForHistory && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs z-50 flex items-center justify-center p-4 no-print font-sans">
          <div className="bg-white rounded-xl shadow-2xl border border-black/10 w-full max-w-2xl overflow-hidden">
            <div className="p-4 border-b border-black/8 bg-[#FAFAFA] flex justify-between items-center">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-mono bg-white px-2 py-0.5 rounded shadow-border text-[#737373]">
                    {selectedEmployeeForHistory.employeeCode}
                  </span>
                  <span className="text-[10px] font-semibold uppercase bg-emerald-50 text-emerald-800 px-2 py-0.5 rounded">
                    {selectedEmployeeForHistory.department}
                  </span>
                </div>
                <h2 className="text-base font-semibold text-[#171717] mt-1">
                  Salary & Payroll History - {selectedEmployeeForHistory.name}
                </h2>
                <p className="text-xs text-[#737373]">{selectedEmployeeForHistory.designation} • Joined: {selectedEmployeeForHistory.joiningDate}</p>
              </div>
              <button
                onClick={() => setSelectedEmployeeForHistory(null)}
                className="text-xs text-[#737373] hover:text-[#171717] px-2 py-1"
              >
                ✕
              </button>
            </div>

            <div className="p-5 space-y-5 max-h-[80vh] overflow-y-auto">
              {/* Payroll Calculation Metrics */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div className="bg-[#FAFAFA] p-3 rounded-xl shadow-border">
                  <div className="text-[10px] text-[#737373] uppercase font-semibold">Regular Base Salary</div>
                  <div className="text-sm font-semibold font-mono text-[#171717] mt-0.5">
                    {currencySymbol}{selectedEmployeeForHistory.salary.toLocaleString()}
                  </div>
                  <div className="text-[10px] text-[#737373]">Per month contract</div>
                </div>

                <div className="bg-[#FAFAFA] p-3 rounded-xl shadow-border">
                  <div className="text-[10px] text-[#737373] uppercase font-semibold">Advance Salary Paid</div>
                  <div className="text-sm font-semibold font-mono text-amber-700 mt-0.5">
                    {currencySymbol}{advanceAmount.toLocaleString()}
                  </div>
                  <div className="text-[10px] text-[#737373]">Advance drawn this month</div>
                </div>

                <div className="bg-[#FAFAFA] p-3 rounded-xl shadow-border">
                  <div className="text-[10px] text-[#737373] uppercase font-semibold">Performance Bonus</div>
                  <div className="text-sm font-semibold font-mono text-emerald-700 mt-0.5">
                    {currencySymbol}{bonusAmount.toLocaleString()}
                  </div>
                  <div className="text-[10px] text-[#737373]">Sales target incentive</div>
                </div>

                <div className="bg-[#FAFAFA] p-3 rounded-xl shadow-border">
                  <div className="text-[10px] text-[#737373] uppercase font-semibold">Subtotal Earnings</div>
                  <div className="text-sm font-semibold font-mono text-[#171717] mt-0.5">
                    {currencySymbol}{(selectedEmployeeForHistory.salary + bonusAmount).toLocaleString()}
                  </div>
                  <div className="text-[10px] text-[#737373]">Base + Bonus</div>
                </div>

                <div className="bg-[#171717] text-white p-3 rounded-xl shadow-border">
                  <div className="text-[10px] text-white/70 uppercase font-semibold">Net Total Payable Salary</div>
                  <div className="text-sm font-semibold font-mono text-emerald-400 mt-0.5">
                    {currencySymbol}{Math.max(0, (selectedEmployeeForHistory.salary + bonusAmount - advanceAmount)).toLocaleString()}
                  </div>
                  <div className="text-[10px] text-white/60">Disbursable payout</div>
                </div>

                <div className="bg-[#FAFAFA] p-3 rounded-xl shadow-border">
                  <div className="text-[10px] text-[#737373] uppercase font-semibold">Next Month Est. Salary</div>
                  <div className="text-sm font-semibold font-mono text-[#171717] mt-0.5">
                    {currencySymbol}{selectedEmployeeForHistory.salary.toLocaleString()}
                  </div>
                  <div className="text-[10px] text-[#737373]">Standard next cycle</div>
                </div>
              </div>

              {/* Adjustments Form */}
              <div className="bg-[#FAFAFA] p-4 rounded-xl shadow-border space-y-3">
                <div className="text-xs font-semibold text-[#171717] uppercase tracking-wider">
                  Calculate Current Month Disbursable Salary
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-medium text-[#171717] block mb-1">Incentive / Bonus ({currencySymbol})</label>
                    <input
                      type="number"
                      value={bonusAmount}
                      onChange={(e) => setBonusAmount(Number(e.target.value))}
                      className="w-full bg-white text-xs font-medium p-2 rounded shadow-border focus-ring text-[#171717]"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-[#171717] block mb-1">Advance Deducted ({currencySymbol})</label>
                    <input
                      type="number"
                      value={advanceAmount}
                      onChange={(e) => setAdvanceAmount(Number(e.target.value))}
                      className="w-full bg-white text-xs font-medium p-2 rounded shadow-border focus-ring text-[#171717]"
                    />
                  </div>
                </div>
                <div>
                  <label className="text-xs font-medium text-[#171717] block mb-1">Disbursement Remarks / Notes</label>
                  <input
                    type="text"
                    value={salaryNote}
                    onChange={(e) => setSalaryNote(e.target.value)}
                    placeholder="e.g. Disbursed via Bank Transfer for August 2026"
                    className="w-full bg-white text-xs font-medium p-2 rounded shadow-border focus-ring text-[#171717]"
                  />
                </div>
              </div>

              {/* Payroll Salary History Ledger */}
              <div className="space-y-2">
                <div className="text-xs font-semibold text-[#171717] uppercase tracking-wider">
                  Past Disbursement & Advance History Logs
                </div>
                <table className="w-full text-left text-xs bg-[#FAFAFA] rounded-xl overflow-hidden shadow-border">
                  <thead className="border-b border-black/8 text-[#737373] font-medium uppercase tracking-wider">
                    <tr>
                      <th className="p-2.5">Month / Date</th>
                      <th className="p-2.5">Type</th>
                      <th className="p-2.5">Base</th>
                      <th className="p-2.5">Bonus</th>
                      <th className="p-2.5">Advance</th>
                      <th className="p-2.5 text-right">Net Paid</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-black/8 text-[#171717]">
                    <tr>
                      <td className="p-2.5 font-mono text-[#737373]">2026-07-31</td>
                      <td className="p-2.5 font-semibold text-[#171717]">July Monthly Salary</td>
                      <td className="p-2.5 font-mono">{currencySymbol}{selectedEmployeeForHistory.salary.toLocaleString()}</td>
                      <td className="p-2.5 font-mono text-emerald-700">{currencySymbol}2,500</td>
                      <td className="p-2.5 font-mono text-amber-700">{currencySymbol}0</td>
                      <td className="p-2.5 text-right font-mono font-semibold text-emerald-800">
                        {currencySymbol}{(selectedEmployeeForHistory.salary + 2500).toLocaleString()}
                      </td>
                    </tr>
                    <tr>
                      <td className="p-2.5 font-mono text-[#737373]">2026-06-30</td>
                      <td className="p-2.5 font-semibold text-[#171717]">June Monthly Salary</td>
                      <td className="p-2.5 font-mono">{currencySymbol}{selectedEmployeeForHistory.salary.toLocaleString()}</td>
                      <td className="p-2.5 font-mono text-emerald-700">{currencySymbol}0</td>
                      <td className="p-2.5 font-mono text-amber-700">{currencySymbol}5,000</td>
                      <td className="p-2.5 text-right font-mono font-semibold text-emerald-800">
                        {currencySymbol}{(selectedEmployeeForHistory.salary - 5000).toLocaleString()}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="pt-3 border-t border-black/8 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedEmployeeForHistory(null)}
                  className="px-3.5 py-1.5 text-xs font-medium text-[#737373] hover:text-[#171717] cursor-pointer"
                >
                  Close History
                </button>
                <button
                  type="button"
                  onClick={() => {
                    alert(`Disbursed salary payout of ${currencySymbol}${Math.max(0, (selectedEmployeeForHistory.salary + bonusAmount - advanceAmount)).toLocaleString()} logged for ${selectedEmployeeForHistory.name}!`);
                    setSelectedEmployeeForHistory(null);
                  }}
                  className="bg-[#171717] hover:bg-[#000000] text-white text-xs font-medium px-4 py-1.5 rounded-lg shadow-border cursor-pointer"
                >
                  Disburse & Save Voucher
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Staff Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs z-50 flex items-center justify-center p-4 no-print">
          <div className="bg-white rounded-xl shadow-2xl border border-black/10 w-full max-w-md overflow-hidden font-sans">
            <div className="p-4 border-b border-black/8 bg-[#FAFAFA]">
              <h2 className="text-sm font-semibold text-[#171717]">Add Employee / Staff Member</h2>
            </div>
            <form onSubmit={handleCreate} className="p-4 space-y-3">
              <div>
                <label className="text-xs font-medium text-[#171717] block mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Kamrul Hasan"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-[#FAFAFA] text-xs font-medium p-2 rounded shadow-border focus-ring text-[#171717]"
                />
              </div>

              <div>
                <label className="text-xs font-medium text-[#171717] block mb-1">Designation Title</label>
                <input
                  type="text"
                  placeholder="e.g. Senior Software Sales Manager"
                  value={designation}
                  onChange={(e) => setDesignation(e.target.value)}
                  className="w-full bg-[#FAFAFA] text-xs font-medium p-2 rounded shadow-border focus-ring text-[#171717]"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs font-medium text-[#171717] block mb-1">Department</label>
                  <select
                    value={department}
                    onChange={(e) => setDepartment(e.target.value as any)}
                    className="w-full bg-[#FAFAFA] text-xs font-medium p-2 rounded shadow-border focus-ring text-[#171717]"
                  >
                    <option value="Sales">Sales</option>
                    <option value="Support">Support</option>
                    <option value="Development">Development</option>
                    <option value="Accounts">Accounts</option>
                    <option value="Management">Management</option>
                    <option value="Marketing">Marketing</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-medium text-[#171717] block mb-1">Monthly Salary ({currencySymbol})</label>
                  <input
                    type="number"
                    value={salary}
                    onChange={(e) => setSalary(Number(e.target.value))}
                    className="w-full bg-[#FAFAFA] text-xs font-medium p-2 rounded shadow-border focus-ring text-[#171717]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs font-medium text-[#171717] block mb-1">Phone</label>
                  <input
                    type="text"
                    placeholder="+880 1711..."
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full bg-[#FAFAFA] text-xs font-medium p-2 rounded shadow-border focus-ring text-[#171717]"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-[#171717] block mb-1">Email</label>
                  <input
                    type="email"
                    placeholder="emp@billingrecord.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-[#FAFAFA] text-xs font-medium p-2 rounded shadow-border focus-ring text-[#171717]"
                  />
                </div>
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
                  Create Staff Member
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
