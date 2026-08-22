<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>BillingRecord POS ERP (Local XAMPP Workspace)</title>
  
  <!-- Web font sheets -->
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500;600&display=swap" rel="stylesheet">
  
  <!-- Tailwind CSS CDN -->
  <script src="https://cdn.tailwindcss.com"></script>
  
  <!-- html2canvas and jsPDF local exporter integrations -->
  <script src="https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js"></script>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js"></script>

  <!-- Lucide icons bundle -->
  <script src="https://unpkg.com/lucide@latest"></script>

  <!-- Tailwind config matching design.md rules -->
  <script>
    if (typeof tailwind !== 'undefined') {
      tailwind.config = {
        theme: {
          extend: {
            fontFamily: {
              sans: ['Inter', 'sans-serif'],
              mono: ['"JetBrains Mono"', 'monospace'],
            },
            colors: {
              canvas: '#FAFAFA',
              primary: '#171717',
              secondary: '#4D4D4D',
              muted: '#8F8F8F',
              accent: '#0072F5',
              'accent-hover': '#005FCC',
            }
          }
        }
      }
    }
  </script>

  <style>
    body {
      background-color: #FAFAFA;
      color: #171717;
      font-family: 'Inter', sans-serif;
    }

    /* Vercel Design Language: Shadow-as-Border technique */
    .shadow-border {
      box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.08);
    }
    .shadow-border-md {
      box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.08), 0 2px 8px -2px rgba(0, 0, 0, 0.06);
    }
    .shadow-border-lg {
      box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.08), 0 8px 16px -4px rgba(0, 0, 0, 0.08);
    }

    /* Vercel Double-Ring Focus State */
    .focus-ring:focus-visible {
      outline: none;
      box-shadow: 0 0 0 2px #FFFFFF, 0 0 0 4px #0072F5 !important;
    }

    /* Prevent number input arrows */
    input::-webkit-outer-spin-button,
    input::-webkit-inner-spin-button {
      -webkit-appearance: none;
      margin: 0;
    }
    input[type=number] {
      -moz-appearance: textfield;
    }

    /* Print styling rules */
    @media print {
      .no-print, header, nav, footer, #main-header, #app-meta-footer, section.no-print, button, .toast-container {
        display: none !important;
      }
      .print-only { display: block !important; }
      body { background: white !important; color: black !important; margin: 0 !important; padding: 0 !important; }
      main { display: block !important; width: 100% !important; margin: 0 !important; padding: 0 !important; }
      #receipt-preview-capture-wrapper { padding: 0 !important; margin: 0 !important; background: transparent !important; }
      #live-receipt-sheet { box-shadow: none !important; border: none !important; width: 100% !important; }
      @page { margin: 0; }
    }
  </style>
