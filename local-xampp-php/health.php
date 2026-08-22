<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>BillingRecord System Health & Diagnostics</title>
  
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500;600&display=swap" rel="stylesheet">
  <script src="https://cdn.tailwindcss.com"></script>
  <script src="https://unpkg.com/lucide@latest"></script>

  <script>
    if (typeof tailwind !== 'undefined') {
      tailwind.config = {
        theme: {
          extend: {
            fontFamily: {
              sans: ['Inter', 'sans-serif'],
              mono: ['"JetBrains Mono"', 'monospace'],
            }
          }
        }
      }
    }
  </script>

  <style>
    body { background-color: #FAFAFA; color: #171717; }
    .shadow-border { box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.08); }
    .shadow-border-md { box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.08), 0 2px 4px rgba(0,0,0,0.04); }
  </style>
</head>
<body class="p-4 md:p-8 max-w-5xl mx-auto font-sans antialiased">

  <!-- Header Block -->
  <header class="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-black/8">
    <div>
      <div class="flex items-center gap-2">
        <span class="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
        <h1 class="text-xl font-semibold text-[#171717] tracking-tight">System Health & Diagnostic Portal</h1>
      </div>
      <p class="text-xs text-[#4D4D4D] mt-1">XAMPP / PHP Environment Integrity & Database Validation Tool</p>
    </div>
    
    <div class="flex items-center gap-2">
      <a href="index.php" class="px-3 py-1.5 bg-white text-[#171717] hover:bg-[#F5F5F5] text-xs font-medium rounded-md shadow-border transition-colors flex items-center gap-1.5">
        <i data-lucide="arrow-left" class="w-3.5 h-3.5"></i> Back to POS App
      </a>
      <button onclick="runHealthCheck()" class="px-3 py-1.5 bg-[#0072F5] hover:bg-[#005FCC] text-white text-xs font-medium rounded-md shadow-border transition-colors flex items-center gap-1.5 cursor-pointer">
        <i data-lucide="refresh-cw" class="w-3.5 h-3.5"></i> Re-Run Diagnostics
      </button>
    </div>
  </header>

  <!-- Health Grid -->
  <main class="space-y-6">

    <!-- Card 1: Core PHP & Server Meta -->
    <div class="bg-white p-5 rounded-lg shadow-border">
      <h2 class="text-xs font-semibold text-[#171717] uppercase tracking-wider mb-4 flex items-center gap-2">
        <i data-lucide="server" class="w-4 h-4 text-[#0072F5]"></i> Server Runtime Diagnostics
      </h2>

      <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 text-xs">
        <div class="bg-[#FAFAFA] p-3 rounded shadow-border">
          <span class="text-[#8F8F8F] text-[10px] uppercase font-mono block">PHP Version</span>
          <span id="diag-php-version" class="font-mono text-sm font-medium text-[#171717]">Checking...</span>
        </div>
        <div class="bg-[#FAFAFA] p-3 rounded shadow-border">
          <span class="text-[#8F8F8F] text-[10px] uppercase font-mono block">Operating System</span>
          <span id="diag-os" class="font-mono text-sm font-medium text-[#171717]">Checking...</span>
        </div>
        <div class="bg-[#FAFAFA] p-3 rounded shadow-border">
          <span class="text-[#8F8F8F] text-[10px] uppercase font-mono block">Server Timezone</span>
          <span id="diag-tz" class="font-mono text-sm font-medium text-[#171717]">Checking...</span>
        </div>
        <div class="bg-[#FAFAFA] p-3 rounded shadow-border">
          <span class="text-[#8F8F8F] text-[10px] uppercase font-mono block">Log File Status</span>
          <span id="diag-log" class="font-mono text-sm font-medium text-[#171717]">Checking...</span>
        </div>
      </div>
    </div>

    <!-- Card 2: Database Connectivity & Tables -->
    <div class="bg-white p-5 rounded-lg shadow-border">
      <h2 class="text-xs font-semibold text-[#171717] uppercase tracking-wider mb-4 flex items-center gap-2">
        <i data-lucide="database" class="w-4 h-4 text-[#0072F5]"></i> MySQL Database Tables Status
      </h2>

      <div id="db-tables-grid" class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 text-xs">
        <!-- Injected via JavaScript -->
        <div class="p-3 bg-[#FAFAFA] rounded text-center text-[#8F8F8F] col-span-full">Querying database schema...</div>
      </div>
    </div>

    <!-- Card 3: PHP Extensions Checklist -->
    <div class="bg-white p-5 rounded-lg shadow-border">
      <h2 class="text-xs font-semibold text-[#171717] uppercase tracking-wider mb-4 flex items-center gap-2">
        <i data-lucide="check-circle-2" class="w-4 h-4 text-[#0072F5]"></i> Required PHP Extensions
      </h2>

      <div id="extensions-list" class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3 text-xs">
        <!-- Injected via JS -->
      </div>
    </div>

    <!-- Troubleshooting Guide -->
    <div class="bg-white p-5 rounded-lg shadow-border">
      <h2 class="text-xs font-semibold text-[#171717] uppercase tracking-wider mb-3 flex items-center gap-2">
        <i data-lucide="help-circle" class="w-4 h-4 text-[#0072F5]"></i> Quick XAMPP Troubleshooting Instructions
      </h2>
      <ul class="text-xs text-[#4D4D4D] space-y-2 list-disc pl-4 leading-relaxed font-sans">
        <li><strong>MySQL Connection Error:</strong> Open XAMPP Control Panel and ensure MySQL service is turned on (Port 3306).</li>
        <li><strong>Database Missing Error:</strong> Open <a href="http://localhost/phpmyadmin" target="_blank" class="text-[#0072F5] underline">phpMyAdmin</a>, create database named <code class="bg-[#FAFAFA] px-1 rounded font-mono">brpos_db</code>, and import <code class="bg-[#FAFAFA] px-1 rounded font-mono">database.sql</code>.</li>
        <li><strong>Port Conflict (80 or 3306 in use):</strong> Change Apache port to 8080 in XAMPP <code class="bg-[#FAFAFA] px-1 rounded font-mono">httpd.conf</code> or stop Skype/IIS services.</li>
        <li><strong>Log File Directory:</strong> Ensure <code class="bg-[#FAFAFA] px-1 rounded font-mono">logs/</code> folder has write permissions for Apache user.</li>
      </ul>
    </div>

  </main>

  <footer class="mt-8 text-center text-[11px] text-[#8F8F8F] font-mono">
    BILLINGRECORD Diagnostic Service v3.2.0 • PHP + MySQL XAMPP Architecture
  </footer>

  <script>
    function runHealthCheck() {
      fetch('api.php?action=health_check')
        .then(res => res.json())
        .then(payload => {
          if (payload.status === 'success') {
            const env = payload.environment;
            document.getElementById('diag-php-version').textContent = env.phpVersion;
            document.getElementById('diag-os').textContent = env.os;
            document.getElementById('diag-tz').textContent = env.timezone;
            document.getElementById('diag-log').textContent = env.logWritable ? 'Writable (OK)' : 'Read-Only (Warning)';

            // Render extension badges
            const extContainer = document.getElementById('extensions-list');
            extContainer.innerHTML = '';
            for (const [ext, loaded] of Object.entries(env.extensions)) {
              extContainer.innerHTML += `
                <div class="p-2 rounded shadow-border flex items-center justify-between ${loaded ? 'bg-emerald-50 text-emerald-800' : 'bg-rose-50 text-rose-800'}">
                  <span class="font-mono text-[11px] font-medium">${ext}</span>
                  <span class="text-[10px] font-semibold uppercase">${loaded ? '✓ Enabled' : '✗ Missing'}</span>
                </div>
              `;
            }

            // Render table counts
            const grid = document.getElementById('db-tables-grid');
            grid.innerHTML = '';
            for (const [tbl, count] of Object.entries(env.tableCounts)) {
              grid.innerHTML += `
                <div class="bg-[#FAFAFA] p-3 rounded shadow-border">
                  <span class="text-[#8F8F8F] text-[10px] font-mono block truncate">${tbl}</span>
                  <span class="font-mono text-sm font-semibold text-[#171717]">${count} records</span>
                </div>
              `;
            }
          }
        })
        .catch(err => {
          alert('Diagnostic check failed: ' + err.message);
        });
    }

    document.addEventListener("DOMContentLoaded", function() {
      lucide.createIcons();
      runHealthCheck();
    });
  </script>
</body>
</html>
