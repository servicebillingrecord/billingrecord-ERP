import React, { useState, useRef } from 'react';
import { 
  FileText, Plus, Search, Printer, FileDown, DollarSign, 
  CheckCircle2, Trash2, User, Building, Copy, Ban, Shield, 
  Package, Wrench, Sparkles, Filter, Calendar, Tag, CreditCard, ChevronRight, Settings, Image
} from 'lucide-react';
import { 
  Invoice, Customer, Business, SoftwarePlan, CatalogItem, 
  InvoiceLineItem, PaymentStatus, CompanySettings, Payment, CatalogCategory 
} from '../types';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';

interface InvoiceViewProps {
  invoices: Invoice[];
  customers: Customer[];
  businesses: Business[];
  plans: SoftwarePlan[];
  catalogItems: CatalogItem[];
  payments: Payment[];
  settings: CompanySettings;
  onAddInvoice: (inv: Omit<Invoice, 'id' | 'invoiceNo' | 'createdAt'>) => Invoice;
  onUpdateInvoice: (inv: Invoice) => void;
  onRecordPayment: (invoiceId: string, amount: number, method: string, ref: string) => void;
  onAddCatalogItem?: (item: Omit<CatalogItem, 'id'>) => void;
  onUpdateSettings?: (newSettings: CompanySettings) => void;
  currencySymbol: string;
}

