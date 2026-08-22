import React, { useState } from 'react';
import { TrendingDown, Plus, Search, DollarSign, Calendar, Tag } from 'lucide-react';
import { Expense } from '../types';

interface FinanceViewProps {
  expenses: Expense[];
  onAddExpense: (exp: Omit<Expense, 'id' | 'expenseNo' | 'createdAt'>) => void;
  currencySymbol: string;
}

export default function FinanceView({ expenses, onAddExpense, currencySymbol }: FinanceViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // Form
  const [category, setCategory] = useState('Server Hosting & Cloud');
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState<number>(5000);
  const [paymentMethod, setPaymentMethod] = useState('Bank Transfer');
  const [notes, setNotes] = useState('');

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !amount) return;

    onAddExpense({
      date: new Date().toISOString().split('T')[0],
      title,
      category,
      amount,
      paidVia: paymentMethod,
      paymentMethod,
      notes
    });

    setIsAddModalOpen(false);
    setTitle('');
    setNotes('');
  };

  const filtered = expenses.filter(e => {
    const q = searchQuery.toLowerCase().trim();
    return !q || 
      e.title.toLowerCase().includes(q) || 
      e.category.toLowerCase().includes(q) || 
      e.expenseNo.toLowerCase().includes(q);
  });

  const totalExpense = expenses.reduce((acc, e) => acc + e.amount, 0);

  return (
    <div className="space-y-6 font-sans">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-[#171717] tracking-tight-display">
            Company Operating Expenses
          </h1>
          <p className="text-xs text-[#737373]">
            Log cloud server costs, developer salaries, office rent, and marketing spend.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="bg-white p-3 rounded-xl shadow-border text-right">
            <div className="text-[10px] text-[#737373] uppercase font-semibold tracking-wider">Total Expenses</div>
            <div className="text-base font-semibold text-red-600 font-mono">{currencySymbol}{totalExpense.toLocaleString()}</div>
          </div>
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="bg-[#171717] hover:bg-[#000000] text-white text-xs font-medium py-2 px-3.5 rounded-lg shadow-border flex items-center gap-1.5 transition-colors cursor-pointer self-start"
          >
            <Plus className="w-4 h-4" /> Record Expense
          </button>
        </div>
      </div>

      {/* Search Bar */}
      <div className="bg-white p-3 rounded-xl shadow-border flex items-center gap-2">
        <Search className="w-3.5 h-3.5 text-[#737373]" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search expenses by title or category..."
          className="w-full bg-transparent text-xs font-medium focus:outline-none text-[#171717] placeholder:text-[#737373]"
        />
      </div>

      {/* Expenses Table */}
      <div className="bg-white rounded-xl shadow-border overflow-hidden">
        <table className="w-full text-left text-xs">
          <thead className="bg-[#FAFAFA] border-b border-black/8 text-[#737373] font-medium uppercase tracking-wider">
            <tr>
              <th className="p-3">Expense #</th>
              <th className="p-3">Title & Notes</th>
              <th className="p-3">Category</th>
              <th className="p-3">Payment Method</th>
              <th className="p-3">Date</th>
              <th className="p-3 text-right">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-black/8 text-[#171717]">
            {filtered.map(exp => (
              <tr key={exp.id} className="hover:bg-[#FAFAFA]/80 transition-colors">
                <td className="p-3 font-mono font-semibold">{exp.expenseNo}</td>
                <td className="p-3">
                  <div className="font-semibold">{exp.title}</div>
                  {exp.notes && <div className="text-[11px] text-[#737373]">{exp.notes}</div>}
                </td>
                <td className="p-3">
                  <span className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded bg-[#FAFAFA] text-[#171717] shadow-border">
                    {exp.category}
                  </span>
                </td>
                <td className="p-3 text-[#737373]">{exp.paymentMethod || exp.paidVia || 'Cash'}</td>
                <td className="p-3 font-mono text-[#737373]">{exp.date}</td>
                <td className="p-3 text-right font-semibold font-mono text-red-600">
                  {currencySymbol}{exp.amount.toLocaleString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs z-50 flex items-center justify-center p-4 no-print">
          <div className="bg-white rounded-xl shadow-2xl border border-black/10 w-full max-w-md overflow-hidden font-sans">
            <div className="p-4 border-b border-black/8 bg-[#FAFAFA]">
              <h2 className="text-sm font-semibold text-[#171717]">Record Operating Expense</h2>
            </div>
            <form onSubmit={handleCreate} className="p-4 space-y-3">
              <div>
                <label className="text-xs font-medium text-[#171717] block mb-1">Expense Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Google Cloud Run Hosting Server Bill"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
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
                    <option value="Server Hosting & Cloud">Server Hosting & Cloud</option>
                    <option value="Salaries & Payroll">Salaries & Payroll</option>
                    <option value="Office Rent & Utilities">Office Rent & Utilities</option>
                    <option value="Marketing & Facebook Ads">Marketing & Facebook Ads</option>
                    <option value="Hardware & Equipment">Hardware & Equipment</option>
                    <option value="Legal & Miscellaneous">Legal & Miscellaneous</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-medium text-[#171717] block mb-1">Amount ({currencySymbol}) *</label>
                  <input
                    type="number"
                    required
                    value={amount}
                    onChange={(e) => setAmount(Number(e.target.value))}
                    className="w-full bg-[#FAFAFA] text-xs font-medium p-2 rounded shadow-border focus-ring text-[#171717]"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-medium text-[#171717] block mb-1">Payment Method</label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="w-full bg-[#FAFAFA] text-xs font-medium p-2 rounded shadow-border focus-ring text-[#171717]"
                >
                  <option value="Bank Transfer">Bank Transfer</option>
                  <option value="bKash Merchant">bKash Merchant</option>
                  <option value="Credit Card">Credit Card</option>
                  <option value="Petty Cash">Petty Cash</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-medium text-[#171717] block mb-1">Notes</label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Receipt voucher details..."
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
                  Save Expense
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
