import React, { useState } from 'react';
import { Settings, Save, Building, CreditCard, RotateCcw, CheckCircle2 } from 'lucide-react';
import { CompanySettings } from '../types';

interface SettingsViewProps {
  settings: CompanySettings;
  onUpdateSettings: (newSettings: CompanySettings) => void;
  onResetData: () => void;
}

export default function SettingsView({
  settings,
  onUpdateSettings,
  onResetData
}: SettingsViewProps) {
  const defaultBankDetails = {
    bankName: 'Dutch-Bangla Bank PLC',
    accountName: 'Billingrecord Technologies Ltd.',
    accountNumber: '115.110.48201',
    branchName: 'Agargaon Branch, Dhaka',
    routingNumber: '090260481',
    bkashMerchant: '01700998877 (Merchant)',
    nagadMerchant: '01800998877 (Merchant)'
  };

  const [formData, setFormData] = useState<CompanySettings>(() => ({
    ...settings,
    bankDetails: {
      ...defaultBankDetails,
      ...(settings?.bankDetails || {})
    }
  }));
  const [isSaved, setIsSaved] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateSettings(formData);
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  return (
    <div className="space-y-6 font-sans max-w-4xl">
      {/* Header */}
      <div>
        <h1 className="text-xl font-semibold text-[#171717] tracking-tight-display">
          System Preferences & Company Profile
        </h1>
        <p className="text-xs text-[#737373]">
          Configure POS Software developer company branding, currency, tax BIN, and payment accounts.
        </p>
      </div>

      {isSaved && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs p-3 rounded-xl flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Company profile settings successfully saved!
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Company Identity */}
        <div className="bg-white p-5 rounded-xl shadow-border space-y-4">
          <h2 className="text-sm font-semibold text-[#171717] flex items-center gap-2 border-b border-black/8 pb-3">
            <Building className="w-4 h-4 text-[#0072F5]" /> POS Company Identity & Tax Registration
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="md:col-span-2">
              <label className="text-xs font-medium text-[#171717] block mb-1">Company Logo Image URL (লোগো লিংক)</label>
              <div className="flex items-center gap-3">
                {formData.logoUrl && (
                  <img
                    src={formData.logoUrl}
                    alt="Logo Preview"
                    className="w-10 h-10 object-contain rounded border border-black/8 bg-white p-0.5"
                    onError={(e) => { e.currentTarget.style.display = 'none'; }}
                  />
                )}
                <input
                  type="url"
                  placeholder="https://example.com/logo.png"
                  value={formData.logoUrl || ''}
                  onChange={(e) => setFormData({ ...formData, logoUrl: e.target.value })}
                  className="w-full bg-[#FAFAFA] text-xs font-medium p-2 rounded shadow-border focus-ring text-[#171717]"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-medium text-[#171717] block mb-1">Company Trade Name *</label>
              <input
                type="text"
                required
                value={formData.companyName}
                onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                className="w-full bg-[#FAFAFA] text-xs font-medium p-2 rounded shadow-border focus-ring text-[#171717]"
              />
            </div>

            <div>
              <label className="text-xs font-medium text-[#171717] block mb-1">Tagline / Slogan</label>
              <input
                type="text"
                value={formData.tagline || ''}
                onChange={(e) => setFormData({ ...formData, tagline: e.target.value })}
                className="w-full bg-[#FAFAFA] text-xs font-medium p-2 rounded shadow-border focus-ring text-[#171717]"
              />
            </div>

            <div>
              <label className="text-xs font-medium text-[#171717] block mb-1">Currency Symbol</label>
              <input
                type="text"
                value={formData.currencySymbol}
                onChange={(e) => setFormData({ ...formData, currencySymbol: e.target.value })}
                className="w-full bg-[#FAFAFA] text-xs font-medium p-2 rounded shadow-border focus-ring text-[#171717]"
              />
            </div>

            <div>
              <label className="text-xs font-medium text-[#171717] block mb-1">Primary Phone Contact</label>
              <input
                type="text"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="w-full bg-[#FAFAFA] text-xs font-medium p-2 rounded shadow-border focus-ring text-[#171717]"
              />
            </div>

            <div>
              <label className="text-xs font-medium text-[#171717] block mb-1">Sales Phone</label>
              <input
                type="text"
                value={formData.salesPhone || ''}
                onChange={(e) => setFormData({ ...formData, salesPhone: e.target.value })}
                className="w-full bg-[#FAFAFA] text-xs font-medium p-2 rounded shadow-border focus-ring text-[#171717]"
              />
            </div>

            <div>
              <label className="text-xs font-medium text-[#171717] block mb-1">Service / Support Phone</label>
              <input
                type="text"
                value={formData.servicePhone || ''}
                onChange={(e) => setFormData({ ...formData, servicePhone: e.target.value })}
                className="w-full bg-[#FAFAFA] text-xs font-medium p-2 rounded shadow-border focus-ring text-[#171717]"
              />
            </div>

            <div>
              <label className="text-xs font-medium text-[#171717] block mb-1">WhatsApp Number</label>
              <input
                type="text"
                value={formData.whatsapp || ''}
                onChange={(e) => setFormData({ ...formData, whatsapp: e.target.value })}
                className="w-full bg-[#FAFAFA] text-xs font-medium p-2 rounded shadow-border focus-ring text-[#171717]"
              />
            </div>

            <div>
              <label className="text-xs font-medium text-[#171717] block mb-1">Support Email</label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full bg-[#FAFAFA] text-xs font-medium p-2 rounded shadow-border focus-ring text-[#171717]"
              />
            </div>

            <div>
              <label className="text-xs font-medium text-[#171717] block mb-1">Website URL</label>
              <input
                type="text"
                value={formData.website || ''}
                onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                className="w-full bg-[#FAFAFA] text-xs font-medium p-2 rounded shadow-border focus-ring text-[#171717]"
              />
            </div>

            <div>
              <label className="text-xs font-medium text-[#171717] block mb-1">Tax / BIN / VAT ID</label>
              <input
                type="text"
                value={formData.taxId}
                onChange={(e) => setFormData({ ...formData, taxId: e.target.value })}
                className="w-full bg-[#FAFAFA] text-xs font-medium p-2 rounded shadow-border focus-ring text-[#171717]"
              />
            </div>

            <div className="md:col-span-2">
              <label className="text-xs font-medium text-[#171717] block mb-1">Office Address</label>
              <input
                type="text"
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                className="w-full bg-[#FAFAFA] text-xs font-medium p-2 rounded shadow-border focus-ring text-[#171717]"
              />
            </div>
          </div>
        </div>

        {/* Bank & Payment Accounts */}
        <div className="bg-white p-5 rounded-xl shadow-border space-y-4">
          <h2 className="text-sm font-semibold text-[#171717] flex items-center gap-2 border-b border-black/8 pb-3">
            <CreditCard className="w-4 h-4 text-[#0072F5]" /> Bank Accounts for Invoice Footers
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-[#171717] block mb-1">Bank Name</label>
              <input
                type="text"
                value={formData.bankDetails?.bankName || ''}
                onChange={(e) => setFormData({
                  ...formData,
                  bankDetails: { ...(formData.bankDetails || defaultBankDetails), bankName: e.target.value }
                })}
                className="w-full bg-[#FAFAFA] text-xs font-medium p-2 rounded shadow-border focus-ring text-[#171717]"
              />
            </div>

            <div>
              <label className="text-xs font-medium text-[#171717] block mb-1">Account Name</label>
              <input
                type="text"
                value={formData.bankDetails?.accountName || ''}
                onChange={(e) => setFormData({
                  ...formData,
                  bankDetails: { ...(formData.bankDetails || defaultBankDetails), accountName: e.target.value }
                })}
                className="w-full bg-[#FAFAFA] text-xs font-medium p-2 rounded shadow-border focus-ring text-[#171717]"
              />
            </div>

            <div>
              <label className="text-xs font-medium text-[#171717] block mb-1">Account Number</label>
              <input
                type="text"
                value={formData.bankDetails?.accountNumber || ''}
                onChange={(e) => setFormData({
                  ...formData,
                  bankDetails: { ...(formData.bankDetails || defaultBankDetails), accountNumber: e.target.value }
                })}
                className="w-full bg-[#FAFAFA] text-xs font-medium p-2 rounded shadow-border focus-ring text-[#171717]"
              />
            </div>

            <div>
              <label className="text-xs font-medium text-[#171717] block mb-1">bKash Merchant Number</label>
              <input
                type="text"
                value={formData.bankDetails?.bkashMerchant || ''}
                onChange={(e) => setFormData({
                  ...formData,
                  bankDetails: { ...(formData.bankDetails || defaultBankDetails), bkashMerchant: e.target.value }
                })}
                className="w-full bg-[#FAFAFA] text-xs font-medium p-2 rounded shadow-border focus-ring text-[#171717]"
              />
            </div>
          </div>
        </div>

        {/* Footer Note */}
        <div className="bg-white p-5 rounded-xl shadow-border space-y-3">
          <label className="text-xs font-semibold text-[#171717] block">Invoice Terms / Footer Note</label>
          <textarea
            rows={2}
            value={formData.invoiceFooterNote}
            onChange={(e) => setFormData({ ...formData, invoiceFooterNote: e.target.value })}
            className="w-full bg-[#FAFAFA] text-xs font-medium p-2 rounded shadow-border focus-ring text-[#171717]"
          />
        </div>

        {/* Save Controls */}
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => {
              if (confirm('Reset system data back to default initial mock state?')) {
                onResetData();
              }
            }}
            className="text-xs font-medium text-red-600 hover:text-red-800 flex items-center gap-1 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset Demo Data
          </button>

          <button
            type="submit"
            className="bg-[#171717] hover:bg-[#000000] text-white text-xs font-semibold px-5 py-2 rounded-lg shadow-border flex items-center gap-1.5 cursor-pointer"
          >
            <Save className="w-4 h-4" /> Save Preferences
          </button>
        </div>
      </form>
    </div>
  );
}