export default function InvoiceView({
  invoices,
  customers,
  businesses,
  plans,
  catalogItems,
  payments,
  settings,
  onAddInvoice,
  onUpdateInvoice,
  onRecordPayment,
  onAddCatalogItem,
  onUpdateSettings,
  currencySymbol
}: InvoiceViewProps) {
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(invoices[0] || null);

  // Modals
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isRecordPaymentModalOpen, setIsRecordPaymentModalOpen] = useState(false);
  const [isEditBrandingModalOpen, setIsEditBrandingModalOpen] = useState(false);

  // Branding Form State
  const [brandingForm, setBrandingForm] = useState<CompanySettings>({ ...settings });

  // Payment Modal State
  const [paymentAmount, setPaymentAmount] = useState<number>(0);
  const [paymentMethod, setPaymentMethod] = useState('bKash');
  const [paymentRef, setPaymentRef] = useState('TrxID: ');
  const [paymentNotes, setPaymentNotes] = useState('');

  // Invoice Form State
  const [customerId, setCustomerId] = useState(customers[0]?.id || '');
  const [businessId, setBusinessId] = useState('');
  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [dueDate, setDueDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 7);
    return d.toISOString().split('T')[0];
  });

  const [discountType, setDiscountType] = useState<'flat' | 'percent'>('flat');
  const [discountValue, setDiscountValue] = useState<number>(0);
  const [taxPercent, setTaxPercent] = useState<number>(settings.defaultTaxPercent || 0);
  const [notes, setNotes] = useState(settings.invoiceFooterNote);
  const [terms, setTerms] = useState(settings.termsAndConditions);

  const [items, setItems] = useState<InvoiceLineItem[]>([
    {
      id: 'item_1',
      catalogItemId: catalogItems[0]?.id,
      itemName: catalogItems[0]?.name || 'Standard Plan Monthly Subscription',
      category: catalogItems[0]?.category || 'Software Subscription',
      brand: catalogItems[0]?.brand || '',
      model: catalogItems[0]?.model || '',
      unit: catalogItems[0]?.unit || 'month',
      mrp: catalogItems[0]?.unitPrice || 800,
      unitPrice: catalogItems[0]?.unitPrice || 800,
      qty: 1,
      discountPercent: 0,
      discountAmount: 0,
      taxPercent: 0,
      taxAmount: 0,
      total: catalogItems[0]?.unitPrice || 800
    }
  ]);

  const printRef = useRef<HTMLDivElement>(null);

  // Auto-populate customer details when customerId changes
  const selectedCustomer = customers.find(c => c.id === customerId);
  const customerBusinesses = businesses.filter(b => b.customerId === customerId);

  // Helper calculations for modal form
  const rawSubtotal = items.reduce((acc, item) => acc + (item.unitPrice * item.qty), 0);
  const invoiceDiscountAmount = discountType === 'percent' 
    ? (rawSubtotal * (discountValue / 100)) 
    : discountValue;
  const subtotalAfterDiscount = Math.max(0, rawSubtotal - invoiceDiscountAmount);
  const overallTaxAmount = subtotalAfterDiscount * (taxPercent / 100);
  const grandTotal = Math.round((subtotalAfterDiscount + overallTaxAmount) * 100) / 100;

  // Row Management
  const handleAddItemRow = () => {
    setItems(prev => [
      ...prev,
      {
        id: `item_${Date.now()}_${Math.random().toString(36).substring(2, 5)}`,
        itemName: '',
        category: 'POS Hardware',
        unit: 'piece',
        mrp: 0,
        unitPrice: 0,
        qty: 1,
        discountPercent: 0,
        discountAmount: 0,
        taxPercent: 0,
        taxAmount: 0,
        total: 0
      }
    ]);
  };

  const handleRemoveItemRow = (id: string) => {
    if (items.length <= 1) return;
    setItems(prev => prev.filter(i => i.id !== id));
  };

  const handleSelectCatalogItem = (rowId: string, catalogId: string) => {
    const cat = catalogItems.find(c => c.id === catalogId);
    if (!cat) return;

    setItems(prev => prev.map(it => {
      if (it.id === rowId) {
        const uPrice = cat.unitPrice;
        const total = uPrice * it.qty;
        return {
          ...it,
          catalogItemId: cat.id,
          itemName: cat.name,
          category: cat.category,
          brand: cat.brand || '',
          model: cat.model || '',
          warranty: cat.warranty || '',
          specifications: cat.specifications || '',
          unit: cat.unit,
          mrp: uPrice,
          unitPrice: uPrice,
          discountPercent: 0,
          discountAmount: 0,
          total
        };
      }
      return it;
    }));
  };

  const handleUpdateItemField = (rowId: string, field: keyof InvoiceLineItem, val: any) => {
    setItems(prev => prev.map(it => {
      if (it.id === rowId) {
        const updated = { ...it, [field]: val };
        
        // Recalculate row total
        const qty = Number(updated.qty) || 1;
        const unitPrice = Number(updated.unitPrice) || 0;
        const discPct = Number(updated.discountPercent) || 0;
        const rowDiscount = (unitPrice * qty) * (discPct / 100);
        const rowTotal = Math.max(0, (unitPrice * qty) - rowDiscount);

        updated.qty = qty;
        updated.unitPrice = unitPrice;
        updated.discountPercent = discPct;
        updated.discountAmount = rowDiscount;
        updated.total = Math.round(rowTotal * 100) / 100;

        return updated;
      }
      return it;
    }));
  };

  // Submit New Invoice
  const handleCreateInvoice = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCustomer) {
      alert('Please select a customer.');
      return;
    }

    if (items.some(i => !i.itemName.trim())) {
      alert('Please provide names for all line items.');
      return;
    }

    const selectedBiz = businesses.find(b => b.id === businessId);

    const created = onAddInvoice({
      date,
      dueDate,
      customerId: selectedCustomer.id,
      customerName: selectedCustomer.name,
      customerPhone: selectedCustomer.phone,
      customerEmail: selectedCustomer.email,
      customerAddress: selectedCustomer.address,
      companyName: selectedCustomer.companyName,
      businessId: selectedBiz?.id,
      businessName: selectedBiz?.businessName,
      items,
      subtotal: rawSubtotal,
      discountType,
      discountValue,
      discountAmount: invoiceDiscountAmount,
      taxPercent,
      taxAmount: overallTaxAmount,
      grandTotal,
      paidAmount: 0,
      dueAmount: grandTotal,
      paymentStatus: 'unpaid',
      status: 'issued',
      paymentMethod: 'Bank Transfer / bKash',
      notes,
      termsAndConditions: terms
    });

    if (created) {
      setSelectedInvoice(created);
    }
    setIsAddModalOpen(false);
  };

  // Duplicate Invoice Helper
  const handleDuplicateInvoice = (inv: Invoice) => {
    const cust = customers.find(c => c.id === inv.customerId) || customers[0];
    const created = onAddInvoice({
      date: new Date().toISOString().split('T')[0],
      dueDate: new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0],
      customerId: inv.customerId,
      customerName: inv.customerName,
      customerPhone: inv.customerPhone,
      customerEmail: inv.customerEmail,
      customerAddress: inv.customerAddress,
      companyName: inv.companyName || inv.customerName,
      businessId: inv.businessId,
      businessName: inv.businessName,
      items: inv.items.map(i => ({ ...i, id: `item_${Date.now()}_${Math.random().toString(36).substring(2, 5)}` })),
      subtotal: inv.subtotal,
      discountType: inv.discountType,
      discountValue: inv.discountValue,
      discountAmount: inv.discountAmount,
      taxPercent: inv.taxPercent,
      taxAmount: inv.taxAmount,
      grandTotal: inv.grandTotal,
      paidAmount: 0,
      dueAmount: inv.grandTotal,
      paymentStatus: 'unpaid',
      status: 'issued',
      paymentMethod: inv.paymentMethod,
      notes: inv.notes,
      termsAndConditions: inv.termsAndConditions
    });

    setSelectedInvoice(created);
    alert(`Duplicated invoice created as ${created.invoiceNo}!`);
  };

  // Cancel / Void Invoice Helper
  const handleCancelInvoice = (inv: Invoice) => {
    if (!confirm(`Are you sure you want to CANCEL and VOID invoice ${inv.invoiceNo}? This action is recorded in the audit trail.`)) return;

    const updated: Invoice = {
      ...inv,
      status: 'cancelled',
      paymentStatus: 'cancelled'
    };

    onUpdateInvoice(updated);
    setSelectedInvoice(updated);
  };

  // PDF Download
  const handleExportPDF = async () => {
    if (!printRef.current) return;
    try {
      const canvas = await html2canvas(printRef.current, { scale: 2, useCORS: true });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save(`BillingRecord_Invoice_${selectedInvoice?.invoiceNo || 'INV'}.pdf`);
    } catch (err) {
      console.error(err);
      alert('Failed to export PDF.');
    }
  };

  // Filtered invoices
  const filteredInvoices = invoices.filter(inv => {
    const matchesStatus = filterStatus === 'all' || 
      inv.paymentStatus === filterStatus || 
      inv.status === filterStatus;
    const q = searchQuery.toLowerCase().trim();
    const matchesQuery = !q || 
      inv.invoiceNo.toLowerCase().includes(q) || 
      inv.customerName.toLowerCase().includes(q) ||
      (inv.companyName && inv.companyName.toLowerCase().includes(q)) ||
      inv.customerPhone.includes(q);
    return matchesStatus && matchesQuery;
  });

  // Associated Payments for currently selected invoice
  const currentInvoicePayments = payments.filter(p => p.invoiceId === selectedInvoice?.id);

  return (
    <div className="space-y-6 font-sans">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-[#171717] tracking-tight-display">
            Invoices & Billing System
          </h1>
          <p className="text-xs text-[#737373]">
            Issue, track, and manage official tax invoices for POS Software, Subscriptions, Hardware, Security Systems, and Services.
          </p>
        </div>
        <button
          onClick={() => {
            // reset form defaults
            setCustomerId(customers[0]?.id || '');
            setDate(new Date().toISOString().split('T')[0]);
            const d = new Date();
            d.setDate(d.getDate() + 7);
            setDueDate(d.toISOString().split('T')[0]);
            setDiscountType('flat');
            setDiscountValue(0);
            setTaxPercent(settings.defaultTaxPercent || 0);
            setNotes(settings.invoiceFooterNote);
            setTerms(settings.termsAndConditions);
            setItems([
              {
                id: 'item_1',
                catalogItemId: catalogItems[0]?.id,
                itemName: catalogItems[0]?.name || 'Standard Plan Monthly Subscription',
                category: catalogItems[0]?.category || 'Software Subscription',
                brand: catalogItems[0]?.brand || '',
                model: catalogItems[0]?.model || '',
                unit: catalogItems[0]?.unit || 'month',
                mrp: catalogItems[0]?.unitPrice || 800,
                unitPrice: catalogItems[0]?.unitPrice || 800,
                qty: 1,
                discountPercent: 0,
                discountAmount: 0,
                taxPercent: 0,
                taxAmount: 0,
                total: catalogItems[0]?.unitPrice || 800
              }
            ]);
            setIsAddModalOpen(true);
          }}
          className="bg-[#171717] hover:bg-[#000000] text-white text-xs font-medium py-2 px-3.5 rounded-lg shadow-border flex items-center gap-1.5 transition-colors cursor-pointer self-start"
        >
          <Plus className="w-4 h-4" /> Create Billing Invoice
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-3 rounded-xl shadow-border flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 overflow-x-auto">
          {['all', 'unpaid', 'partially_paid', 'paid', 'overdue', 'cancelled'].map(st => (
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
            placeholder="Search #, customer, company..."
            className="w-full bg-[#FAFAFA] text-xs font-medium pl-8 pr-3 py-1.5 rounded-lg shadow-border focus-ring text-[#171717]"
          />
        </div>
      </div>

      {/* Two Columns: Invoice List (5 cols) & Selected Invoice Document View (7 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Invoice List (5 cols) */}
        <div className="lg:col-span-5 space-y-2 max-h-[calc(100vh-250px)] overflow-y-auto pr-1">
          {filteredInvoices.length === 0 ? (
            <div className="bg-white p-6 rounded-xl shadow-border text-center text-xs text-[#737373]">
              No invoices match your search criteria.
            </div>
          ) : (
            filteredInvoices.map(inv => {
              const isSelected = inv.id === selectedInvoice?.id;
              const isCancelled = inv.status === 'cancelled';
              return (
                <div
                  key={inv.id}
                  onClick={() => setSelectedInvoice(inv)}
                  className={`p-3.5 rounded-xl shadow-border cursor-pointer transition-all ${
                    isSelected ? 'bg-[#171717] text-white' : 'bg-white hover:bg-[#FAFAFA] text-[#171717]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className={`text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded ${
                      isSelected ? 'bg-white/20 text-white' : 'bg-[#FAFAFA] text-[#737373] shadow-border'
                    }`}>
                      {inv.invoiceNo}
                    </span>
                    <span className={`text-[10px] uppercase font-semibold px-2 py-0.5 rounded ${
                      isCancelled
                        ? 'bg-red-500/30 text-red-200'
                        : inv.paymentStatus === 'paid' 
                          ? (isSelected ? 'bg-emerald-500/30 text-emerald-200' : 'bg-emerald-50 text-emerald-800')
                          : inv.paymentStatus === 'partially_paid'
                            ? (isSelected ? 'bg-blue-500/30 text-blue-200' : 'bg-blue-50 text-blue-800')
                            : (isSelected ? 'bg-amber-500/30 text-amber-200' : 'bg-amber-50 text-amber-800')
                    }`}>
                      {isCancelled ? 'CANCELLED / VOID' : inv.paymentStatus.replace('_', ' ')}
                    </span>
                  </div>

                  <div className="mt-2 flex items-baseline justify-between">
                    <div>
                      <h3 className="text-xs font-semibold tracking-tight truncate max-w-[200px]">
                        {inv.companyName || inv.customerName}
                      </h3>
                      <p className={`text-[10px] ${isSelected ? 'text-white/70' : 'text-[#737373]'}`}>
                        Attn: {inv.customerName} ({inv.customerPhone})
                      </p>
                    </div>
                    <span className="text-xs font-mono font-semibold">
                      {currencySymbol}{inv.grandTotal.toLocaleString()}
                    </span>
                  </div>

                  <div className={`text-[11px] mt-2 pt-2 border-t flex items-center justify-between ${
                    isSelected ? 'border-white/10 text-white/80' : 'border-black/5 text-[#737373]'
                  }`}>
                    <span>Date: <strong className="font-mono">{inv.date}</strong></span>
                    <span>
                      Due: <strong className={inv.dueAmount > 0 && !isCancelled ? (isSelected ? 'text-amber-300 font-semibold' : 'text-red-600 font-semibold') : ''}>
                        {currencySymbol}{inv.dueAmount.toLocaleString()}
                      </strong>
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Selected Invoice Document Sheet Preview (7 cols) */}
        <div className="lg:col-span-7">
          {selectedInvoice ? (
            <div className="space-y-4 font-sans">
              {/* Action Toolbar */}
              <div className="bg-white p-3 rounded-xl shadow-border flex flex-wrap items-center justify-between gap-2 no-print">
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => window.print()}
                    className="bg-[#FAFAFA] hover:bg-[#F0F0F0] text-[#171717] text-xs font-medium px-3 py-1.5 rounded-lg shadow-border flex items-center gap-1.5 cursor-pointer"
                  >
                    <Printer className="w-3.5 h-3.5" /> Print
                  </button>
                  <button
                    onClick={handleExportPDF}
                    className="bg-[#FAFAFA] hover:bg-[#F0F0F0] text-[#171717] text-xs font-medium px-3 py-1.5 rounded-lg shadow-border flex items-center gap-1.5 cursor-pointer"
                  >
                    <FileDown className="w-3.5 h-3.5" /> PDF
                  </button>
                  <button
                    onClick={() => handleDuplicateInvoice(selectedInvoice)}
                    className="bg-[#FAFAFA] hover:bg-[#F0F0F0] text-[#171717] text-xs font-medium px-3 py-1.5 rounded-lg shadow-border flex items-center gap-1.5 cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" /> Duplicate
                  </button>
                  <button
                    onClick={() => {
                      setBrandingForm({ ...settings });
                      setIsEditBrandingModalOpen(true);
                    }}
                    className="bg-[#FAFAFA] hover:bg-[#F0F0F0] text-[#171717] text-xs font-medium px-3 py-1.5 rounded-lg shadow-border flex items-center gap-1.5 cursor-pointer"
                  >
                    <Settings className="w-3.5 h-3.5 text-[#0072F5]" /> Logo & Company Info
                  </button>
                </div>

                <div className="flex items-center gap-1.5">
                  {selectedInvoice.status !== 'cancelled' && selectedInvoice.dueAmount > 0 && (
                    <button
                      onClick={() => {
                        setPaymentAmount(selectedInvoice.dueAmount);
                        setIsRecordPaymentModalOpen(true);
                      }}
                      className="bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-medium px-3 py-1.5 rounded-lg shadow-border flex items-center gap-1.5 cursor-pointer"
                    >
                      <DollarSign className="w-3.5 h-3.5" /> Record Payment
                    </button>
                  )}

                  {selectedInvoice.status !== 'cancelled' && (
                    <button
                      onClick={() => handleCancelInvoice(selectedInvoice)}
                      className="bg-red-50 hover:bg-red-100 text-red-700 text-xs font-medium px-2.5 py-1.5 rounded-lg shadow-border flex items-center gap-1 cursor-pointer"
                    >
                      <Ban className="w-3.5 h-3.5" /> Void
                    </button>
                  )}
                </div>
              </div>

              {/* Printable Invoice Sheet */}
              <div ref={printRef} id="invoice-print-area" className="bg-white p-8 rounded-xl shadow-border border border-black/8 text-[#171717] space-y-6">
                {/* Cancelled Banner */}
                {selectedInvoice.status === 'cancelled' && (
                  <div className="bg-red-600 text-white text-center py-2 px-4 rounded-lg font-semibold text-xs uppercase tracking-widest no-print">
                    *** THIS INVOICE IS CANCELLED / VOIDED ***
                  </div>
                )}

                {/* Company Header & Invoice Details */}
                <div className="flex flex-col sm:flex-row justify-between items-start border-b border-black/8 pb-6 gap-4">
                  <div className="flex items-start gap-3.5">
                    {settings.logoUrl ? (
                      <img
                        src={settings.logoUrl}
                        alt={settings.companyName}
                        className="w-14 h-14 object-contain rounded-lg shadow-border bg-white p-1 border border-black/8 shrink-0"
                        onError={(e) => {
                          e.currentTarget.style.display = 'none';
                        }}
                      />
                    ) : (
                      <div className="w-12 h-12 bg-[#171717] text-white rounded-lg flex items-center justify-center font-semibold text-base shadow-border shrink-0">
                        {settings.companyName ? settings.companyName.substring(0, 2).toUpperCase() : 'BR'}
                      </div>
                    )}
                    <div>
                      <h2 className="text-base font-semibold tracking-tight text-[#171717]">
                        {settings.companyName}
                      </h2>
                      {settings.tagline && (
                        <p className="text-xs font-medium text-[#0072F5] mt-0.5">
                          {settings.tagline}
                        </p>
                      )}
                      <p className="text-xs text-[#737373] mt-1 max-w-sm">
                        {settings.address}
                      </p>
                      <p className="text-xs text-[#737373] font-mono mt-1">
                        Phone: {settings.phone} {settings.salesPhone && `• Sales: ${settings.salesPhone}`} {settings.whatsapp && `• WhatsApp: ${settings.whatsapp}`}
                      </p>
                      <p className="text-xs text-[#737373] font-mono mt-0.5">
                        Email: {settings.email} • Web: {settings.website}
                      </p>
                      {settings.taxId && (
                        <p className="text-xs text-[#737373] font-mono mt-0.5">
                          Tax BIN ID: <span className="font-semibold text-[#171717]">{settings.taxId}</span>
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="text-xl font-semibold tracking-tight uppercase text-[#171717]">
                      TAX INVOICE
                    </div>
                    <div className="text-xs font-mono font-semibold text-[#0072F5] mt-0.5">
                      {selectedInvoice.invoiceNo}
                    </div>
                    <div className="text-xs text-[#737373] mt-1">
                      Invoice Date: <span className="font-mono text-[#171717] font-semibold">{selectedInvoice.date}</span>
                    </div>
                    <div className="text-xs text-[#737373]">
                      Payment Due: <span className="font-mono text-red-600 font-semibold">{selectedInvoice.dueDate}</span>
                    </div>
                    <div className="mt-2">
                      <span className={`text-[10px] font-semibold uppercase px-2.5 py-1 rounded ${
                        selectedInvoice.status === 'cancelled'
                          ? 'bg-red-100 text-red-800'
                          : selectedInvoice.paymentStatus === 'paid'
                            ? 'bg-emerald-100 text-emerald-800'
                            : selectedInvoice.paymentStatus === 'partially_paid'
                              ? 'bg-blue-100 text-blue-800'
                              : 'bg-amber-100 text-amber-800'
                      }`}>
                        {selectedInvoice.status === 'cancelled' ? 'VOID' : selectedInvoice.paymentStatus.replace('_', ' ')}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Billed To Customer Info */}
                <div className="bg-[#FAFAFA] p-4 rounded-xl shadow-border flex justify-between items-start text-xs">
                  <div>
                    <div className="text-[10px] font-semibold text-[#737373] uppercase tracking-wider mb-1">
                      Billed To Customer & Business:
                    </div>
                    <div className="font-semibold text-sm text-[#171717]">
                      {selectedInvoice.companyName || selectedInvoice.customerName}
                    </div>
                    <div className="text-[#4D4D4D] font-medium mt-0.5">
                      Attention: {selectedInvoice.customerName}
                    </div>
                    <div className="text-[#737373] mt-0.5">
                      Phone: <span className="font-mono text-[#171717]">{selectedInvoice.customerPhone}</span>
                      {selectedInvoice.customerEmail && ` • Email: ${selectedInvoice.customerEmail}`}
                    </div>
                    <div className="text-[#737373] mt-0.5 max-w-md">
                      Address: {selectedInvoice.customerAddress}
                    </div>
                  </div>

                  {selectedInvoice.businessName && (
                    <div className="text-right">
                      <div className="text-[10px] font-semibold text-[#737373] uppercase tracking-wider mb-1">
                        Linked Store Branch:
                      </div>
                      <div className="font-semibold text-xs text-[#171717]">
                        {selectedInvoice.businessName}
                      </div>
                    </div>
                  )}
                </div>

                {/* Line Items Table */}
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[#FAFAFA] border-b border-black/8 text-[#737373] font-medium uppercase tracking-wider">
                      <tr>
                        <th className="p-2.5">#</th>
                        <th className="p-2.5">Item & Description / Specs</th>
                        <th className="p-2.5">Category</th>
                        <th className="p-2.5 text-right">Unit Price</th>
                        <th className="p-2.5 text-center">Qty</th>
                        <th className="p-2.5 text-right">Disc %</th>
                        <th className="p-2.5 text-right">Total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-black/8">
                      {selectedInvoice.items.map((item, idx) => (
                        <tr key={idx}>
                          <td className="p-2.5 font-mono text-[#737373]">{idx + 1}</td>
                          <td className="p-2.5 max-w-xs">
                            <div className="font-semibold text-[#171717]">{item.itemName}</div>
                            {(item.brand || item.model) && (
                              <div className="text-[10px] text-[#737373] mt-0.5">
                                Brand/Model: {item.brand} {item.model}
                              </div>
                            )}
                            {item.warranty && (
                              <div className="text-[10px] text-emerald-700 font-medium">
                                Warranty: {item.warranty}
                              </div>
                            )}
                            {item.specifications && (
                              <div className="text-[10px] text-[#737373]">
                                Specs: {item.specifications}
                              </div>
                            )}
                          </td>
                          <td className="p-2.5">
                            <span className="bg-[#FAFAFA] text-[#4D4D4D] text-[10px] font-medium px-2 py-0.5 rounded shadow-border">
                              {item.category}
                            </span>
                          </td>
                          <td className="p-2.5 text-right font-mono">{currencySymbol}{item.unitPrice.toLocaleString()}</td>
                          <td className="p-2.5 text-center font-mono">{item.qty} {item.unit || ''}</td>
                          <td className="p-2.5 text-right font-mono">{item.discountPercent || 0}%</td>
                          <td className="p-2.5 text-right font-semibold font-mono">{currencySymbol}{item.total.toLocaleString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Totals Summary */}
                <div className="flex flex-col sm:flex-row justify-between items-start gap-6 pt-2">
                  <div className="flex-1 space-y-2 text-xs text-[#737373]">
                    {selectedInvoice.notes && (
                      <div className="bg-[#FAFAFA] p-3 rounded-lg shadow-border border-l-2 border-[#171717]">
                        <div className="font-semibold text-[#171717] text-[10px] uppercase mb-0.5">Invoice Notes:</div>
                        <p className="text-[11px] leading-relaxed">{selectedInvoice.notes}</p>
                      </div>
                    )}
                  </div>

                  <div className="w-full sm:w-72 space-y-2 text-xs text-[#171717] bg-[#FAFAFA] p-4 rounded-xl shadow-border">
                    <div className="flex justify-between text-[#737373]">
                      <span>Subtotal:</span>
                      <span className="font-mono font-medium">{currencySymbol}{selectedInvoice.subtotal.toLocaleString()}</span>
                    </div>

                    {selectedInvoice.discountAmount > 0 && (
                      <div className="flex justify-between text-emerald-800">
                        <span>Discount ({selectedInvoice.discountType === 'percent' ? `${selectedInvoice.discountValue}%` : 'Flat'}):</span>
                        <span className="font-mono">- {currencySymbol}{selectedInvoice.discountAmount.toLocaleString()}</span>
                      </div>
                    )}

                    {selectedInvoice.taxAmount > 0 && (
                      <div className="flex justify-between text-[#737373]">
                        <span>VAT / Tax ({selectedInvoice.taxPercent}%):</span>
                        <span className="font-mono">{currencySymbol}{selectedInvoice.taxAmount.toLocaleString()}</span>
                      </div>
                    )}

                    <div className="flex justify-between text-sm font-semibold pt-2 border-t border-black/10 text-[#171717]">
                      <span>Grand Total:</span>
                      <span className="font-mono">{currencySymbol}{selectedInvoice.grandTotal.toLocaleString()}</span>
                    </div>

                    <div className="flex justify-between text-emerald-800 font-semibold pt-1">
                      <span>Total Paid:</span>
                      <span className="font-mono">{currencySymbol}{selectedInvoice.paidAmount.toLocaleString()}</span>
                    </div>

                    <div className="flex justify-between text-red-600 font-semibold pt-1 border-t border-black/10">
                      <span>Balance Due:</span>
                      <span className="font-mono">{currencySymbol}{selectedInvoice.dueAmount.toLocaleString()}</span>
                    </div>
                  </div>
                </div>

                {/* Payment Logs Table (If payments recorded) */}
                {currentInvoicePayments.length > 0 && (
                  <div className="pt-4 border-t border-black/8 space-y-2">
                    <div className="text-xs font-semibold text-[#171717] uppercase tracking-wider">
                      Recorded Payment Transactions:
                    </div>
                    <table className="w-full text-left text-xs bg-[#FAFAFA] rounded-lg overflow-hidden">
                      <thead className="border-b border-black/8 text-[#737373] font-medium">
                        <tr>
                          <th className="p-2">Payment #</th>
                          <th className="p-2">Date</th>
                          <th className="p-2">Method</th>
                          <th className="p-2">Reference / TrxID</th>
                          <th className="p-2 text-right">Amount</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-black/8 font-mono text-[11px]">
                        {currentInvoicePayments.map(p => (
                          <tr key={p.id}>
                            <td className="p-2 font-semibold">{p.paymentNo}</td>
                            <td className="p-2">{p.paymentDate}</td>
                            <td className="p-2 font-sans font-medium">{p.paymentMethod}</td>
                            <td className="p-2">{p.referenceNo}</td>
                            <td className="p-2 text-right font-semibold text-emerald-700">{currencySymbol}{p.amount.toLocaleString()}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {/* Bank Account & Payment Options */}
                <div className="pt-4 border-t border-black/8 text-[11px] text-[#737373] space-y-1.5">
                  <div className="font-semibold text-[#171717] flex items-center gap-1.5">
                    <CreditCard className="w-3.5 h-3.5 text-[#0072F5]" /> Official Payment Accounts & Remittance:
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2 bg-[#FAFAFA] p-3 rounded-lg shadow-border text-[11px]">
                    <div>
                      <strong className="text-[#171717]">Bank Deposit / Electronic Transfer:</strong>
                      <div>Bank: {settings.bankDetails.bankName}</div>
                      <div>Account Name: {settings.bankDetails.accountName}</div>
                      <div>Account #: <span className="font-mono text-[#171717]">{settings.bankDetails.accountNumber}</span></div>
                      <div>Branch: {settings.bankDetails.branchName} (Routing: {settings.bankDetails.routingNumber})</div>
                    </div>
                    <div>
                      <strong className="text-[#171717]">Mobile Financial Services (MFS):</strong>
                      <div>bKash Merchant: <span className="font-mono text-[#171717] font-semibold">{settings.bankDetails.bkashMerchant}</span></div>
                      <div>Nagad Merchant: <span className="font-mono text-[#171717] font-semibold">{settings.bankDetails.nagadMerchant}</span></div>
                      <div className="text-[10px] text-[#737373] mt-1">* Please reference your Invoice No ({selectedInvoice.invoiceNo}) in payment note.</div>
                    </div>
                  </div>
                </div>

                {/* Terms and Signatures */}
                <div className="pt-4 border-t border-black/8 flex justify-between items-end text-[10px] text-[#737373]">
                  <div className="max-w-md space-y-1">
                    <div className="font-semibold text-[#171717]">Terms & Conditions:</div>
                    <p className="whitespace-pre-line leading-normal">{selectedInvoice.termsAndConditions || settings.termsAndConditions}</p>
                  </div>

                  <div className="text-center w-48 border-t border-black/20 pt-2 font-sans">
                    <div className="font-semibold text-[#171717]">Authorized Signature</div>
                    <div className="text-[9px] text-[#737373]">{settings.companyName}</div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white p-8 rounded-xl shadow-border text-center text-xs text-[#737373]">
              Select an invoice from the list to view billing statement.
            </div>
          )}
        </div>
      </div>

      {/* Record Payment Modal */}
      {isRecordPaymentModalOpen && selectedInvoice && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs z-50 flex items-center justify-center p-4 no-print font-sans">
          <div className="bg-white rounded-xl shadow-2xl border border-black/10 w-full max-w-sm overflow-hidden">
            <div className="p-4 border-b border-black/8 bg-[#FAFAFA]">
              <h2 className="text-sm font-semibold text-[#171717]">Record Payment for {selectedInvoice.invoiceNo}</h2>
              <p className="text-[11px] text-[#737373]">Customer: {selectedInvoice.companyName || selectedInvoice.customerName}</p>
            </div>
            <div className="p-4 space-y-3">
              <div>
                <label className="text-xs font-medium text-[#171717] block mb-1">
                  Payment Amount ({currencySymbol}) * (Due: {currencySymbol}{selectedInvoice.dueAmount.toLocaleString()})
                </label>
                <input
                  type="number"
                  value={paymentAmount}
                  onChange={(e) => setPaymentAmount(Number(e.target.value))}
                  className="w-full bg-[#FAFAFA] text-xs font-medium p-2 rounded shadow-border focus-ring text-[#171717]"
                />
              </div>

              <div>
                <label className="text-xs font-medium text-[#171717] block mb-1">Payment Method</label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="w-full bg-[#FAFAFA] text-xs font-medium p-2 rounded shadow-border focus-ring text-[#171717]"
                >
                  <option value="bKash">bKash Merchant</option>
                  <option value="Nagad">Nagad Merchant</option>
                  <option value="Bank Transfer">Bank Transfer (EFT / NPSB)</option>
                  <option value="Cheque">Bank Cheque</option>
                  <option value="Cash">Cash Payment</option>
                  <option value="Card">POS Card Terminal</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-medium text-[#171717] block mb-1">Transaction Reference / TrxID / Cheque #</label>
                <input
                  type="text"
                  value={paymentRef}
                  onChange={(e) => setPaymentRef(e.target.value)}
                  className="w-full bg-[#FAFAFA] text-xs font-medium p-2 rounded shadow-border focus-ring text-[#171717]"
                />
              </div>

              <div className="pt-3 border-t border-black/8 flex justify-end gap-2">
                <button
                  onClick={() => setIsRecordPaymentModalOpen(false)}
                  className="px-3 py-1.5 text-xs text-[#737373] hover:text-[#171717]"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    if (!selectedInvoice) return;
                    if (paymentAmount <= 0) {
                      alert('Please enter a valid payment amount greater than zero.');
                      return;
                    }
                    if (paymentAmount > selectedInvoice.dueAmount) {
                      alert(`Payment amount (${currencySymbol}${paymentAmount}) cannot exceed due balance (${currencySymbol}${selectedInvoice.dueAmount}).`);
                      return;
                    }

                    onRecordPayment(selectedInvoice.id, paymentAmount, paymentMethod, paymentRef);

                    // Instant UI state update on selected invoice sheet
                    const updatedPaid = Math.round((selectedInvoice.paidAmount + paymentAmount) * 100) / 100;
                    const updatedDue = Math.max(0, Math.round((selectedInvoice.grandTotal - updatedPaid) * 100) / 100);
                    const updatedStatus: PaymentStatus = updatedDue === 0 ? 'paid' : (updatedPaid > 0 ? 'partially_paid' : 'unpaid');

                    const updatedInv: Invoice = {
                      ...selectedInvoice,
                      paidAmount: updatedPaid,
                      dueAmount: updatedDue,
                      paymentStatus: updatedStatus
                    };

                    onUpdateInvoice(updatedInv);
                    setSelectedInvoice(updatedInv);
                    setIsRecordPaymentModalOpen(false);
                  }}
                  className="bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-medium px-4 py-1.5 rounded shadow-border cursor-pointer"
                >
                  Save Payment Log
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Create New Invoice Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs z-50 flex items-center justify-center p-4 no-print font-sans">
          <div className="bg-white rounded-xl shadow-2xl border border-black/10 w-full max-w-4xl overflow-hidden">
            <div className="p-4 border-b border-black/8 bg-[#FAFAFA] flex justify-between items-center">
              <div>
                <h2 className="text-sm font-semibold text-[#171717]">Create Official Tax Invoice</h2>
                <p className="text-[11px] text-[#737373]">Bill POS Software, Subscriptions, Hardware, Security Products, and Custom Work.</p>
              </div>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="text-xs text-[#737373] hover:text-[#171717] px-2 py-1"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateInvoice} className="p-5 space-y-4 max-h-[85vh] overflow-y-auto">
              {/* Customer & Store Selection */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 bg-[#FAFAFA] p-3 rounded-xl shadow-border">
                <div>
                  <label className="text-xs font-medium text-[#171717] block mb-1">Select Customer *</label>
                  <select
                    value={customerId}
                    onChange={(e) => {
                      setCustomerId(e.target.value);
                      const custBiz = businesses.find(b => b.customerId === e.target.value);
                      if (custBiz) setBusinessId(custBiz.id);
                      else setBusinessId('');
                    }}
                    className="w-full bg-white text-xs font-medium p-2 rounded shadow-border focus-ring text-[#171717]"
                  >
                    {customers.map(c => (
                      <option key={c.id} value={c.id}>
                        {c.companyName} ({c.name} - {c.phone})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-medium text-[#171717] block mb-1">Linked Store Branch (Optional)</label>
                  <select
                    value={businessId}
                    onChange={(e) => setBusinessId(e.target.value)}
                    className="w-full bg-white text-xs font-medium p-2 rounded shadow-border focus-ring text-[#171717]"
                  >
                    <option value="">No Specific Branch</option>
                    {customerBusinesses.map(b => (
                      <option key={b.id} value={b.id}>
                        {b.businessName} ({b.address})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Dates & Tax Config */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-xs font-medium text-[#171717] block mb-1">Invoice Date</label>
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full bg-[#FAFAFA] text-xs font-medium p-2 rounded shadow-border focus-ring text-[#171717]"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-[#171717] block mb-1">Payment Due Date</label>
                  <input
                    type="date"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="w-full bg-[#FAFAFA] text-xs font-medium p-2 rounded shadow-border focus-ring text-[#171717]"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-[#171717] block mb-1">VAT / Tax Rate (%)</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={taxPercent}
                    onChange={(e) => setTaxPercent(Number(e.target.value))}
                    className="w-full bg-[#FAFAFA] text-xs font-medium p-2 rounded shadow-border focus-ring text-[#171717]"
                  />
                </div>
              </div>

              {/* Line Items Table */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold text-[#171717] uppercase tracking-wider">
                    Invoice Line Items ({items.length})
                  </span>
                  <button
                    type="button"
                    onClick={handleAddItemRow}
                    className="text-xs text-[#0072F5] hover:underline font-medium flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Product / Service Row
                  </button>
                </div>

                <div className="space-y-3">
                  {items.map((item, idx) => (
                    <div key={item.id} className="p-3 rounded-xl bg-[#FAFAFA] shadow-border space-y-2">
                      <div className="grid grid-cols-12 gap-2 items-center text-xs">
                        {/* Select Catalog Item */}
                        <div className="col-span-12 md:col-span-5">
                          <label className="text-[10px] text-[#737373] block mb-0.5">Select from Master Catalog</label>
                          <select
                            value={item.catalogItemId || ''}
                            onChange={(e) => handleSelectCatalogItem(item.id, e.target.value)}
                            className="w-full bg-white text-xs font-medium p-1.5 rounded shadow-border focus-ring text-[#171717]"
                          >
                            <option value="">Custom Item Entry...</option>
                            {catalogItems.map(c => (
                              <option key={c.id} value={c.id}>
                                [{c.category}] {c.name} ({currencySymbol}{c.unitPrice})
                              </option>
                            ))}
                          </select>
                        </div>

                        {/* Item Name */}
                        <div className="col-span-12 md:col-span-4">
                          <label className="text-[10px] text-[#737373] block mb-0.5">Item Title / Description *</label>
                          <input
                            type="text"
                            value={item.itemName}
                            onChange={(e) => handleUpdateItemField(item.id, 'itemName', e.target.value)}
                            placeholder="e.g. Touch POS Terminal / Standard Plan"
                            className="w-full bg-white text-xs font-medium p-1.5 rounded shadow-border focus-ring text-[#171717]"
                          />
                        </div>

                        {/* Category */}
                        <div className="col-span-12 md:col-span-3">
                          <label className="text-[10px] text-[#737373] block mb-0.5">Category</label>
                          <select
                            value={item.category}
                            onChange={(e) => handleUpdateItemField(item.id, 'category', e.target.value)}
                            className="w-full bg-white text-xs font-medium p-1.5 rounded shadow-border focus-ring text-[#171717]"
                          >
                            <option value="Software Subscription">Software Subscription</option>
                            <option value="Setup & Installation">Setup & Installation</option>
                            <option value="Offline Package">Offline Package</option>
                            <option value="POS Hardware">POS Hardware</option>
                            <option value="Anti-theft Security">Anti-theft Security</option>
                            <option value="Service & Maintenance">Service & Maintenance</option>
                            <option value="Custom Item">Custom Item</option>
                          </select>
                        </div>
                      </div>

                      {/* Prices, Qty, Discounts, Warranty */}
                      <div className="grid grid-cols-12 gap-2 items-center text-xs pt-1 border-t border-black/5">
                        <div className="col-span-3 md:col-span-2">
                          <label className="text-[10px] text-[#737373] block mb-0.5">Unit Price</label>
                          <input
                            type="number"
                            value={item.unitPrice}
                            onChange={(e) => handleUpdateItemField(item.id, 'unitPrice', Number(e.target.value))}
                            className="w-full bg-white text-xs font-medium p-1.5 rounded shadow-border focus-ring text-[#171717]"
                          />
                        </div>

                        <div className="col-span-2 md:col-span-2">
                          <label className="text-[10px] text-[#737373] block mb-0.5">Qty / Unit</label>
                          <div className="flex items-center gap-1">
                            <input
                              type="number"
                              min="1"
                              value={item.qty}
                              onChange={(e) => handleUpdateItemField(item.id, 'qty', Number(e.target.value))}
                              className="w-full bg-white text-xs font-medium p-1.5 rounded shadow-border focus-ring text-[#171717]"
                            />
                          </div>
                        </div>

                        <div className="col-span-2 md:col-span-2">
                          <label className="text-[10px] text-[#737373] block mb-0.5">Disc %</label>
                          <input
                            type="number"
                            min="0"
                            max="100"
                            value={item.discountPercent || 0}
                            onChange={(e) => handleUpdateItemField(item.id, 'discountPercent', Number(e.target.value))}
                            className="w-full bg-white text-xs font-medium p-1.5 rounded shadow-border focus-ring text-[#171717]"
                          />
                        </div>

                        <div className="col-span-3 md:col-span-4">
                          <label className="text-[10px] text-[#737373] block mb-0.5">Warranty / Specs / Notes</label>
                          <input
                            type="text"
                            value={item.warranty || ''}
                            onChange={(e) => handleUpdateItemField(item.id, 'warranty', e.target.value)}
                            placeholder="e.g. 1 Year Replacement Warranty"
                            className="w-full bg-white text-xs font-medium p-1.5 rounded shadow-border focus-ring text-[#171717]"
                          />
                        </div>

                        <div className="col-span-2 md:col-span-2 text-right font-mono font-semibold text-[#171717]">
                          <div>{currencySymbol}{item.total.toLocaleString()}</div>
                          {items.length > 1 && (
                            <button
                              type="button"
                              onClick={() => handleRemoveItemRow(item.id)}
                              className="text-red-500 hover:text-red-700 text-[10px] mt-0.5 underline cursor-pointer"
                            >
                              Remove
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Invoice Overall Discount */}
              <div className="bg-[#FAFAFA] p-3 rounded-xl shadow-border grid grid-cols-1 md:grid-cols-3 gap-3 items-center text-xs">
                <div>
                  <label className="text-[10px] font-medium text-[#737373] block mb-1">Invoice Level Discount</label>
                  <div className="flex items-center gap-2">
                    <select
                      value={discountType}
                      onChange={(e) => setDiscountType(e.target.value as any)}
                      className="bg-white p-1.5 text-xs font-medium rounded shadow-border focus-ring text-[#171717]"
                    >
                      <option value="flat">Flat ({currencySymbol})</option>
                      <option value="percent">Percent (%)</option>
                    </select>
                    <input
                      type="number"
                      min="0"
                      value={discountValue}
                      onChange={(e) => setDiscountValue(Number(e.target.value))}
                      className="w-full bg-white text-xs font-medium p-1.5 rounded shadow-border focus-ring text-[#171717]"
                    />
                  </div>
                </div>

                <div className="col-span-2 text-right space-y-1 font-mono">
                  <div className="text-[#737373]">Subtotal: {currencySymbol}{rawSubtotal.toLocaleString()}</div>
                  {invoiceDiscountAmount > 0 && <div className="text-emerald-700">Discount: -{currencySymbol}{invoiceDiscountAmount.toLocaleString()}</div>}
                  {overallTaxAmount > 0 && <div className="text-[#737373]">VAT ({taxPercent}%): +{currencySymbol}{overallTaxAmount.toLocaleString()}</div>}
                  <div className="text-sm font-semibold text-[#171717]">
                    Grand Total: {currencySymbol}{grandTotal.toLocaleString()}
                  </div>
                </div>
              </div>

              {/* Notes and Terms */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-[#171717] block mb-1">Invoice Notes</label>
                  <textarea
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full bg-[#FAFAFA] text-xs p-2 rounded shadow-border focus-ring text-[#171717]"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-[#171717] block mb-1">Terms & Conditions</label>
                  <textarea
                    rows={2}
                    value={terms}
                    onChange={(e) => setTerms(e.target.value)}
                    className="w-full bg-[#FAFAFA] text-xs p-2 rounded shadow-border focus-ring text-[#171717]"
                  />
                </div>
              </div>

              {/* Footer Actions */}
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
                  className="bg-[#171717] hover:bg-[#000000] text-white text-xs font-medium px-4 py-1.5 rounded shadow-border cursor-pointer"
                >
                  Issue Tax Invoice
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Branding & Company Details Modal */}
      {isEditBrandingModalOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-lg w-full p-5 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b border-black/8 pb-3">
              <div className="flex items-center gap-2">
                <Settings className="w-4 h-4 text-[#0072F5]" />
                <h3 className="text-sm font-semibold text-[#171717]">Company Logo & Header Details (ডাইনামিক সেটিং)</h3>
              </div>
              <button
                onClick={() => setIsEditBrandingModalOpen(false)}
                className="text-[#737373] hover:text-[#171717] text-xs font-semibold"
              >
                ✕
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (onUpdateSettings) {
                  onUpdateSettings(brandingForm);
                }
                setIsEditBrandingModalOpen(false);
              }}
              className="space-y-3 text-xs"
            >
              <div>
                <label className="text-xs font-medium text-[#171717] block mb-1">Company Logo Image URL (লোগো লিংক)</label>
                <div className="flex items-center gap-2">
                  {brandingForm.logoUrl && (
                    <img
                      src={brandingForm.logoUrl}
                      alt="Logo Preview"
                      className="w-10 h-10 object-contain rounded border border-black/8 bg-white p-0.5 shrink-0"
                      onError={(e) => { e.currentTarget.style.display = 'none'; }}
                    />
                  )}
                  <input
                    type="url"
                    placeholder="https://example.com/logo.png"
                    value={brandingForm.logoUrl || ''}
                    onChange={(e) => setBrandingForm({ ...brandingForm, logoUrl: e.target.value })}
                    className="w-full bg-[#FAFAFA] text-xs font-medium p-2 rounded shadow-border focus-ring text-[#171717]"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-medium text-[#171717] block mb-1">Company Trade Name *</label>
                <input
                  type="text"
                  required
                  value={brandingForm.companyName}
                  onChange={(e) => setBrandingForm({ ...brandingForm, companyName: e.target.value })}
                  className="w-full bg-[#FAFAFA] text-xs font-medium p-2 rounded shadow-border focus-ring text-[#171717]"
                />
              </div>

              <div>
                <label className="text-xs font-medium text-[#171717] block mb-1">Tagline / Slogan</label>
                <input
                  type="text"
                  value={brandingForm.tagline || ''}
                  onChange={(e) => setBrandingForm({ ...brandingForm, tagline: e.target.value })}
                  className="w-full bg-[#FAFAFA] text-xs font-medium p-2 rounded shadow-border focus-ring text-[#171717]"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs font-medium text-[#171717] block mb-1">Primary Phone</label>
                  <input
                    type="text"
                    value={brandingForm.phone}
                    onChange={(e) => setBrandingForm({ ...brandingForm, phone: e.target.value })}
                    className="w-full bg-[#FAFAFA] text-xs font-medium p-2 rounded shadow-border focus-ring text-[#171717]"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-[#171717] block mb-1">WhatsApp</label>
                  <input
                    type="text"
                    value={brandingForm.whatsapp || ''}
                    onChange={(e) => setBrandingForm({ ...brandingForm, whatsapp: e.target.value })}
                    className="w-full bg-[#FAFAFA] text-xs font-medium p-2 rounded shadow-border focus-ring text-[#171717]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs font-medium text-[#171717] block mb-1">Email</label>
                  <input
                    type="email"
                    value={brandingForm.email}
                    onChange={(e) => setBrandingForm({ ...brandingForm, email: e.target.value })}
                    className="w-full bg-[#FAFAFA] text-xs font-medium p-2 rounded shadow-border focus-ring text-[#171717]"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-[#171717] block mb-1">Tax / BIN ID</label>
                  <input
                    type="text"
                    value={brandingForm.taxId || ''}
                    onChange={(e) => setBrandingForm({ ...brandingForm, taxId: e.target.value })}
                    className="w-full bg-[#FAFAFA] text-xs font-medium p-2 rounded shadow-border focus-ring text-[#171717]"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-medium text-[#171717] block mb-1">Office Address</label>
                <input
                  type="text"
                  value={brandingForm.address}
                  onChange={(e) => setBrandingForm({ ...brandingForm, address: e.target.value })}
                  className="w-full bg-[#FAFAFA] text-xs font-medium p-2 rounded shadow-border focus-ring text-[#171717]"
                />
              </div>

              <div className="pt-3 border-t border-black/8 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsEditBrandingModalOpen(false)}
                  className="px-3 py-1.5 text-xs text-[#737373] hover:text-[#171717]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-[#171717] hover:bg-[#000000] text-white text-xs font-medium px-4 py-1.5 rounded shadow-border cursor-pointer"
                >
                  Save Branding Details
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
