import React, { useState, useRef } from "react";
import { motion } from "motion/react";
import { 
  X, Plus, Trash2, RotateCcw, Upload, 
  Settings, Check, AlertCircle, ShoppingBag, 
  HelpCircle, Sparkles, Users 
} from "lucide-react";
import { CompanySettings, Product, Customer } from "../data";

interface SettingsPanelProps {
  isOpen: boolean;
  onClose: () => void;
  settings: CompanySettings;
  onSaveSettings: (settings: CompanySettings) => void;
  products: Product[];
  onUpdateProducts: (products: Product[]) => void;
  customers: Customer[];
  onUpdateCustomers: (customers: Customer[]) => void;
  onResetToDefaults: () => void;
}

export default function SettingsPanel({
  isOpen,
  onClose,
  settings,
  onSaveSettings,
  products,
  onUpdateProducts,
  customers,
  onUpdateCustomers,
  onResetToDefaults,
}: SettingsPanelProps) {
  // Tabs for settings
  const [activeTab, setActiveTab] = useState<"company" | "products" | "customers">("company");
  
  // Local settings state
  const [localSettings, setLocalSettings] = useState<CompanySettings>({ ...settings });
  
  // Selected category for adding a new product
  const [newProdName, setNewProdName] = useState("");
  const [newProdMrp, setNewProdMrp] = useState<number | "">("");
  const [newProdCategory, setNewProdCategory] = useState<Product["category"]>("Software");
  
  // Search item for managing products
  const [productSearchQuery, setProductSearchQuery] = useState("");
  const [productFilterCategory, setProductFilterCategory] = useState<string>("All");

  // State to track if we are editing an existing product
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editName, setEditName] = useState("");
  const [editMrp, setEditMrp] = useState<number>(0);
  const [editCategory, setEditCategory] = useState<Product["category"]>("Software");

  // Customers Database Local State
  const [newCustName, setNewCustName] = useState("");
  const [newCustPhone, setNewCustPhone] = useState("");
  const [newCustAddress, setNewCustAddress] = useState("");
  const [custSearchQuery, setCustSearchQuery] = useState("");
  const [customerError, setCustomerError] = useState<string | null>(null);

  const [editingCustIndex, setEditingCustIndex] = useState<number | null>(null);
  const [editCustName, setEditCustName] = useState("");
  const [editCustPhone, setEditCustPhone] = useState("");
  const [editCustAddress, setEditCustAddress] = useState("");

  // Error messages
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [productError, setProductError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Synchronize local settings when settings prop updates
  React.useEffect(() => {
    setLocalSettings({ ...settings });
  }, [settings]);

  if (!isOpen) return null;

  // Handle Input Changes for Company Settings
  const handleSettingChange = (key: keyof CompanySettings, value: any) => {
    const updated = { ...localSettings, [key]: value };
    setLocalSettings(updated);
    onSaveSettings(updated);
    showSuccess("Settings updated successfully!");
  };

  // Show status success helper
  const showSuccess = (msg: string) => {
    setSuccessMsg(msg);
    setTimeout(() => {
      setSuccessMsg(null);
    }, 3000);
  };

  // Handle Logo Upload
  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    setUploadError(null);
    const file = e.target.files?.[0];
    if (!file) return;

    // Check size < 500KB (512,000 bytes)
    if (file.size > 500 * 1024) {
      setUploadError("File too large, use smaller image (< 500KB)");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === "string") {
        handleSettingChange("logoBase64", reader.result);
      }
    };
    reader.onerror = () => {
      setUploadError("Error reading file, please try another image.");
    };
    reader.readAsDataURL(file);
  };

  const removeLogo = () => {
    handleSettingChange("logoBase64", "");
  };

  // Add a new custom product
  const handleAddProduct = (e: React.FormEvent) => {
    e.preventDefault();
    setProductError(null);

    if (!newProdName.trim()) {
      setProductError("Product name cannot be empty");
      return;
    }
    if (newProdMrp === "" || isNaN(Number(newProdMrp)) || Number(newProdMrp) < 0) {
      setProductError("Enter a valid non-negative MRP");
      return;
    }

    // Check if duplicate name exists
    const duplicate = products.find(
      (p) => p.name.toLowerCase() === newProdName.trim().toLowerCase()
    );
    if (duplicate) {
      setProductError("A product with this name already exists");
      return;
    }

    const newProduct: Product = {
      name: newProdName.trim(),
      mrp: Number(newProdMrp),
      category: newProdCategory,
    };

    const updatedList = [newProduct, ...products];
    onUpdateProducts(updatedList);
    
    // Reset fields
    setNewProdName("");
    setNewProdMrp("");
    showSuccess("Added product successfully!");
  };

  // Start inline editing of product
  const startEditProduct = (index: number, product: Product) => {
    setEditingIndex(index);
    setEditName(product.name);
    setEditMrp(product.mrp);
    setEditCategory(product.category);
  };

  // Save edited product
  const saveEditedProduct = (index: number) => {
    if (!editName.trim()) {
      alert("Product name cannot be empty");
      return;
    }

    const updated = [...products];
    updated[index] = {
      name: editName.trim(),
      mrp: Number(editMrp) || 0,
      category: editCategory,
    };

    onUpdateProducts(updated);
    setEditingIndex(null);
    showSuccess("Updated product successfully");
  };

  // Delete product
  const handleDeleteProduct = (index: number) => {
    if (confirm("Are you sure you want to delete this product?")) {
      const updated = products.filter((_, idx) => idx !== index);
      onUpdateProducts(updated);
      showSuccess("Deleted product successfully");
    }
  };

  // Handle Add Customer Info
  const handleAddCustomer = (e: React.FormEvent) => {
    e.preventDefault();
    setCustomerError(null);

    const nameClean = newCustName.trim();
    if (!nameClean) {
      setCustomerError("Customer name cannot be empty");
      return;
    }

    const duplicate = customers.find(c => c.name.toLowerCase() === nameClean.toLowerCase());
    if (duplicate) {
      setCustomerError("A customer with this name already exists");
      return;
    }

    const newCustomer: Customer = {
      id: `c-${Date.now()}`,
      name: nameClean,
      phone: newCustPhone.trim(),
      address: newCustAddress.trim()
    };

    const updated = [newCustomer, ...customers];
    onUpdateCustomers(updated);

    // Reset inputs
    setNewCustName("");
    setNewCustPhone("");
    setNewCustAddress("");
    showSuccess("Saved new customer successfully!");
  };

  const startEditCustomer = (index: number, cust: Customer) => {
    setEditingCustIndex(index);
    setEditCustName(cust.name);
    setEditCustPhone(cust.phone);
    setEditCustAddress(cust.address);
  };

  const saveEditedCustomer = (index: number) => {
    if (!editCustName.trim()) {
      alert("Customer name cannot be empty");
      return;
    }

    const updated = [...customers];
    updated[index] = {
      ...updated[index],
      name: editCustName.trim(),
      phone: editCustPhone.trim(),
      address: editCustAddress.trim(),
    };

    onUpdateCustomers(updated);
    setEditingCustIndex(null);
    showSuccess("Updated customer record successfully!");
  };

  const handleDeleteCustomer = (index: number) => {
    if (confirm("Are you sure you want to delete this customer record?")) {
      const updated = customers.filter((_, idx) => idx !== index);
      onUpdateCustomers(updated);
      showSuccess("Customer record deleted from database.");
    }
  };

  // Filter customers list
  const filteredCustomers = customers.map((c, originalIdx) => ({ c, originalIdx })).filter(
    ({ c }) => {
      const q = custSearchQuery.toLowerCase();
      return (
        c.name.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q) ||
        c.address.toLowerCase().includes(q)
      );
    }
  );

  // Reset all to absolute defaults
  const triggerResetAll = () => {
    if (confirm("Are you sure you want to reset ALL company settings and products back to the original studio defaults? This will erase custom products and brand edits.")) {
      onResetToDefaults();
      showSuccess("Reset completely to billingrecord defaults.");
    }
  };

  // Filter products for the listing
  const filteredProducts = products.map((prd, originalIdx) => ({ prd, originalIdx })).filter(
    ({ prd }) => {
      const matchesSearch = prd.name.toLowerCase().includes(productSearchQuery.toLowerCase());
      const matchesCategory =
        productFilterCategory === "All" || prd.category === productFilterCategory;
      return matchesSearch && matchesCategory;
    }
  );

  return (
    <div id="settings-overlay" className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-xs">
      {/* Background click dismisses */}
      <div className="absolute inset-0 -z-10" onClick={onClose} />

      <motion.div
        initial={{ x: "100%" }}
        animate={{ x: 0 }}
        exit={{ x: "100%" }}
        transition={{ type: "spring", damping: 25, stiffness: 200 }}
        className="w-full max-w-xl bg-white h-full flex flex-col shadow-2xl relative"
      >
        {/* Header */}
        <div id="settings-header" className="p-4 border-b border-gray-100 flex items-center justify-between bg-gray-50/80">
          <div className="flex items-center space-x-2">
            <span className="p-1 rounded bg-[#FF6B00]/10 text-[#FF6B00]">
              <Settings className="w-5 h-5 animate-spin-slow" />
            </span>
            <h2 className="text-lg font-bold text-gray-900 tracking-tight font-sans">
              App & Brand Settings
            </h2>
          </div>
          <button
            id="settings-close-btn"
            onClick={onClose}
            className="p-1.5 hover:bg-gray-100 text-gray-500 hover:text-gray-900 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Selection */}
        <div className="flex border-b border-gray-100 font-sans divide-x divide-gray-100">
          <button
            id="tab-company-btn"
            onClick={() => setActiveTab("company")}
            className={`flex-1 py-3 text-center text-sm font-semibold transition-colors flex justify-center items-center gap-1.5 ${
              activeTab === "company"
                ? "bg-white text-[#FF6B00] border-b-2 border-b-[#FF6B00]"
                : "bg-gray-50 text-gray-600 hover:text-gray-900"
            }`}
          >
            <Sparkles className="w-4 h-4" /> Company & Logo
          </button>
          <button
            id="tab-products-btn"
            onClick={() => setActiveTab("products")}
            className={`flex-1 py-3 text-center text-sm font-semibold transition-colors flex justify-center items-center gap-1.5 ${
              activeTab === "products"
                ? "bg-white text-[#FF6B00] border-b-2 border-b-[#FF6B00]"
                : "bg-gray-50 text-gray-600 hover:text-gray-900"
            }`}
          >
            <ShoppingBag className="w-4 h-4" /> Products
          </button>
          <button
            id="tab-customers-btn"
            onClick={() => setActiveTab("customers")}
            className={`flex-1 py-3 text-center text-sm font-semibold transition-colors flex justify-center items-center gap-1.5 ${
              activeTab === "customers"
                ? "bg-white text-[#FF6B00] border-b-2 border-b-[#FF6B00]"
                : "bg-gray-50 text-gray-600 hover:text-gray-900"
            }`}
          >
            <Users className="w-4 h-4" /> Customers
          </button>
        </div>

        {/* Feedback Messages */}
        {successMsg && (
          <div id="settings-success-alert" className="mx-4 mt-4 p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-md text-xs flex items-center gap-2 font-medium">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
            {successMsg}
          </div>
        )}

        {/* Tab Contents Scrollable container */}
        <div className="flex-1 overflow-y-auto p-4 space-y-5 font-sans">
          {activeTab === "company" && (
            <div id="company-settings-tab" className="space-y-4">
              <div className="bg-[#FF6B00]/5 border border-[#FF6B00]/10 p-3.5 rounded-lg">
                <span className="text-[11px] uppercase tracking-wider text-[#FF6B00] font-bold block mb-1">
                  Logo Branding
                </span>
                <p className="text-xs text-gray-600 mb-3 leading-relaxed">
                  Upload a PNG/JPG company logo. Recommended format: clear white background, landscape or square aspect, maximum size 500KB.
                </p>

                <div className="flex items-center gap-4">
                  {localSettings.logoBase64 ? (
                    <div className="relative group rounded border border-gray-200 bg-white p-1 max-w-[124px]">
                      <img
                        src={localSettings.logoBase64}
                        alt="Logo Thumbnail"
                        className="h-14 object-contain max-w-full rounded"
                      />
                      <button
                        onClick={removeLogo}
                        type="button"
                        className="absolute -top-2 -right-2 bg-red-600 text-white rounded-full p-0.5 shadow-md hover:bg-red-700 hover:scale-105 transition-all"
                        title="Remove Logo"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : (
                    <div className="h-16 w-32 border-2 border-dashed border-gray-200 bg-gray-50 rounded flex flex-col items-center justify-center text-gray-400">
                      <HelpCircle className="w-6 h-6 mb-0.5 text-gray-300" />
                      <span className="text-[10px]">No Logo Loaded</span>
                    </div>
                  )}

                  <div className="flex-1">
                    <button
                      id="upload-logo-trigger"
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-gray-300 text-gray-700 text-xs font-semibold rounded hover:bg-gray-50 active:bg-gray-100 transition shadow-xs cursor-pointer"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      Choose Logo File
                    </button>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/png, image/jpeg, image/gif"
                      className="hidden"
                      onChange={handleLogoUpload}
                    />
                    <div className="text-[10px] text-gray-500 mt-1">
                      Max file size: 500KB. Base64 encoded in local state.
                    </div>
                  </div>
                </div>

                {uploadError && (
                  <div className="mt-3 p-2 bg-rose-50 border border-rose-100 text-rose-700 text-xs rounded flex items-center gap-1.5">
                    <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />
                    <span>{uploadError}</span>
                  </div>
                )}
              </div>

              {/* Company Info Fields */}
              <div className="space-y-3.5">
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                    Company Name
                  </label>
                  <input
                    type="text"
                    value={localSettings.companyName}
                    onChange={(e) => handleSettingChange("companyName", e.target.value)}
                    className="w-full px-3 py-2 border border-gray-200 rounded text-sm focus:outline-hidden focus:border-[#FF6B00] bg-gray-50 hover:bg-white focus:bg-white text-gray-900 font-medium"
                    placeholder="BILLINGRECORD"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                    Tagline (Slogan / Subtitle)
                  </label>
                  <input
                    type="text"
                    value={localSettings.tagline}
                    onChange={(e) => handleSettingChange("tagline", e.target.value)}
                    className="w-full px-3 py-2 border border-gray-200 rounded text-sm focus:outline-hidden focus:border-[#FF6B00] bg-gray-50 hover:bg-white focus:bg-white text-gray-900"
                    placeholder="POS Software & Hardware Solutions"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                    Full Address
                  </label>
                  <input
                    type="text"
                    value={localSettings.address}
                    onChange={(e) => handleSettingChange("address", e.target.value)}
                    className="w-full px-3 py-2 border border-gray-200 rounded text-sm focus:outline-hidden focus:border-[#FF6B00] bg-gray-50 hover:bg-white focus:bg-white text-gray-900"
                    placeholder="39 Prottoy, Raynagor, Sylhet-3100, Bangladesh"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                      Sales Contact
                    </label>
                    <input
                      type="text"
                      value={localSettings.phoneSales}
                      onChange={(e) => handleSettingChange("phoneSales", e.target.value)}
                      className="w-full px-3 py-2 border border-gray-200 rounded text-sm focus:outline-hidden focus:border-[#FF6B00] bg-gray-50 hover:bg-white focus:bg-white text-gray-900"
                      placeholder="+880 96 43 17179"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                      Service Contact
                    </label>
                    <input
                      type="text"
                      value={localSettings.phoneService}
                      onChange={(e) => handleSettingChange("phoneService", e.target.value)}
                      className="w-full px-3 py-2 border border-gray-200 rounded text-sm focus:outline-hidden focus:border-[#FF6B00] bg-gray-50 hover:bg-white focus:bg-white text-gray-900"
                      placeholder="+880 96 43 217721"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                      WhatsApp Number
                    </label>
                    <input
                      type="text"
                      value={localSettings.whatsapp}
                      onChange={(e) => handleSettingChange("whatsapp", e.target.value)}
                      className="w-full px-3 py-2 border border-gray-200 rounded text-sm focus:outline-hidden focus:border-[#FF6B00] bg-gray-50 hover:bg-white focus:bg-white text-gray-900"
                      placeholder="01353 030304"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                      Email Address
                    </label>
                    <input
                      type="email"
                      value={localSettings.email}
                      onChange={(e) => handleSettingChange("email", e.target.value)}
                      className="w-full px-3 py-2 border border-gray-200 rounded text-sm focus:outline-hidden focus:border-[#FF6B00] bg-gray-50 hover:bg-white focus:bg-white text-gray-900"
                      placeholder="jsyl80@me.com"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">
                    Website URL
                  </label>
                  <input
                    type="text"
                    value={localSettings.web}
                    onChange={(e) => handleSettingChange("web", e.target.value)}
                    className="w-full px-3 py-2 border border-gray-200 rounded text-sm focus:outline-hidden focus:border-[#FF6B00] bg-gray-50 hover:bg-white focus:bg-white text-gray-900"
                    placeholder="billingrecord.com"
                  />
                </div>
              </div>
            </div>
          )}

          {activeTab === "products" && (
            <div id="products-settings-tab" className="space-y-4">
              {/* Add Product Form */}
              <form
                id="add-product-form"
                onSubmit={handleAddProduct}
                className="bg-gray-50 p-3.5 border border-gray-200 rounded-lg space-y-3"
              >
                <div className="font-semibold text-xs text-gray-800 uppercase tracking-wider">
                  Add New Product / Package
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="md:col-span-2">
                    <label className="block text-[10px] font-bold text-gray-500 uppercase mb-0.5">
                      Name
                    </label>
                    <input
                      type="text"
                      value={newProdName}
                      onChange={(e) => setNewProdName(e.target.value)}
                      placeholder="e.g. BRPOS Advanced Software"
                      className="w-full px-2 py-1.5 bg-white border border-gray-200 rounded text-xs text-gray-900 focus:outline-hidden focus:border-[#FF6B00]"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-gray-500 uppercase mb-0.5">
                      Price (MRP in ৳)
                    </label>
                    <input
                      type="number"
                      value={newProdMrp}
                      onChange={(e) => {
                        const val = e.target.value;
                        setNewProdMrp(val === "" ? "" : Number(val));
                      }}
                      placeholder="e.g. 5000"
                      min="0"
                      className="w-full px-2 py-1.5 bg-white border border-gray-200 rounded text-xs text-gray-900 focus:outline-hidden focus:border-[#FF6B00]"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-gray-500 uppercase mb-0.5">
                      Category
                    </label>
                    <select
                      value={newProdCategory}
                      onChange={(e) => setNewProdCategory(e.target.value as Product["category"])}
                      className="w-full px-2 py-1.5 bg-white border border-gray-200 rounded text-xs text-gray-900 focus:outline-hidden focus:border-[#FF6B00]"
                    >
                      <option value="Software">Software</option>
                      <option value="Hardware">Hardware</option>
                      <option value="Anti-theft">Anti-theft</option>
                      <option value="Consumables">Consumables</option>
                      <option value="Custom">Custom</option>
                    </select>
                  </div>
                </div>

                {productError && (
                  <div className="p-2 bg-rose-50 border border-rose-100 text-rose-700 text-[11px] rounded flex items-center gap-1.5">
                    <AlertCircle className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                    <span>{productError}</span>
                  </div>
                )}

                <button
                  id="add-product-submit"
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-[#FF6B00] hover:bg-[#E56000] text-white text-xs font-semibold rounded shadow-xs cursor-pointer transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Save To Database
                </button>
              </form>

              {/* Product List Filter & Search */}
              <div className="space-y-2">
                <div className="flex gap-2">
                  <div className="flex-1">
                    <input
                      type="text"
                      value={productSearchQuery}
                      onChange={(e) => setProductSearchQuery(e.target.value)}
                      placeholder="Search active database..."
                      className="w-full px-2.5 py-1.5 border border-gray-200 rounded text-xs text-gray-900 focus:outline-hidden focus:border-[#FF6B00]"
                    />
                  </div>
                  <div>
                    <select
                      value={productFilterCategory}
                      onChange={(e) => setProductFilterCategory(e.target.value)}
                      className="px-2 py-1.5 border border-gray-200 rounded text-xs text-gray-700 focus:outline-hidden focus:border-[#FF6B00]"
                    >
                      <option value="All">All Categories</option>
                      <option value="Software">Software</option>
                      <option value="Hardware">Hardware</option>
                      <option value="Anti-theft">Anti-theft</option>
                      <option value="Consumables">Consumables</option>
                      <option value="Custom">Custom</option>
                    </select>
                  </div>
                </div>

                {/* Products Table/List */}
                <div className="border border-gray-200 rounded-lg overflow-hidden max-h-72 overflow-y-auto">
                  <table className="w-full text-left text-xs divide-y divide-gray-100">
                    <thead className="bg-gray-50 text-gray-600 font-bold">
                      <tr>
                        <th className="p-2">Item Info</th>
                        <th className="p-2 text-right">MRP (৳)</th>
                        <th className="p-2 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {filteredProducts.length > 0 ? (
                        filteredProducts.map(({ prd, originalIdx }) => {
                          const isEditing = editingIndex === originalIdx;
                          return (
                            <tr key={originalIdx} className="hover:bg-gray-50">
                              {isEditing ? (
                                <td colSpan={3} className="p-2.5 bg-[#FF6B00]/5">
                                  <div className="space-y-2">
                                    <input
                                      type="text"
                                      value={editName}
                                      onChange={(e) => setEditName(e.target.value)}
                                      className="w-full px-2 py-1 bg-white border border-gray-300 rounded text-xs text-gray-900 focus:outline-hidden focus:border-[#FF6B00]"
                                    />
                                    <div className="flex gap-2">
                                      <div className="flex-1">
                                        <input
                                          type="number"
                                          value={editMrp}
                                          onChange={(e) => setEditMrp(Number(e.target.value) || 0)}
                                          className="w-full px-2 py-1 bg-white border border-gray-300 rounded text-xs text-gray-900 focus:outline-hidden"
                                        />
                                      </div>
                                      <div>
                                        <select
                                          value={editCategory}
                                          onChange={(e) => setEditCategory(e.target.value as Product["category"])}
                                          className="px-2 py-1 bg-white border border-gray-300 rounded text-xs text-gray-700"
                                        >
                                          <option value="Software">Software</option>
                                          <option value="Hardware">Hardware</option>
                                          <option value="Anti-theft">Anti-theft</option>
                                          <option value="Consumables">Consumables</option>
                                          <option value="Custom">Custom</option>
                                        </select>
                                      </div>
                                      <button
                                        onClick={() => saveEditedProduct(originalIdx)}
                                        className="p-1 px-2.5 bg-[#FF6B00] text-white rounded text-xs font-semibold hover:bg-[#E56000]"
                                      >
                                        Save
                                      </button>
                                      <button
                                        onClick={() => setEditingIndex(null)}
                                        className="p-1 px-2 border border-gray-300 text-gray-700 bg-white rounded text-xs hover:bg-gray-50"
                                      >
                                        Cancel
                                      </button>
                                    </div>
                                  </div>
                                </td>
                              ) : (
                                <>
                                  <td className="p-2 max-w-[240px]">
                                    <div className="font-semibold text-gray-900 truncate">
                                      {prd.name}
                                    </div>
                                    <div className="text-[10px] text-[#FF6B00]">
                                      {prd.category}
                                    </div>
                                  </td>
                                  <td className="p-2 text-right font-mono text-gray-900 font-medium">
                                    ৳{prd.mrp.toLocaleString()}
                                  </td>
                                  <td className="p-2 text-right">
                                    <div className="inline-flex gap-2">
                                      <button
                                        onClick={() => startEditProduct(originalIdx, prd)}
                                        className="text-gray-500 hover:text-blue-600 transition"
                                        title="Edit Product"
                                      >
                                        Edit
                                      </button>
                                      <button
                                        onClick={() => handleDeleteProduct(originalIdx)}
                                        className="text-gray-400 hover:text-red-600 transition"
                                        title="Delete"
                                      >
                                        <Trash2 className="w-3.5 h-3.5" />
                                      </button>
                                    </div>
                                  </td>
                                </>
                              )}
                            </tr>
                          );
                        })
                      ) : (
                        <tr>
                          <td colSpan={3} className="p-4 text-center text-gray-400 text-xs italic">
                            No matching products found.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>

                <div className="text-[10px] text-gray-500 bg-gray-50 p-2 rounded">
                  💡 Custom products are immediately available in the Combo Dropdowns of your invoice form item selector index.
                </div>
              </div>
            </div>
          )}

          {activeTab === "customers" && (
            <div id="customers-settings-tab" className="space-y-4">
              {/* Add Customer Form */}
              <form
                id="add-customer-form"
                onSubmit={handleAddCustomer}
                className="bg-gray-50 p-3.5 border border-gray-200 rounded-lg space-y-3"
              >
                <div className="font-semibold text-xs text-gray-800 uppercase tracking-wider">
                  Add New Customer
                </div>

                <div className="space-y-2.5">
                  <div>
                    <label className="block text-[10px] font-bold text-gray-500 uppercase mb-0.5">
                      Customer Name *
                    </label>
                    <input
                      type="text"
                      value={newCustName}
                      onChange={(e) => setNewCustName(e.target.value)}
                      placeholder="e.g. Tanvir Rahman"
                      className="w-full px-2.5 py-1.5 bg-white border border-gray-200 rounded text-xs text-gray-900 focus:outline-hidden focus:border-[#FF6B00]"
                    />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-[10px] font-bold text-gray-500 uppercase mb-0.5">
                        Phone Number
                      </label>
                      <input
                        type="tel"
                        value={newCustPhone}
                        onChange={(e) => setNewCustPhone(e.target.value)}
                        placeholder="e.g. 01712000000"
                        className="w-full px-2.5 py-1.5 bg-white border border-gray-200 rounded text-xs text-gray-900 focus:outline-hidden focus:border-[#FF6B00] font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-gray-500 uppercase mb-0.5">
                        Address
                      </label>
                      <input
                        type="text"
                        value={newCustAddress}
                        onChange={(e) => setNewCustAddress(e.target.value)}
                        placeholder="e.g. Raynagor, Sylhet"
                        className="w-full px-2.5 py-1.5 bg-white border border-gray-200 rounded text-xs text-gray-900 focus:outline-hidden focus:border-[#FF6B00]"
                      />
                    </div>
                  </div>
                </div>

                {customerError && (
                  <div className="p-2 bg-rose-50 border border-rose-100 text-rose-700 text-[11px] rounded flex items-center gap-1.5">
                    <AlertCircle className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                    <span>{customerError}</span>
                  </div>
                )}

                <button
                  id="add-customer-submit"
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-[#FF6B00] hover:bg-[#E56000] text-white text-xs font-semibold rounded shadow-xs cursor-pointer transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Save Customer to Database
                </button>
              </form>

              {/* Customer List Search */}
              <div className="space-y-2">
                <input
                  type="text"
                  value={custSearchQuery}
                  onChange={(e) => setCustSearchQuery(e.target.value)}
                  placeholder="Search customer records..."
                  className="w-full px-2.5 py-1.5 border border-gray-200 rounded text-xs text-gray-900 focus:outline-hidden focus:border-[#FF6B00]"
                />

                {/* Customers Table */}
                <div className="border border-gray-200 rounded-lg overflow-hidden max-h-72 overflow-y-auto w-full">
                  <table className="w-full text-left text-xs divide-y divide-gray-100">
                    <thead className="bg-gray-50 text-gray-600 font-bold">
                      <tr>
                        <th className="p-2">Customer Info</th>
                        <th className="p-2">Contact Details</th>
                        <th className="p-2 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {filteredCustomers.length > 0 ? (
                        filteredCustomers.map(({ c, originalIdx }) => {
                          const isEditing = editingCustIndex === originalIdx;
                          return (
                            <tr key={originalIdx} className="hover:bg-gray-50">
                              {isEditing ? (
                                <td colSpan={3} className="p-2.5 bg-[#FF6B00]/5">
                                  <div className="space-y-2">
                                    <div className="space-y-1.5">
                                      <label className="block text-[9px] font-black uppercase text-gray-400">Name</label>
                                      <input
                                        type="text"
                                        value={editCustName}
                                        onChange={(e) => setEditCustName(e.target.value)}
                                        className="w-full px-2 py-1 bg-white border border-gray-300 rounded text-xs text-gray-900 focus:outline-hidden focus:border-[#FF6B00]"
                                      />
                                    </div>
                                    <div className="grid grid-cols-2 gap-2">
                                      <div>
                                        <label className="block text-[9px] font-black uppercase text-gray-400">Phone</label>
                                        <input
                                          type="text"
                                          value={editCustPhone}
                                          onChange={(e) => setEditCustPhone(e.target.value)}
                                          className="w-full px-2 py-1 bg-white border border-gray-300 rounded text-xs text-gray-900 focus:outline-hidden focus:border-[#FF6B00] font-mono"
                                        />
                                      </div>
                                      <div>
                                        <label className="block text-[9px] font-black uppercase text-gray-400">Address</label>
                                        <input
                                          type="text"
                                          value={editCustAddress}
                                          onChange={(e) => setEditCustAddress(e.target.value)}
                                          className="w-full px-2 py-1 bg-white border border-gray-300 rounded text-xs text-gray-900 focus:outline-hidden focus:border-[#FF6B00]"
                                        />
                                      </div>
                                    </div>
                                    <div className="flex gap-2 justify-end pt-1">
                                      <button
                                        type="button"
                                        onClick={() => saveEditedCustomer(originalIdx)}
                                        className="p-1 px-2.5 bg-[#FF6B00] text-white rounded text-xs font-semibold hover:bg-[#E56000]"
                                      >
                                        Save
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => setEditingCustIndex(null)}
                                        className="p-1 px-2 border border-gray-300 text-gray-700 bg-white rounded text-xs hover:bg-gray-50"
                                      >
                                        Cancel
                                      </button>
                                    </div>
                                  </div>
                                </td>
                              ) : (
                                <>
                                  <td className="p-2">
                                    <div className="font-semibold text-gray-900">
                                      {c.name}
                                    </div>
                                    {c.address && (
                                      <div className="text-[10px] text-gray-500 truncate max-w-[170px]">
                                        🏠 {c.address}
                                      </div>
                                    )}
                                  </td>
                                  <td className="p-2">
                                    <span className="font-mono text-gray-800 text-[10px] bg-gray-100 px-1.5 py-0.5 rounded block w-fit">
                                      {c.phone || "No phone"}
                                    </span>
                                  </td>
                                  <td className="p-2 text-right">
                                    <div className="inline-flex gap-2">
                                      <button
                                        type="button"
                                        onClick={() => startEditCustomer(originalIdx, c)}
                                        className="text-gray-500 hover:text-blue-600 transition text-xs"
                                        title="Edit Customer"
                                      >
                                        Edit
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => handleDeleteCustomer(originalIdx)}
                                        className="text-gray-400 hover:text-red-600 transition"
                                        title="Delete Customer"
                                      >
                                        <Trash2 className="w-3.5 h-3.5" />
                                      </button>
                                    </div>
                                  </td>
                                </>
                              )}
                            </tr>
                          );
                        })
                      ) : (
                        <tr>
                          <td colSpan={3} className="p-4 text-center text-gray-400 text-xs italic">
                            No matching customers found.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>

                <div className="text-[10px] text-gray-500 bg-gray-50 p-2 rounded">
                  💡 Customers saved here are available directly for selection in the main invoice generator.
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer actions inside settings */}
        <div className="p-4 border-t border-gray-100 bg-gray-50 flex justify-between gap-3">
          <button
            id="reset-defaults-btn"
            onClick={triggerResetAll}
            className="inline-flex items-center gap-1.5 px-3 py-2 border border-gray-200 bg-white text-rose-600 hover:bg-rose-50 text-xs font-semibold rounded transition shadow-xs cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset to Defaults
          </button>

          <button
            id="close-settings-bottom"
            onClick={onClose}
            className="px-5 py-2 bg-gray-900 hover:bg-black text-white text-xs font-semibold rounded transition cursor-pointer"
          >
            Done Editing
          </button>
        </div>
      </motion.div>
    </div>
  );
}