</head>
<body class="min-h-screen flex flex-col font-sans antialiased text-[#171717] bg-[#FAFAFA]">

  <!-- Toast Notification System Container -->
  <div id="toast-container" class="no-print fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-sm pointer-events-none"></div>

  <!-- HEADER BAR -->
  <header id="main-header" class="no-print bg-white shadow-border py-3 px-4 sticky top-0 z-40">
    <div class="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-3">
      <!-- Brand & Title -->
      <div class="flex items-center gap-3">
        <div class="w-9 h-9 bg-[#171717] text-white rounded-lg flex items-center justify-center font-semibold text-xs shadow-border shrink-0">
          BR
        </div>
        <div>
          <h1 class="text-sm font-semibold tracking-tight text-[#171717] flex items-center gap-2">
            BILLINGRECORD <span class="px-1.5 py-0.5 bg-[#171717]/8 text-[#171717] rounded text-[10px] font-medium uppercase tracking-wider">POS ERP</span>
          </h1>
          <p class="text-[11px] text-[#4D4D4D] font-normal">POS & ERP Local Desktop Suite • XAMPP Engine</p>
        </div>
      </div>

      <!-- Action & View Controls -->
      <div class="flex items-center gap-2 flex-wrap">
        <!-- Load Saved Invoices DB Dropdown -->
        <div class="relative min-w-[200px] flex items-center">
          <select id="load-saved-invoice-db" onchange="loadReceiptFromDb(this.value)" class="w-full pl-3 pr-7 py-1.5 bg-[#FAFAFA] hover:bg-[#F2F2F2] shadow-border rounded-md text-xs font-normal text-[#171717] focus-ring cursor-pointer appearance-none">
            <option value="">-- Saved Invoices (0) --</option>
          </select>
          <i data-lucide="chevron-down" class="w-3.5 h-3.5 text-[#8F8F8F] absolute right-2.5 pointer-events-none"></i>
        </div>

        <!-- Format presets selectors (A5, A4, 80mm) -->
        <div class="flex bg-[#F2F2F2] p-0.5 rounded-md shadow-border">
          <button onclick="setPageSize('A5')" id="preset-A5" class="px-2.5 py-1 text-[11px] font-medium rounded transition-all bg-white text-[#171717] shadow-border">
            A5
          </button>
          <button onclick="setPageSize('A4')" id="preset-A4" class="px-2.5 py-1 text-[11px] font-medium rounded transition-all text-[#4D4D4D] hover:text-[#171717]">
            A4
          </button>
          <button onclick="setPageSize('80mm')" id="preset-80mm" class="px-2.5 py-1 text-[11px] font-medium rounded transition-all text-[#4D4D4D] hover:text-[#171717]">
            80mm
          </button>
        </div>

        <!-- System Diagnostics Link -->
        <a href="health.php" target="_blank" class="p-1.5 bg-white hover:bg-[#F5F5F5] text-[#4D4D4D] hover:text-[#171717] shadow-border rounded-md transition-colors flex items-center gap-1 text-xs font-medium" title="Open System Diagnostics">
          <i data-lucide="activity" class="w-4 h-4 text-[#0072F5]"></i>
        </a>

        <!-- Settings Modal Trigger -->
        <button onclick="toggleSettingsPanel(true)" class="p-1.5 bg-white hover:bg-[#F5F5F5] text-[#4D4D4D] hover:text-[#171717] shadow-border rounded-md transition-colors cursor-pointer" title="Settings & Products">
          <i data-lucide="settings" class="w-4 h-4"></i>
        </button>
      </div>
    </div>
  </header>

  <!-- NAVIGATION TAB BAR -->
  <nav class="no-print bg-white shadow-border border-t border-black/4 py-1 px-4">
    <div class="max-w-7xl mx-auto flex items-center gap-1 overflow-x-auto no-scrollbar text-xs font-medium text-[#4D4D4D]">
      <button onclick="switchTab('dashboard')" id="tab-nav-dashboard" class="px-3 py-1.5 rounded-md hover:bg-[#F5F5F5] hover:text-[#171717] transition-colors flex items-center gap-1.5 cursor-pointer">
        <i data-lucide="layout-dashboard" class="w-3.5 h-3.5"></i> Dashboard
      </button>
      <button onclick="switchTab('invoice')" id="tab-nav-invoice" class="px-3 py-1.5 rounded-md bg-[#171717] text-white font-medium transition-colors flex items-center gap-1.5 cursor-pointer">
        <i data-lucide="receipt" class="w-3.5 h-3.5"></i> Invoice & POS
      </button>
      <button onclick="switchTab('businesses')" id="tab-nav-businesses" class="px-3 py-1.5 rounded-md hover:bg-[#F5F5F5] hover:text-[#171717] transition-colors flex items-center gap-1.5 cursor-pointer">
        <i data-lucide="store" class="w-3.5 h-3.5"></i> Businesses
      </button>
      <button onclick="switchTab('subscriptions')" id="tab-nav-subscriptions" class="px-3 py-1.5 rounded-md hover:bg-[#F5F5F5] hover:text-[#171717] transition-colors flex items-center gap-1.5 cursor-pointer">
        <i data-lucide="repeat" class="w-3.5 h-3.5"></i> Subscriptions
      </button>
      <button onclick="switchTab('customers')" id="tab-nav-customers" class="px-3 py-1.5 rounded-md hover:bg-[#F5F5F5] hover:text-[#171717] transition-colors flex items-center gap-1.5 cursor-pointer">
        <i data-lucide="users" class="w-3.5 h-3.5"></i> Customers
      </button>
      <button onclick="switchTab('payments')" id="tab-nav-payments" class="px-3 py-1.5 rounded-md hover:bg-[#F5F5F5] hover:text-[#171717] transition-colors flex items-center gap-1.5 cursor-pointer">
        <i data-lucide="credit-card" class="w-3.5 h-3.5"></i> Payments
      </button>
      <button onclick="switchTab('employees')" id="tab-nav-employees" class="px-3 py-1.5 rounded-md hover:bg-[#F5F5F5] hover:text-[#171717] transition-colors flex items-center gap-1.5 cursor-pointer">
        <i data-lucide="user-check" class="w-3.5 h-3.5"></i> Employees
      </button>
      <button onclick="switchTab('expenses')" id="tab-nav-expenses" class="px-3 py-1.5 rounded-md hover:bg-[#F5F5F5] hover:text-[#171717] transition-colors flex items-center gap-1.5 cursor-pointer">
        <i data-lucide="wallet" class="w-3.5 h-3.5"></i> Expenses
      </button>
      <button onclick="switchTab('users')" id="tab-nav-users" class="px-3 py-1.5 rounded-md hover:bg-[#F5F5F5] hover:text-[#171717] transition-colors flex items-center gap-1.5 cursor-pointer">
        <i data-lucide="shield" class="w-3.5 h-3.5"></i> Team & Staff
      </button>
      <button onclick="switchTab('reports')" id="tab-nav-reports" class="px-3 py-1.5 rounded-md hover:bg-[#F5F5F5] hover:text-[#171717] transition-colors flex items-center gap-1.5 cursor-pointer">
        <i data-lucide="bar-chart-3" class="w-3.5 h-3.5"></i> Reports
      </button>
    </div>
  </nav>

  <!-- MAIN WORKSPACE VIEWS -->
  <main class="flex-1 w-full max-w-7xl mx-auto p-4 mb-12">

    <!-- VIEW 0: DASHBOARD OVERVIEW -->
    <div id="view-dashboard" class="hidden space-y-5">
      <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 text-xs">
        <div class="bg-white p-4 rounded-lg shadow-border">
          <div class="flex items-center justify-between text-[#8F8F8F] text-[10px] font-medium uppercase tracking-wider">
            <span>Total Billed</span>
            <i data-lucide="receipt" class="w-4 h-4 text-[#0072F5]"></i>
          </div>
          <p id="dash-billed" class="text-xl font-semibold text-[#171717] font-mono mt-2">৳0.00</p>
          <span class="text-[10px] text-[#4D4D4D] mt-1 block">Invoiced revenue</span>
        </div>
        <div class="bg-white p-4 rounded-lg shadow-border">
          <div class="flex items-center justify-between text-[#8F8F8F] text-[10px] font-medium uppercase tracking-wider">
            <span>Cash Collected</span>
            <i data-lucide="check-circle" class="w-4 h-4 text-emerald-600"></i>
          </div>
          <p id="dash-collected" class="text-xl font-semibold text-emerald-600 font-mono mt-2">৳0.00</p>
          <span class="text-[10px] text-[#4D4D4D] mt-1 block">Realized payments</span>
        </div>
        <div class="bg-white p-4 rounded-lg shadow-border">
          <div class="flex items-center justify-between text-[#8F8F8F] text-[10px] font-medium uppercase tracking-wider">
            <span>Pending Dues</span>
            <i data-lucide="alert-circle" class="w-4 h-4 text-amber-600"></i>
          </div>
          <p id="dash-due" class="text-xl font-semibold text-amber-600 font-mono mt-2">৳0.00</p>
          <span class="text-[10px] text-[#4D4D4D] mt-1 block">Receivables</span>
        </div>
        <div class="bg-white p-4 rounded-lg shadow-border">
          <div class="flex items-center justify-between text-[#8F8F8F] text-[10px] font-medium uppercase tracking-wider">
            <span>Net Profit</span>
            <i data-lucide="trending-up" class="w-4 h-4 text-[#171717]"></i>
          </div>
          <p id="dash-profit" class="text-xl font-semibold text-[#171717] font-mono mt-2">৳0.00</p>
          <span class="text-[10px] text-[#4D4D4D] mt-1 block">Revenue minus expense</span>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div class="lg:col-span-2 bg-white shadow-border rounded-lg p-4 space-y-3">
          <div class="flex justify-between items-center">
            <h3 class="text-xs font-semibold text-[#171717]">Recent Outlets & Invoices</h3>
            <button onclick="switchTab('invoice')" class="text-xs text-[#0072F5] hover:underline cursor-pointer">Create Invoice &rarr;</button>
          </div>
          <div class="overflow-x-auto">
            <table class="w-full text-left text-xs divide-y divide-black/8">
              <thead class="bg-[#FAFAFA] text-[#4D4D4D] uppercase font-medium">
                <tr>
                  <th class="p-2">Invoice #</th>
                  <th class="p-2">Client</th>
                  <th class="p-2 text-right">Total</th>
                  <th class="p-2 text-right">Due</th>
                </tr>
              </thead>
              <tbody id="dash-recent-invoices" class="divide-y divide-black/4">
                <tr><td colspan="4" class="p-3 text-center text-[#8F8F8F]">Loading recent invoices...</td></tr>
              </tbody>
            </table>
          </div>
        </div>

        <div class="bg-white shadow-border rounded-lg p-4 space-y-3">
          <h3 class="text-xs font-semibold text-[#171717]">System Health & Logs</h3>
          <div id="dash-recent-logs" class="space-y-2 text-xs">
            <p class="text-[#8F8F8F]">Loading activity logs...</p>
          </div>
        </div>
      </div>
    </div>

    <!-- VIEW 1: INVOICE GENERATOR -->
    <div id="view-invoice" class="grid grid-cols-1 lg:grid-cols-12 gap-5">
      <!-- LEFT COLUMN: INPUT FORM -->
      <section class="no-print lg:col-span-6 bg-white shadow-border rounded-lg p-4 flex flex-col justify-between space-y-4">
        <div class="space-y-4">
          <div class="flex justify-between items-center pb-2 border-b border-black/8">
            <h2 class="text-xs font-semibold uppercase tracking-wider text-[#171717] flex items-center gap-1.5">
              <i data-lucide="edit-3" class="w-4 h-4 text-[#0072F5]"></i> Receipt Information
            </h2>
            <button onclick="resetReceiptForm()" class="text-[11px] text-[#4D4D4D] hover:text-[#171717] transition-colors flex items-center gap-1 font-medium cursor-pointer">
              <i data-lucide="rotate-ccw" class="w-3.5 h-3.5"></i> Reset Form
            </button>
          </div>

          <!-- Metadata input row -->
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div>
              <label class="block text-[10px] font-medium text-[#4D4D4D] uppercase tracking-wider mb-1">Receipt Number</label>
              <input type="text" id="input-receipt-no" oninput="updateLiveReceipt()" class="w-full px-2.5 py-1.5 bg-[#FAFAFA] shadow-border rounded font-mono text-xs focus-ring" placeholder="POS-001">
            </div>
            <div>
              <label class="block text-[10px] font-medium text-[#4D4D4D] uppercase tracking-wider mb-1">Invoice Date</label>
              <input type="date" id="input-date" oninput="updateLiveReceipt()" class="w-full px-2.5 py-1.5 bg-[#FAFAFA] shadow-border rounded text-xs focus-ring">
            </div>
            <div>
              <label class="block text-[10px] font-medium text-[#4D4D4D] uppercase tracking-wider mb-1">Invoice Time</label>
              <input type="text" id="input-time" oninput="updateLiveReceipt()" class="w-full px-2.5 py-1.5 bg-[#FAFAFA] shadow-border rounded text-xs focus-ring" placeholder="04:20 PM">
            </div>
          </div>

          <!-- Customer details segment -->
          <div class="bg-[#FAFAFA] shadow-border rounded-lg p-3 space-y-3">
            <div class="text-[10px] font-medium text-[#4D4D4D] uppercase tracking-wider flex items-center gap-1">
              <i data-lucide="user" class="w-3.5 h-3.5 text-[#0072F5]"></i> Customer Details
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label class="block text-[10px] font-medium text-[#8F8F8F] uppercase mb-0.5">Name</label>
                <input type="text" id="input-customer-name" oninput="updateLiveReceipt()" class="w-full px-2.5 py-1.5 bg-white shadow-border rounded text-xs focus-ring" placeholder="Walk-in Customer">
              </div>
              <div>
                <label class="block text-[10px] font-medium text-[#8F8F8F] uppercase mb-0.5">Phone</label>
                <input type="text" id="input-customer-phone" oninput="updateLiveReceipt()" class="w-full px-2.5 py-1.5 bg-white shadow-border rounded text-xs focus-ring" placeholder="01711-XXXXXX">
              </div>
            </div>
            <div>
              <label class="block text-[10px] font-medium text-[#8F8F8F] uppercase mb-0.5">Address / Note</label>
              <input type="text" id="input-customer-address" oninput="updateLiveReceipt()" class="w-full px-2.5 py-1.5 bg-white shadow-border rounded text-xs focus-ring" placeholder="Sylhet, Bangladesh">
            </div>
          </div>

          <!-- Line Items Section -->
          <div class="space-y-2">
            <div class="flex justify-between items-center">
              <h3 class="text-xs font-semibold uppercase tracking-wider text-[#171717]">
                Line Items
              </h3>
              <button onclick="addLineItemRow()" class="px-2.5 py-1 bg-[#171717] hover:bg-black text-white rounded text-[11px] font-medium flex items-center gap-1 transition-colors cursor-pointer">
                <i data-lucide="plus" class="w-3.5 h-3.5"></i> Add Row
              </button>
            </div>

            <!-- Scrollable List of Rows -->
            <div id="lines-rows-container" class="space-y-2 max-h-[300px] overflow-y-auto pr-1">
              <!-- Dynamically populated -->
            </div>
          </div>

          <!-- Calculations -->
          <div class="pt-3 border-t border-black/8 grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
            <div>
              <label class="block text-[10px] font-medium text-[#4D4D4D] uppercase tracking-wider mb-1">Tax (%)</label>
              <input type="number" id="input-tax" oninput="calculateAggregates()" class="w-full px-2.5 py-1.5 bg-[#FAFAFA] shadow-border rounded text-xs focus-ring" placeholder="0%">
            </div>
            <div>
              <div class="flex justify-between items-center mb-1">
                <label id="label-overall-discount" class="block text-[10px] font-medium text-[#4D4D4D] uppercase tracking-wider">Discount</label>
                <div class="flex items-center gap-1">
                  <button type="button" onclick="toggleOverallDiscountType('percent')" id="btn-overall-disc-percent" class="px-1.5 py-0.5 rounded text-[9px] font-medium bg-[#171717] text-white">%</button>
                  <button type="button" onclick="toggleOverallDiscountType('flat')" id="btn-overall-disc-flat" class="px-1.5 py-0.5 rounded text-[9px] font-medium bg-[#FAFAFA] text-[#4D4D4D] hover:bg-[#EBEBEB]">৳</button>
                </div>
              </div>
              <input type="number" id="input-overall-discount" oninput="calculateAggregates()" class="w-full px-2.5 py-1.5 bg-[#FAFAFA] shadow-border rounded text-xs focus-ring" placeholder="0">
            </div>
            <div>
              <label class="block text-[10px] font-medium text-[#4D4D4D] uppercase tracking-wider mb-1">Payment Method</label>
              <select id="input-payment-method" onchange="updateLiveReceipt()" class="w-full px-2.5 py-1.5 bg-[#FAFAFA] shadow-border rounded text-xs focus-ring cursor-pointer">
                <option value="Cash">Cash (৳)</option>
                <option value="bKash">bKash (MFS)</option>
                <option value="Rocket">Rocket (MFS)</option>
                <option value="Nagad">Nagad (MFS)</option>
                <option value="Card">Bank Card</option>
                <option value="Due Ledger">Due Ledger</option>
              </select>
            </div>
          </div>

          <!-- Paid Amount -->
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div>
              <div class="flex justify-between items-center mb-1">
                <label class="block text-[10px] font-medium text-[#4D4D4D] uppercase tracking-wider">Amount Paid (৳)</label>
                <button type="button" onclick="payReceiptInFull()" class="text-[10px] text-[#0072F5] hover:underline font-medium cursor-pointer">Paid in Full</button>
              </div>
              <input type="number" id="input-amount-paid" oninput="updateLiveReceipt()" class="w-full px-2.5 py-1.5 bg-[#FAFAFA] shadow-border rounded text-xs focus-ring font-medium text-[#171717]" placeholder="0">
            </div>
            <div>
              <label class="block text-[10px] font-medium text-[#4D4D4D] uppercase tracking-wider mb-1">Terms / Note</label>
              <input type="text" id="input-note" oninput="updateLiveReceipt()" class="w-full px-2.5 py-1.5 bg-[#FAFAFA] shadow-border rounded text-xs focus-ring" placeholder="Invoice warranty notes...">
            </div>
          </div>
        </div>
      </section>

      <!-- RIGHT COLUMN: DYNAMIC PRINT PREVIEW -->
      <section class="lg:col-span-6 flex flex-col gap-4">
        <!-- Top bar indicator -->
        <div class="no-print bg-white p-3 shadow-border rounded-lg flex items-center justify-between">
          <div class="flex items-center gap-2">
            <i data-lucide="eye" class="text-[#0072F5] w-4 h-4"></i>
            <div>
              <h3 class="text-xs font-semibold text-[#171717]">Dynamic Print Sheet Preview</h3>
              <p class="text-[10px] text-[#4D4D4D]">Page Format: <span id="label-active-format" class="font-medium text-[#0072F5]">A5</span></p>
            </div>
          </div>
          <span id="settlement-label" class="px-2 py-0.5 text-[10px] rounded-full font-medium bg-[#F2F2F2] text-[#4D4D4D]">Settled</span>
        </div>

        <!-- Renderable Sheet Canvas Container -->
        <div class="relative shadow-border rounded-lg overflow-hidden flex-1 bg-[#FAFAFA] min-h-[400px] p-2 sm:p-4">
          <div id="receipt-preview-capture-wrapper" class="w-full flex justify-center">
            <div id="live-receipt-sheet" class="bg-white shadow-border-md p-5 text-[#171717] w-full max-w-[500px] text-xs font-sans relative flex flex-col justify-between min-h-[550px]">
              
              <!-- Sheet Header -->
              <div>
                <div class="text-center mb-4 pb-3 border-b border-black/8">
                  <div id="invoice-logo-wrapper" class="hidden justify-center mb-2">
                    <img id="invoice-logo-image" src="" alt="Brand Logo" class="max-h-12 object-contain max-w-[160px]">
                  </div>
                  <h1 id="invoice-logo-fallback" class="text-xl font-semibold tracking-tight text-[#171717] font-sans">BILLINGRECORD</h1>
                  <p id="invoice-tagline" class="text-[10px] text-[#4D4D4D] font-medium uppercase mt-0.5">POS Software & Hardware Solutions</p>
                  
                  <div class="text-[9px] text-[#4D4D4D] mt-1.5 space-y-0.5 leading-relaxed">
                    <p id="invoice-address">39 Prottoy, Raynagor, Sylhet-3100, Bangladesh</p>
                    <p>Sales: <span id="invoice-sales-phone">+880 96 43 17179</span> | Service: <span id="invoice-service-phone">+880 96 43 217721</span></p>
                  </div>
                </div>

                <!-- Customer Meta -->
                <div class="grid grid-cols-2 gap-2 mb-4 text-[10px] border-b border-black/8 pb-3">
                  <div>
                    <h3 class="font-medium text-[#8F8F8F] uppercase text-[9px] mb-1">Bill To</h3>
                    <p id="preview-cust-name" class="font-semibold text-[#171717]">Walk-in Customer</p>
                    <p id="preview-cust-phone" class="font-mono text-[#4D4D4D]"></p>
                    <p id="preview-cust-address" class="text-[#4D4D4D] italic"></p>
                  </div>
                  <div class="text-right font-mono">
                    <h3 class="font-medium text-[#8F8F8F] uppercase text-[9px] mb-1 font-sans">Invoice Meta</h3>
                    <p>No: <span id="preview-receipt-no" class="font-semibold text-[#171717]">POS-001</span></p>
                    <p>Date: <span id="preview-date">2026-08-11</span></p>
                    <p>Time: <span id="preview-time">04:20 PM</span></p>
                  </div>
                </div>

                <!-- Items Table -->
                <div class="mb-4">
                  <table class="w-full text-left border-collapse text-[10px]">
                    <thead>
                      <tr class="border-b border-black/12 font-medium text-[#4D4D4D] uppercase">
                        <th class="py-1">Item</th>
                        <th class="py-1 text-right font-mono">MRP</th>
                        <th class="py-1 text-right font-mono">Disc</th>
                        <th class="py-1 text-center">Qty</th>
                        <th class="py-1 text-right font-mono text-[#171717]">Total</th>
                      </tr>
                    </thead>
                    <tbody id="preview-items-body" class="divide-y divide-black/4">
                      <!-- Rendered dynamically -->
                    </tbody>
                  </table>
                </div>

                <!-- Totals -->
                <div class="flex justify-end mb-4 pt-2 border-t border-black/8">
                  <div class="w-48 space-y-1 text-[11px] text-[#4D4D4D]">
                    <div class="flex justify-between"><span>Subtotal:</span><span id="preview-subtotal" class="font-mono text-[#171717]">৳0.00</span></div>
                    <div id="preview-tax-row" class="hidden justify-between"><span>Tax (<span id="preview-tax-percent">0</span>%):</span><span id="preview-tax-value" class="font-mono">৳0.00</span></div>
                    <div id="preview-overall-disc-row" class="hidden justify-between text-emerald-700"><span>Discount:</span><span id="preview-overall-disc-value" class="font-mono">-৳0.00</span></div>
                    <div class="flex justify-between py-1 border-t border-b border-black/12 font-semibold text-[#171717]"><span>Grand Total:</span><span id="preview-grand-total" class="font-mono text-xs">৳0.00</span></div>
                    <div class="flex justify-between pt-0.5"><span>Paid (<span id="preview-pay-method">Cash</span>):</span><span id="preview-paid-value" class="font-mono text-[#171717]">৳0.00</span></div>
                    <div id="preview-balance-row" class="flex justify-between font-semibold text-rose-600"><span>Due Balance:</span><span id="preview-balance-value" class="font-mono">৳0.00</span></div>
                  </div>
                </div>
              </div>

              <!-- Signatures -->
              <div class="mt-auto pt-6 border-t border-dashed border-black/12 text-center text-[8px] text-[#8F8F8F]">
                <div class="grid grid-cols-4 gap-1">
                  <div>Received by</div>
                  <div>Prepared by</div>
                  <div>Checked by</div>
                  <div>Authorized by</div>
                </div>
                <div class="mt-2 font-mono text-[7px]">BillingRecord POS Ecosystem</div>
              </div>

            </div>
          </div>

          <!-- Float Action Buttons -->
          <div class="no-print absolute bottom-4 right-4 bg-white/90 backdrop-blur shadow-border-md p-2 rounded-lg flex items-center gap-2">
            <button onclick="saveAndRegisterReceipt()" class="px-3 py-1.5 bg-[#0072F5] hover:bg-[#005FCC] text-white text-xs font-medium rounded-md shadow-border flex items-center gap-1 transition cursor-pointer">
              <i data-lucide="check-circle" class="w-3.5 h-3.5"></i> Save Invoice
            </button>
            <button onclick="downloadReceiptPDF()" class="p-1.5 hover:bg-[#F5F5F5] text-[#4D4D4D] rounded-md transition cursor-pointer" title="Download PDF">
              <i data-lucide="download" class="w-4 h-4"></i>
            </button>
            <button onclick="directBrowserPrint()" class="p-1.5 hover:bg-[#F5F5F5] text-[#4D4D4D] rounded-md transition cursor-pointer" title="Direct Print">
              <i data-lucide="printer" class="w-4 h-4"></i>
            </button>
          </div>
        </div>
      </section>
    </div>

    <!-- VIEW 2: BUSINESS OUTLETS -->
    <div id="view-businesses" class="hidden space-y-4">
      <div class="bg-white shadow-border rounded-lg p-4 flex justify-between items-center">
        <div>
          <h2 class="text-sm font-semibold text-[#171717]">Business Outlets & Retail Clients</h2>
          <p class="text-xs text-[#4D4D4D]">Registered store locations and POS terminals</p>
        </div>
        <button onclick="promptAddBusiness()" class="px-3 py-1.5 bg-[#171717] hover:bg-black text-white text-xs font-medium rounded-md flex items-center gap-1 cursor-pointer">
          <i data-lucide="plus" class="w-3.5 h-3.5"></i> Register Outlet
        </button>
      </div>

      <div class="bg-white shadow-border rounded-lg overflow-hidden">
        <table class="w-full text-left text-xs divide-y divide-black/8">
          <thead class="bg-[#FAFAFA] text-[#4D4D4D] font-medium uppercase">
            <tr>
              <th class="p-3">Business Name</th>
              <th class="p-3">Owner / Contact</th>
              <th class="p-3">Category</th>
              <th class="p-3">Phone</th>
              <th class="p-3">Address</th>
              <th class="p-3 text-right">Terminals</th>
            </tr>
          </thead>
          <tbody id="businesses-table-body" class="divide-y divide-black/4">
            <!-- Populated via JS -->
          </tbody>
        </table>
      </div>
    </div>

    <!-- VIEW 3: SUBSCRIPTIONS MODULE -->
    <div id="view-subscriptions" class="hidden space-y-4">
      <div class="bg-white shadow-border rounded-lg p-4 flex justify-between items-center">
        <div>
          <h2 class="text-sm font-semibold text-[#171717]">Software Subscriptions & Retainers</h2>
          <p class="text-xs text-[#4D4D4D]">Recurring billing cycles and license maintenance</p>
        </div>
        <button onclick="promptAddSubscription()" class="px-3 py-1.5 bg-[#171717] hover:bg-black text-white text-xs font-medium rounded-md flex items-center gap-1 cursor-pointer">
          <i data-lucide="plus" class="w-3.5 h-3.5"></i> Add Plan
        </button>
      </div>

      <div class="bg-white shadow-border rounded-lg overflow-hidden">
        <table class="w-full text-left text-xs divide-y divide-black/8">
          <thead class="bg-[#FAFAFA] text-[#4D4D4D] font-medium uppercase">
            <tr>
              <th class="p-3">Sub #</th>
              <th class="p-3">Client</th>
              <th class="p-3">Plan Name</th>
              <th class="p-3">Cycle</th>
              <th class="p-3">Next Due</th>
              <th class="p-3 text-right">Fee (৳)</th>
            </tr>
          </thead>
          <tbody id="subscriptions-table-body" class="divide-y divide-black/4">
            <!-- Populated via JS -->
          </tbody>
        </table>
      </div>
    </div>

    <!-- VIEW 4: CUSTOMERS MODULE -->
    <div id="view-customers" class="hidden space-y-4">
      <div class="bg-white shadow-border rounded-lg p-4 flex justify-between items-center">
        <div>
          <h2 class="text-sm font-semibold text-[#171717]">Customer Management</h2>
          <p class="text-xs text-[#4D4D4D]">View and manage customer profiles</p>
        </div>
        <button onclick="promptAddCustomer()" class="px-3 py-1.5 bg-[#171717] hover:bg-black text-white text-xs font-medium rounded-md flex items-center gap-1 cursor-pointer">
          <i data-lucide="plus" class="w-3.5 h-3.5"></i> Add Customer
        </button>
      </div>

      <div class="bg-white shadow-border rounded-lg overflow-hidden">
        <table class="w-full text-left text-xs divide-y divide-black/8">
          <thead class="bg-[#FAFAFA] text-[#4D4D4D] font-medium uppercase">
            <tr>
              <th class="p-3">Code</th>
              <th class="p-3">Name</th>
              <th class="p-3">Phone</th>
              <th class="p-3">Company</th>
              <th class="p-3">City</th>
              <th class="p-3 text-right">Status</th>
            </tr>
          </thead>
          <tbody id="customers-table-body" class="divide-y divide-black/4">
            <!-- Populated via JS -->
          </tbody>
        </table>
      </div>
    </div>

    <!-- VIEW 5: PAYMENTS LEDGER -->
    <div id="view-payments" class="hidden space-y-4">
      <div class="bg-white shadow-border rounded-lg p-4 flex justify-between items-center">
        <div>
          <h2 class="text-sm font-semibold text-[#171717]">Payments & Collections Ledger</h2>
          <p class="text-xs text-[#4D4D4D]">Customer due collection receipts and transaction logs</p>
        </div>
        <button onclick="promptCollectPayment()" class="px-3 py-1.5 bg-[#171717] hover:bg-black text-white text-xs font-medium rounded-md flex items-center gap-1 cursor-pointer">
          <i data-lucide="plus" class="w-3.5 h-3.5"></i> Collect Payment
        </button>
      </div>

      <div class="bg-white shadow-border rounded-lg overflow-hidden">
        <table class="w-full text-left text-xs divide-y divide-black/8">
          <thead class="bg-[#FAFAFA] text-[#4D4D4D] font-medium uppercase">
            <tr>
              <th class="p-3">Payment #</th>
              <th class="p-3">Customer / Invoice</th>
              <th class="p-3">Method</th>
              <th class="p-3">Ref / TrxID</th>
              <th class="p-3 text-right">Amount Paid (৳)</th>
            </tr>
          </thead>
          <tbody id="payments-table-body" class="divide-y divide-black/4">
            <!-- Populated via JS -->
          </tbody>
        </table>
      </div>
    </div>

    <!-- VIEW 3: EMPLOYEES MODULE -->
    <div id="view-employees" class="hidden space-y-4">
      <div class="bg-white shadow-border rounded-lg p-4 flex justify-between items-center">
        <div>
          <h2 class="text-sm font-semibold text-[#171717]">Employee Directory & Payroll</h2>
          <p class="text-xs text-[#4D4D4D]">Manage staff records and salary details</p>
        </div>
        <button onclick="promptAddEmployee()" class="px-3 py-1.5 bg-[#171717] hover:bg-black text-white text-xs font-medium rounded-md flex items-center gap-1 cursor-pointer">
          <i data-lucide="plus" class="w-3.5 h-3.5"></i> Add Employee
        </button>
      </div>

      <div class="bg-white shadow-border rounded-lg overflow-hidden">
        <table class="w-full text-left text-xs divide-y divide-black/8">
          <thead class="bg-[#FAFAFA] text-[#4D4D4D] font-medium uppercase">
            <tr>
              <th class="p-3">Code</th>
              <th class="p-3">Name</th>
              <th class="p-3">Designation</th>
              <th class="p-3">Department</th>
              <th class="p-3">Phone</th>
              <th class="p-3 text-right">Salary</th>
            </tr>
          </thead>
          <tbody id="employees-table-body" class="divide-y divide-black/4">
            <!-- Populated via JS -->
          </tbody>
        </table>
      </div>
    </div>

    <!-- VIEW 4: EXPENSES MODULE -->
    <div id="view-expenses" class="hidden space-y-4">
      <div class="bg-white shadow-border rounded-lg p-4 flex justify-between items-center">
        <div>
          <h2 class="text-sm font-semibold text-[#171717]">Expense Ledger</h2>
          <p class="text-xs text-[#4D4D4D]">Track operational expenditures and overheads</p>
        </div>
        <button onclick="promptAddExpense()" class="px-3 py-1.5 bg-[#171717] hover:bg-black text-white text-xs font-medium rounded-md flex items-center gap-1 cursor-pointer">
          <i data-lucide="plus" class="w-3.5 h-3.5"></i> Add Expense
        </button>
      </div>

      <div class="bg-white shadow-border rounded-lg overflow-hidden">
        <table class="w-full text-left text-xs divide-y divide-black/8">
          <thead class="bg-[#FAFAFA] text-[#4D4D4D] font-medium uppercase">
            <tr>
              <th class="p-3">Date</th>
              <th class="p-3">Title</th>
              <th class="p-3">Category</th>
              <th class="p-3">Method</th>
              <th class="p-3 text-right">Amount (৳)</th>
            </tr>
          </thead>
          <tbody id="expenses-table-body" class="divide-y divide-black/4">
            <!-- Populated via JS -->
          </tbody>
        </table>
      </div>
    </div>

    <!-- VIEW 6: TEAM & USERS MODULE -->
    <div id="view-users" class="hidden space-y-4">
      <div class="bg-white shadow-border rounded-lg p-4 flex justify-between items-center">
        <div>
          <h2 class="text-sm font-semibold text-[#171717]">Team Staff Accounts & Access</h2>
          <p class="text-xs text-[#4D4D4D]">Administrator and cashier user management</p>
        </div>
        <button onclick="promptAddUser()" class="px-3 py-1.5 bg-[#171717] hover:bg-black text-white text-xs font-medium rounded-md flex items-center gap-1 cursor-pointer">
          <i data-lucide="plus" class="w-3.5 h-3.5"></i> Add Staff User
        </button>
      </div>

      <div class="bg-white shadow-border rounded-lg overflow-hidden">
        <table class="w-full text-left text-xs divide-y divide-black/8">
          <thead class="bg-[#FAFAFA] text-[#4D4D4D] font-medium uppercase">
            <tr>
              <th class="p-3">Username</th>
              <th class="p-3">Full Name</th>
              <th class="p-3">Email</th>
              <th class="p-3">Role</th>
              <th class="p-3 text-right">Status</th>
            </tr>
          </thead>
          <tbody id="users-table-body" class="divide-y divide-black/4">
            <!-- Populated via JS -->
          </tbody>
        </table>
      </div>
    </div>

    <!-- VIEW 5: REPORTS MODULE -->
    <div id="view-reports" class="hidden space-y-4">
      <div class="bg-white shadow-border rounded-lg p-4">
        <h2 class="text-sm font-semibold text-[#171717]">Financial Summary Report</h2>
        <p class="text-xs text-[#4D4D4D]">Aggregated revenue, expenses, and net earnings overview</p>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 text-xs">
        <div class="bg-white p-4 rounded-lg shadow-border">
          <span class="text-[#8F8F8F] text-[10px] font-medium uppercase">Total Billed</span>
          <p id="report-billed" class="text-lg font-semibold text-[#171717] font-mono mt-1">৳0.00</p>
        </div>
        <div class="bg-white p-4 rounded-lg shadow-border">
          <span class="text-[#8F8F8F] text-[10px] font-medium uppercase">Collected Revenue</span>
          <p id="report-collected" class="text-lg font-semibold text-emerald-600 font-mono mt-1">৳0.00</p>
        </div>
        <div class="bg-white p-4 rounded-lg shadow-border">
          <span class="text-[#8F8F8F] text-[10px] font-medium uppercase">Total Expenses</span>
          <p id="report-expenses" class="text-lg font-semibold text-rose-600 font-mono mt-1">৳0.00</p>
        </div>
        <div class="bg-white p-4 rounded-lg shadow-border">
          <span class="text-[#8F8F8F] text-[10px] font-medium uppercase">Net Profit</span>
          <p id="report-net" class="text-lg font-semibold text-[#0072F5] font-mono mt-1">৳0.00</p>
        </div>
      </div>
    </div>

  </main>

  <!-- SETTINGS MODAL -->
  <div id="settings-sliding-modal" class="no-print fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-xs hidden">
    <div class="absolute inset-0 -z-10" onclick="toggleSettingsPanel(false)"></div>
    <div class="w-full max-w-lg bg-white h-full flex flex-col shadow-border-lg relative">
      <div class="p-4 shadow-border flex items-center justify-between">
        <h2 class="text-sm font-semibold text-[#171717]">Company Settings & Catalog</h2>
        <button onclick="toggleSettingsPanel(false)" class="p-1 hover:bg-[#F5F5F5] rounded cursor-pointer">
          <i data-lucide="x" class="w-4 h-4"></i>
        </button>
      </div>

      <div class="p-4 flex-1 overflow-y-auto space-y-4 text-xs">
        <div class="space-y-2">
          <label class="block text-[10px] font-medium text-[#4D4D4D] uppercase">Company Name</label>
          <input type="text" id="setting-company-name" onchange="pushCompanySettings()" class="w-full px-2.5 py-1.5 bg-[#FAFAFA] shadow-border rounded focus-ring">
        </div>
        <div class="space-y-2">
          <label class="block text-[10px] font-medium text-[#4D4D4D] uppercase">Tagline</label>
          <input type="text" id="setting-tagline" onchange="pushCompanySettings()" class="w-full px-2.5 py-1.5 bg-[#FAFAFA] shadow-border rounded focus-ring">
        </div>
        <div class="space-y-2">
          <label class="block text-[10px] font-medium text-[#4D4D4D] uppercase">Address</label>
          <input type="text" id="setting-address" onchange="pushCompanySettings()" class="w-full px-2.5 py-1.5 bg-[#FAFAFA] shadow-border rounded focus-ring">
        </div>
        <div class="grid grid-cols-2 gap-2">
          <div>
            <label class="block text-[10px] font-medium text-[#4D4D4D] uppercase">Sales Phone</label>
            <input type="text" id="setting-sales-phone" onchange="pushCompanySettings()" class="w-full px-2.5 py-1.5 bg-[#FAFAFA] shadow-border rounded focus-ring">
          </div>
          <div>
            <label class="block text-[10px] font-medium text-[#4D4D4D] uppercase">Service Phone</label>
            <input type="text" id="setting-service-phone" onchange="pushCompanySettings()" class="w-full px-2.5 py-1.5 bg-[#FAFAFA] shadow-border rounded focus-ring">
          </div>
        </div>
      </div>
    </div>
  </div>

  <footer id="app-meta-footer" class="no-print mt-auto bg-white shadow-border py-3 text-center text-[11px] text-[#8F8F8F] font-mono">
    BillingRecord POS Workspace • Standard XAMPP Engine v3.2.0
  </footer>

  <!-- CORE JAVASCRIPT APP CONTROLLER -->
  <script>
    let companySettings = {};
    let productsList = [];
    let savedReceiptsList = [];
    let lineItems = [];
    let pageSize = "A5";

    // Show Toast Notification
    function showToast(message, type = 'success') {
      const container = document.getElementById('toast-container');
      const toast = document.createElement('div');
      const bgClass = type === 'error' ? 'bg-rose-900 text-white' : (type === 'warning' ? 'bg-amber-800 text-white' : 'bg-[#171717] text-white');
      
      toast.className = `p-3 rounded-md shadow-border text-xs font-medium ${bgClass} transition-all duration-300 transform translate-y-2 opacity-0 pointer-events-auto flex items-center justify-between gap-2`;
      toast.innerHTML = `<span>${message}</span><button onclick="this.parentElement.remove()" class="text-white/60 hover:text-white cursor-pointer">&times;</button>`;
      
      container.appendChild(toast);
      setTimeout(() => { toast.classList.remove('translate-y-2', 'opacity-0'); }, 10);
      setTimeout(() => {
        toast.classList.add('opacity-0');
        setTimeout(() => toast.remove(), 300);
      }, 4000);
    }

    // Switch workspace tabs
    function switchTab(tab) {
      const tabs = ['dashboard', 'invoice', 'businesses', 'subscriptions', 'customers', 'payments', 'employees', 'expenses', 'users', 'reports'];
      tabs.forEach(t => {
        const viewEl = document.getElementById(`view-${t}`);
        const navEl = document.getElementById(`tab-nav-${t}`);
        if (viewEl) viewEl.classList.add('hidden');
        if (navEl) {
          navEl.classList.remove('bg-[#171717]', 'text-white');
          navEl.classList.add('hover:bg-[#F5F5F5]', 'hover:text-[#171717]');
        }
      });

      const activeView = document.getElementById(`view-${tab}`);
      const activeNav = document.getElementById(`tab-nav-${tab}`);
      if (activeView) activeView.classList.remove('hidden');
      if (activeNav) {
        activeNav.classList.add('bg-[#171717]', 'text-white');
        activeNav.classList.remove('hover:bg-[#F5F5F5]', 'hover:text-[#171717]');
      }

      if (tab === 'dashboard') fetchDashboard();
      if (tab === 'businesses') fetchBusinesses();
      if (tab === 'subscriptions') fetchSubscriptions();
      if (tab === 'customers') fetchCustomers();
      if (tab === 'payments') fetchPayments();
      if (tab === 'employees') fetchEmployees();
      if (tab === 'expenses') fetchExpenses();
      if (tab === 'users') fetchUsers();
      if (tab === 'reports') fetchReports();
    }

    document.addEventListener("DOMContentLoaded", function() {
      lucide.createIcons();
      document.getElementById('input-date').value = new Date().toISOString().split('T')[0];
      
      const now = new Date();
      let hours = now.getHours();
      let minutes = now.getMinutes();
      const ampm = hours >= 12 ? 'PM' : 'AM';
      hours = hours % 12 || 12;
      minutes = minutes < 10 ? '0' + minutes : minutes;
      document.getElementById('input-time').value = `${hours}:${minutes} ${ampm}`;

      fetchSettings();
      fetchProducts();
      fetchSavedReceiptsList();
      fetchDashboard();
      addLineItemRow();
    });

    function fetchSettings() {
      fetch('api.php?action=get_settings')
        .then(res => res.json())
        .then(payload => {
          if (payload.status === 'success') {
            companySettings = payload.data;
            document.getElementById('setting-company-name').value = companySettings.companyName || '';
            document.getElementById('setting-tagline').value = companySettings.tagline || '';
            document.getElementById('setting-address').value = companySettings.address || '';
            document.getElementById('setting-sales-phone').value = companySettings.phoneSales || '';
            document.getElementById('setting-service-phone').value = companySettings.phoneService || '';
            updateLiveReceipt();
          }
        });
    }

    function fetchProducts() {
      fetch('api.php?action=get_products')
        .then(res => res.json())
        .then(payload => {
          if (payload.status === 'success') {
            productsList = payload.data;
          }
        });
    }

    function fetchSavedReceiptsList() {
      fetch('api.php?action=get_receipts')
        .then(res => res.json())
        .then(payload => {
          if (payload.status === 'success') {
            savedReceiptsList = payload.data;
            const select = document.getElementById('load-saved-invoice-db');
            select.innerHTML = '<option value="">-- Saved Invoices (' + savedReceiptsList.length + ') --</option>';
            savedReceiptsList.forEach(r => {
              select.innerHTML += `<option value="${r.receiptNo}">${r.receiptNo} - ${r.customerName} (৳${parseFloat(r.grandTotal).toFixed(0)})</option>`;
            });
          }
        });
    }

    function addLineItemRow() {
      const index = lineItems.length;
      lineItems.push({ itemName: '', mrp: 0, discountPercent: 0, qty: 1, total: 0 });

      const container = document.getElementById('lines-rows-container');
      const row = document.createElement('div');
      row.id = `line-row-${index}`;
      row.className = 'grid grid-cols-12 gap-1.5 items-center bg-[#FAFAFA] p-2 rounded shadow-border text-xs';
      
      row.innerHTML = `
        <div class="col-span-5">
          <input type="text" placeholder="Item Name" oninput="updateLineItem(${index}, 'itemName', this.value)" class="w-full px-2 py-1 bg-white shadow-border rounded text-xs focus-ring">
        </div>
        <div class="col-span-2">
          <input type="number" placeholder="MRP" oninput="updateLineItem(${index}, 'mrp', this.value)" class="w-full px-2 py-1 bg-white shadow-border rounded text-xs focus-ring" min="0">
        </div>
        <div class="col-span-2">
          <input type="number" placeholder="Disc%" oninput="updateLineItem(${index}, 'discountPercent', this.value)" class="w-full px-2 py-1 bg-white shadow-border rounded text-xs focus-ring" min="0">
        </div>
        <div class="col-span-2">
          <input type="number" value="1" min="1" oninput="updateLineItem(${index}, 'qty', this.value)" class="w-full px-2 py-1 bg-white shadow-border rounded text-xs focus-ring">
        </div>
        <div class="col-span-1 text-right">
          <button onclick="removeLineItemRow(${index})" class="text-rose-600 hover:text-rose-800 p-1 cursor-pointer">&times;</button>
        </div>
      `;
      container.appendChild(row);
      updateLiveReceipt();
    }

    function updateLineItem(index, prop, val) {
      if (!lineItems[index]) return;
      lineItems[index][prop] = prop === 'itemName' ? val : (parseFloat(val) || 0);
      calculateAggregates();
    }

    function removeLineItemRow(index) {
      lineItems.splice(index, 1);
      renderLineRows();
      calculateAggregates();
    }

    function renderLineRows() {
      const container = document.getElementById('lines-rows-container');
      container.innerHTML = '';
      const items = [...lineItems];
      lineItems = [];
      items.forEach((item) => {
        const idx = lineItems.length;
        lineItems.push(item);
        const row = document.createElement('div');
        row.id = `line-row-${idx}`;
        row.className = 'grid grid-cols-12 gap-1.5 items-center bg-[#FAFAFA] p-2 rounded shadow-border text-xs';
        row.innerHTML = `
          <div class="col-span-5">
            <input type="text" value="${item.itemName}" placeholder="Item Name" oninput="updateLineItem(${idx}, 'itemName', this.value)" class="w-full px-2 py-1 bg-white shadow-border rounded text-xs focus-ring">
          </div>
          <div class="col-span-2">
            <input type="number" value="${item.mrp || ''}" placeholder="MRP" oninput="updateLineItem(${idx}, 'mrp', this.value)" class="w-full px-2 py-1 bg-white shadow-border rounded text-xs focus-ring" min="0">
          </div>
          <div class="col-span-2">
            <input type="number" value="${item.discountPercent || ''}" placeholder="Disc%" oninput="updateLineItem(${idx}, 'discountPercent', this.value)" class="w-full px-2 py-1 bg-white shadow-border rounded text-xs focus-ring" min="0">
          </div>
          <div class="col-span-2">
            <input type="number" value="${item.qty || 1}" min="1" oninput="updateLineItem(${idx}, 'qty', this.value)" class="w-full px-2 py-1 bg-white shadow-border rounded text-xs focus-ring">
          </div>
          <div class="col-span-1 text-right">
            <button onclick="removeLineItemRow(${idx})" class="text-rose-600 hover:text-rose-800 p-1 cursor-pointer">&times;</button>
          </div>
        `;
        container.appendChild(row);
      });
      updateLiveReceipt();
    }

    function calculateAggregates() {
      let subtotal = 0;
      lineItems.forEach(item => {
        const mrp = item.mrp || 0;
        const disc = item.discountPercent || 0;
        const qty = item.qty || 1;
        const unit = mrp - (mrp * (disc / 100));
        item.total = unit * qty;
        subtotal += item.total;
      });

      const tax = parseFloat(document.getElementById('input-tax').value) || 0;
      const disc = parseFloat(document.getElementById('input-overall-discount').value) || 0;
      const grandTotal = subtotal + (subtotal * (tax / 100)) - disc;

      updateLiveReceipt(subtotal, grandTotal);
    }

    function updateLiveReceipt(subtotal = 0, grandTotal = 0) {
      document.getElementById('preview-receipt-no').textContent = document.getElementById('input-receipt-no').value || 'POS-001';
      document.getElementById('preview-cust-name').textContent = document.getElementById('input-customer-name').value || 'Walk-in Customer';
      document.getElementById('preview-date').textContent = document.getElementById('input-date').value;
      document.getElementById('preview-time').textContent = document.getElementById('input-time').value;

      const body = document.getElementById('preview-items-body');
      body.innerHTML = '';
      lineItems.forEach(item => {
        if (!item.itemName) return;
        body.innerHTML += `
          <tr class="py-1">
            <td class="py-1 font-medium">${item.itemName}</td>
            <td class="py-1 text-right font-mono">৳${(item.mrp || 0).toFixed(2)}</td>
            <td class="py-1 text-right font-mono">${item.discountPercent || 0}%</td>
            <td class="py-1 text-center">${item.qty || 1}</td>
            <td class="py-1 text-right font-mono text-[#171717] font-medium">৳${(item.total || 0).toFixed(2)}</td>
          </tr>
        `;
      });

      document.getElementById('preview-subtotal').textContent = `৳${subtotal.toFixed(2)}`;
      document.getElementById('preview-grand-total').textContent = `৳${grandTotal.toFixed(2)}`;

      const paid = parseFloat(document.getElementById('input-amount-paid').value) || 0;
      document.getElementById('preview-paid-value').textContent = `৳${paid.toFixed(2)}`;
      
      const due = Math.max(0, grandTotal - paid);
      document.getElementById('preview-balance-value').textContent = `৳${due.toFixed(2)}`;
    }

    function payReceiptInFull() {
      const text = document.getElementById('preview-grand-total').textContent;
      const val = parseFloat(text.replace('৳', '')) || 0;
      document.getElementById('input-amount-paid').value = val;
      updateLiveReceipt();
      showToast('Amount paid set to grand total');
    }

    function saveAndRegisterReceipt() {
      const receiptNo = document.getElementById('input-receipt-no').value || 'POS-001';
      const custName = document.getElementById('input-customer-name').value || 'Walk-in Customer';
      const grandTotalText = document.getElementById('preview-grand-total').textContent;
      const grandTotal = parseFloat(grandTotalText.replace('৳', '')) || 0;
      const amountPaid = parseFloat(document.getElementById('input-amount-paid').value) || 0;

      const payload = {
        receiptNo: receiptNo,
        customerName: custName,
        phone: document.getElementById('input-customer-phone').value,
        address: document.getElementById('input-customer-address').value,
        date: document.getElementById('input-date').value,
        time: document.getElementById('input-time').value,
        subtotal: parseFloat(document.getElementById('preview-subtotal').textContent.replace('৳', '')) || 0,
        taxPercent: parseFloat(document.getElementById('input-tax').value) || 0,
        overallDiscountPercent: parseFloat(document.getElementById('input-overall-discount').value) || 0,
        grandTotal: grandTotal,
        amountPaid: amountPaid,
        paymentMethod: document.getElementById('input-payment-method').value,
        note: document.getElementById('input-note').value,
        items: lineItems.filter(i => i.itemName)
      };

      fetch('api.php?action=save_receipt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })
      .then(res => res.json())
      .then(res => {
        if (res.status === 'success') {
          showToast('Invoice saved successfully to database');
          fetchSavedReceiptsList();
        } else {
          showToast(res.message || 'Error saving invoice', 'error');
        }
      });
    }

    function resetReceiptForm() {
      document.getElementById('input-receipt-no').value = '';
      document.getElementById('input-customer-name').value = '';
      document.getElementById('input-customer-phone').value = '';
      document.getElementById('input-customer-address').value = '';
      document.getElementById('input-amount-paid').value = '';
      lineItems = [];
      document.getElementById('lines-rows-container').innerHTML = '';
      addLineItemRow();
      showToast('Form reset');
    }

    function setPageSize(size) {
      pageSize = size;
      document.getElementById('label-active-format').textContent = size;
      showToast(`Format set to ${size}`);
    }

    function directBrowserPrint() {
      window.print();
    }

    function toggleSettingsPanel(show) {
      const modal = document.getElementById('settings-sliding-modal');
      if (show) modal.classList.remove('hidden');
      else modal.classList.add('hidden');
    }

    function pushCompanySettings() {
      const payload = {
        companyName: document.getElementById('setting-company-name').value,
        tagline: document.getElementById('setting-tagline').value,
        address: document.getElementById('setting-address').value,
        phoneSales: document.getElementById('setting-sales-phone').value,
        phoneService: document.getElementById('setting-service-phone').value
      };
      fetch('api.php?action=save_settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })
      .then(res => res.json())
      .then(res => {
        if (res.status === 'success') showToast('Settings updated');
      });
    }

    // Customer fetching
    function fetchCustomers() {
      fetch('api.php?action=get_customers')
        .then(res => res.json())
        .then(res => {
          if (res.status === 'success') {
            const tbody = document.getElementById('customers-table-body');
            tbody.innerHTML = '';
            res.data.forEach(c => {
              tbody.innerHTML += `
                <tr>
                  <td class="p-3 font-mono">${c.customerCode || 'CUST-000'}</td>
                  <td class="p-3 font-medium">${c.name}</td>
                  <td class="p-3 font-mono">${c.phone}</td>
                  <td class="p-3">${c.companyName || '-'}</td>
                  <td class="p-3">${c.city || 'Sylhet'}</td>
                  <td class="p-3 text-right"><span class="px-2 py-0.5 rounded-full text-[10px] bg-emerald-100 text-emerald-800">${c.status}</span></td>
                </tr>
              `;
            });
          }
        });
    }

    function promptAddCustomer() {
      const name = prompt('Customer Name:');
      if (!name) return;
      const phone = prompt('Customer Phone:') || '01700-000000';
      fetch('api.php?action=save_customer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, phone })
      })
      .then(res => res.json())
      .then(res => {
        if (res.status === 'success') {
          showToast('Customer saved');
          fetchCustomers();
        }
      });
    }

    function fetchEmployees() {
      fetch('api.php?action=get_employees')
        .then(res => res.json())
        .then(res => {
          if (res.status === 'success') {
            const tbody = document.getElementById('employees-table-body');
            tbody.innerHTML = '';
            res.data.forEach(e => {
              tbody.innerHTML += `
                <tr>
                  <td class="p-3 font-mono">${e.employeeCode}</td>
                  <td class="p-3 font-medium">${e.name}</td>
                  <td class="p-3">${e.designation}</td>
                  <td class="p-3">${e.department}</td>
                  <td class="p-3 font-mono">${e.phone}</td>
                  <td class="p-3 text-right font-mono">৳${parseFloat(e.monthlySalary).toFixed(2)}</td>
                </tr>
              `;
            });
          }
        });
    }

    function promptAddEmployee() {
      const name = prompt('Employee Name:');
      if (!name) return;
      const phone = prompt('Phone:') || '01800-000000';
      const designation = prompt('Designation:') || 'Technician';
      fetch('api.php?action=save_employee', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, phone, designation })
      })
      .then(res => res.json())
      .then(res => {
        if (res.status === 'success') {
          showToast('Employee saved');
          fetchEmployees();
        }
      });
    }

    function fetchExpenses() {
      fetch('api.php?action=get_expenses')
        .then(res => res.json())
        .then(res => {
          if (res.status === 'success') {
            const tbody = document.getElementById('expenses-table-body');
            tbody.innerHTML = '';
            res.data.forEach(ex => {
              tbody.innerHTML += `
                <tr>
                  <td class="p-3 font-mono">${ex.date}</td>
                  <td class="p-3 font-medium">${ex.title}</td>
                  <td class="p-3">${ex.category}</td>
                  <td class="p-3">${ex.paymentMethod}</td>
                  <td class="p-3 text-right font-mono font-medium text-rose-600">৳${parseFloat(ex.amount).toFixed(2)}</td>
                </tr>
              `;
            });
          }
        });
    }

    function promptAddExpense() {
      const title = prompt('Expense Title:');
      if (!title) return;
      const amount = parseFloat(prompt('Amount (৳):')) || 0;
      fetch('api.php?action=save_expense', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, amount, category: 'General' })
      })
      .then(res => res.json())
      .then(res => {
        if (res.status === 'success') {
          showToast('Expense added');
          fetchExpenses();
        }
      });
    }

    function fetchReports() {
      fetch('api.php?action=get_reports')
        .then(res => res.json())
        .then(res => {
          if (res.status === 'success') {
            const d = res.data;
            document.getElementById('report-billed').textContent = `৳${d.totalBilled.toFixed(2)}`;
            document.getElementById('report-collected').textContent = `৳${d.totalCollected.toFixed(2)}`;
            document.getElementById('report-expenses').textContent = `৳${d.totalExpenses.toFixed(2)}`;
            document.getElementById('report-net').textContent = `৳${d.netProfit.toFixed(2)}`;
          }
        });
    }

    function fetchDashboard() {
      fetch('api.php?action=get_dashboard')
        .then(res => res.json())
        .then(res => {
          if (res.status === 'success') {
            const d = res.data;
            document.getElementById('dash-billed').textContent = `৳${parseFloat(d.totalBilled).toFixed(2)}`;
            document.getElementById('dash-collected').textContent = `৳${parseFloat(d.totalCollected).toFixed(2)}`;
            document.getElementById('dash-due').textContent = `৳${parseFloat(d.totalDue).toFixed(2)}`;
            document.getElementById('dash-profit').textContent = `৳${parseFloat(d.netProfit).toFixed(2)}`;

            const recentTbody = document.getElementById('dash-recent-invoices');
            recentTbody.innerHTML = '';
            if (d.recentInvoices && d.recentInvoices.length > 0) {
              d.recentInvoices.forEach(inv => {
                recentTbody.innerHTML += `
                  <tr>
                    <td class="p-2 font-mono font-medium">${inv.receiptNo}</td>
                    <td class="p-2">${inv.customerName}</td>
                    <td class="p-2 text-right font-mono">৳${parseFloat(inv.grandTotal).toFixed(2)}</td>
                    <td class="p-2 text-right font-mono ${inv.dueAmount > 0 ? 'text-amber-600 font-semibold' : 'text-emerald-600'}">৳${parseFloat(inv.dueAmount).toFixed(2)}</td>
                  </tr>
                `;
              });
            } else {
              recentTbody.innerHTML = `<tr><td colspan="4" class="p-3 text-center text-[#8F8F8F]">No invoices generated yet</td></tr>`;
            }

            const logsDiv = document.getElementById('dash-recent-logs');
            logsDiv.innerHTML = '';
            if (d.recentLogs && d.recentLogs.length > 0) {
              d.recentLogs.forEach(l => {
                logsDiv.innerHTML += `
                  <div class="p-2 bg-[#FAFAFA] rounded shadow-border">
                    <span class="font-semibold text-[#171717]">${l.action} ${l.entity}:</span> ${l.details}
                    <span class="block text-[10px] text-[#8F8F8F] font-mono mt-0.5">${l.createdAt}</span>
                  </div>
                `;
              });
            } else {
              logsDiv.innerHTML = `<p class="text-[#8F8F8F]">No activity logs yet</p>`;
            }
          }
        });
    }

    function fetchBusinesses() {
      fetch('api.php?action=get_businesses')
        .then(res => res.json())
        .then(res => {
          if (res.status === 'success') {
            const tbody = document.getElementById('businesses-table-body');
            tbody.innerHTML = '';
            res.data.forEach(b => {
              tbody.innerHTML += `
                <tr>
                  <td class="p-3 font-medium">${b.name}</td>
                  <td class="p-3">${b.ownerName}</td>
                  <td class="p-3"><span class="px-2 py-0.5 rounded text-[10px] bg-[#F5F5F5] font-mono">${b.category}</span></td>
                  <td class="p-3 font-mono">${b.phone || '-'}</td>
                  <td class="p-3">${b.address || 'Sylhet'}</td>
                  <td class="p-3 text-right font-mono font-medium">${b.posTerminals} Terminals</td>
                </tr>
              `;
            });
          }
        });
    }

    function promptAddBusiness() {
      const name = prompt('Business Name:');
      if (!name) return;
      const ownerName = prompt('Owner / Contact Name:') || 'Store Owner';
      const category = prompt('Category (e.g. Supermarket, Pharmacy):') || 'Supermarket';
      const phone = prompt('Phone Number:') || '01700-112233';

      fetch('api.php?action=save_business', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, ownerName, category, phone })
      })
      .then(res => res.json())
      .then(res => {
        if (res.status === 'success') {
          showToast('Business outlet registered');
          fetchBusinesses();
        }
      });
    }

    function fetchSubscriptions() {
      fetch('api.php?action=get_subscriptions')
        .then(res => res.json())
        .then(res => {
          if (res.status === 'success') {
            const tbody = document.getElementById('subscriptions-table-body');
            tbody.innerHTML = '';
            res.data.forEach(s => {
              tbody.innerHTML += `
                <tr>
                  <td class="p-3 font-mono font-medium">${s.subscriptionNo}</td>
                  <td class="p-3">${s.customerName || 'Direct Client'}</td>
                  <td class="p-3 font-medium">${s.planName}</td>
                  <td class="p-3 uppercase font-mono text-[10px]">${s.billingCycle}</td>
                  <td class="p-3 font-mono">${s.nextBillingDate}</td>
                  <td class="p-3 text-right font-mono font-semibold">৳${parseFloat(s.amount).toFixed(2)}</td>
                </tr>
              `;
            });
          }
        });
    }

    function promptAddSubscription() {
      const planName = prompt('Plan Name (e.g. BillingRecord POS Cloud Pro):');
      if (!planName) return;
      const amount = parseFloat(prompt('Monthly Fee (৳):')) || 1500;

      fetch('api.php?action=save_subscription', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ planName, amount, customerId: 1 })
      })
      .then(res => res.json())
      .then(res => {
        if (res.status === 'success') {
          showToast('Subscription retainer created');
          fetchSubscriptions();
        }
      });
    }

    function fetchPayments() {
      fetch('api.php?action=get_payments')
        .then(res => res.json())
        .then(res => {
          if (res.status === 'success') {
            const tbody = document.getElementById('payments-table-body');
            tbody.innerHTML = '';
            res.data.forEach(p => {
              tbody.innerHTML += `
                <tr>
                  <td class="p-3 font-mono font-medium">${p.paymentNo}</td>
                  <td class="p-3">${p.customerName || p.receiptNo || 'Walk-in'}</td>
                  <td class="p-3"><span class="px-2 py-0.5 rounded text-[10px] bg-emerald-100 text-emerald-800 font-mono">${p.paymentMethod}</span></td>
                  <td class="p-3 font-mono">${p.transactionRef || '-'}</td>
                  <td class="p-3 text-right font-mono font-semibold text-emerald-600">৳${parseFloat(p.amount).toFixed(2)}</td>
                </tr>
              `;
            });
          }
        });
    }

    function promptCollectPayment() {
      const amount = parseFloat(prompt('Collected Due Amount (৳):'));
      if (!amount || amount <= 0) return;
      const method = prompt('Payment Method (bKash / Cash / Card):') || 'bKash';
      const ref = prompt('Transaction Ref / TrxID:') || 'TXN-' + Math.floor(Math.random()*1000000);

      fetch('api.php?action=save_payment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount, paymentMethod: method, transactionRef: ref, notes: 'Direct due collection' })
      })
      .then(res => res.json())
      .then(res => {
        if (res.status === 'success') {
          showToast('Payment logged to ledger');
          fetchPayments();
        }
      });
    }

    function fetchUsers() {
      fetch('api.php?action=get_users')
        .then(res => res.json())
        .then(res => {
          if (res.status === 'success') {
            const tbody = document.getElementById('users-table-body');
            tbody.innerHTML = '';
            res.data.forEach(u => {
              tbody.innerHTML += `
                <tr>
                  <td class="p-3 font-mono font-medium">${u.username}</td>
                  <td class="p-3 font-medium">${u.fullName}</td>
                  <td class="p-3 font-mono">${u.email}</td>
                  <td class="p-3"><span class="px-2 py-0.5 rounded text-[10px] bg-[#F5F5F5] font-mono">${u.roleName || 'System Admin'}</span></td>
                  <td class="p-3 text-right"><span class="px-2 py-0.5 rounded-full text-[10px] bg-emerald-100 text-emerald-800">${u.status}</span></td>
                </tr>
              `;
            });
          }
        });
    }

    function promptAddUser() {
      const username = prompt('Username:');
      if (!username) return;
      const fullName = prompt('Full Name:') || 'Staff User';

      fetch('api.php?action=save_user', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, fullName })
      })
      .then(res => res.json())
      .then(res => {
        if (res.status === 'success') {
          showToast('Staff account created');
          fetchUsers();
        }
      });
    }

    function downloadReceiptPDF() {
      showToast('Generating PDF...');
      const element = document.getElementById('live-receipt-sheet');
      html2canvas(element, { scale: 2 }).then(canvas => {
        const imgData = canvas.toDataURL('image/png');
        const pdf = new jspdf.jsPDF('p', 'mm', 'a5');
        const imgProps = pdf.getImageProperties(imgData);
        const pdfWidth = pdf.internal.pageSize.getWidth();
        const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
        pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
        pdf.save(`${document.getElementById('input-receipt-no').value || 'invoice'}.pdf`);
        showToast('PDF downloaded successfully');
      });
    }
  </script>
</body>
</html>
