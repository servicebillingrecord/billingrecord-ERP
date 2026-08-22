# 📘 BILLINGRECORD POS ERP - Complete XAMPP Administrator & Developer Setup Manual

Welcome to **BILLINGRECORD POS ERP**! This comprehensive manual provides step-by-step instructions for running, managing, debugging, maintaining, and deploying the BillingRecord POS ERP software on **XAMPP (Windows / Linux / macOS)** or any standard **LAMP/LEMP web server**.

---

## 📋 Table of Contents
1. [System Architecture Overview](#1-system-architecture-overview)
2. [Server & Software Requirements](#2-server--software-requirements)
3. [XAMPP Installation & Setup](#3-xampp-installation--setup)
4. [Database Creation & Import](#4-database-creation--import)
5. [Configuration Setup (`config.php`)](#5-configuration-setup-configphp)
6. [Accessing the Application](#6-accessing-the-application)
7. [Directory Structure & Permissions](#7-directory-structure--permissions)
8. [System Diagnostic Health Check (`health.php`)](#8-system-diagnostic-health-check-healthphp)
9. [Module Workflows](#9-module-workflows)
   - [Invoice & POS Generator](#invoice--pos-generator)
   - [Customer CRM](#customer-crm)
   - [Employee & Payroll Directory](#employee--payroll-directory)
   - [Expense & Revenue Ledger](#expense--revenue-ledger)
   - [Financial Reporting](#financial-reporting)
10. [Troubleshooting & FAQs](#10-troubleshooting--faqs)
    - [Apache Port 80 Conflict](#apache-port-80-conflict)
    - [MySQL Port 3306 Conflict](#mysql-port-3306-conflict)
    - [MySQL InnoDB Table Corruption Recovery](#mysql-innodb-table-corruption-recovery)
    - [Database Connection Refused](#database-connection-refused)
11. [Security & Error Logging](#11-security--error-logging)
12. [Bangla / Sylheti Setup Summary](#12-bangla--sylheti-setup-summary)

---

## 1. System Architecture Overview
BILLINGRECORD POS ERP is engineered with lightweight, high-performance **PHP 7.4+**, **MySQL / MariaDB**, **PDO Database Abstraction**, and **Tailwind CSS**. It is completely self-contained, requiring zero complex node build scripts at runtime, making it 100% offline-ready for local retail POS terminals and multi-branch servers.

---

## 2. Server & Software Requirements
- **Web Server:** Apache 2.4+ or Nginx
- **PHP Version:** PHP 7.4, 8.0, 8.1, 8.2, or 8.3
- **PHP Extensions:** `pdo`, `pdo_mysql`, `json`, `mbstring`, `gd`
- **Database Server:** MySQL 5.7+ or MariaDB 10.3+
- **Control Panel:** XAMPP, WAMP, MAMP, or cPanel

---

## 3. XAMPP Installation & Setup
1. Download XAMPP for Windows/Linux from [Apache Friends](https://www.apachefriends.org/).
2. Install XAMPP to default directory (e.g. `C:\xampp` on Windows or `/opt/lampp` on Linux).
3. Navigate to `htdocs`:
   - Windows: `C:\xampp\htdocs\`
   - Linux: `/opt/lampp/htdocs/`
4. Create a folder named **`invoice`** (or `billingrecord`).
5. Copy all files from this folder (`index.php`, `config.php`, `api.php`, `health.php`, `database.sql`, `.htaccess`) into `C:\xampp\htdocs\invoice\`.

---

## 4. Database Creation & Import
1. Open XAMPP Control Panel and click **Start** for both **Apache** and **MySQL**.
2. Open your web browser and go to: **[http://localhost/phpmyadmin](http://localhost/phpmyadmin)**.
3. Click **Databases** tab or **New** in the left menu.
4. Enter database name: **`brpos_db`** and set collation to `utf8mb4_unicode_ci`.
5. Click **Create**.
6. Select the newly created `brpos_db` database from the left menu.
7. Click the **Import** tab on the top navigation bar.
8. Click **Choose File** and select `C:\xampp\htdocs\invoice\database.sql`.
9. Scroll down and click **Import**.

---

## 5. Configuration Setup (`config.php`)
Open `C:\xampp\htdocs\invoice\config.php` in any text editor (VS Code, Notepad++). Ensure database credentials match your MySQL installation:

```php
define('DB_HOST', 'localhost');
define('DB_PORT', '3306');
define('DB_USER', 'root');
define('DB_PASS', ''); // Default XAMPP password is empty string
define('DB_NAME', 'brpos_db');
```

---

## 6. Accessing the Application
- Open browser and navigate to: 👉 **[http://localhost/invoice](http://localhost/invoice)**
- To access system diagnostics: 👉 **[http://localhost/invoice/health.php](http://localhost/invoice/health.php)**

---

## 7. Directory Structure & Permissions
```
htdocs/invoice/
├── config.php          # Database connection, timezone & error handlers
├── api.php             # RESTful JSON AJAX endpoint dispatcher
├── index.php           # POS Workspace & ERP module interface
├── health.php          # Diagnostic & system health utility
├── database.sql        # Full database schema & seed catalog
├── .htaccess           # Security & Apache rewrite rules
├── logs/               # Application error logs (auto-created)
└── SETUP.md            # Administrator setup manual
```

---

## 8. System Diagnostic Health Check (`health.php`)
The included `health.php` utility tests:
- Active PHP version and loaded required extensions (`pdo_mysql`, `json`, `mbstring`).
- Active MySQL connection status and table row counts.
- Log folder write permissions.
- Timezone accuracy (`Asia/Dhaka`).

Simply navigate to `http://localhost/invoice/health.php` at any time to verify system integrity!

---

## 9. Module Workflows

### Invoice & POS Generator
- Select items from catalog or enter custom line items.
- Real-time calculations with percentage/flat discounts, tax, and paid amount tracking.
- Print dynamically scaled receipts in **A5**, **A4**, or **80mm Thermal POS Roll** formats.
- Export invoices instantly as downloadable **PDFs**.

### Customer CRM
- Maintain customer profile directory with phone numbers, company names, and addresses.
- Search and load saved invoices per customer.

### Employee & Payroll Directory
- Track employee profiles, designations, monthly salaries, and join dates.

### Expense & Revenue Ledger
- Log operational expenditures (office rent, utility bills, maintenance).

### Financial Reporting
- Real-time overview of Total Billed, Total Collected, Total Expenses, and Net Profit.

---

## 10. Troubleshooting & FAQs

### Apache Port 80 Conflict
If Apache fails to start because Port 80 is occupied (by Skype, IIS, or VMware):
1. Open XAMPP Control Panel.
2. Click **Config** next to Apache -> **httpd.conf**.
3. Find `Listen 80` and change to `Listen 8080`.
4. Find `ServerName localhost:80` and change to `ServerName localhost:8080`.
5. Restart Apache and access app via: `http://localhost:8080/invoice`.

### MySQL Port 3306 Conflict
If MySQL fails to start because Port 3306 is occupied:
1. Open XAMPP Control Panel -> Config next to MySQL -> **my.ini**.
2. Change `port=3306` to `port=3307`.
3. Update `config.php` with `define('DB_PORT', '3307');`.

### MySQL InnoDB Table Corruption Recovery
If MySQL crashes unexpectedly after power loss:
1. In XAMPP, open `xampp/mysql/data/`.
2. Backup the entire `data` folder.
3. Copy all database folders (except `ibdata1`, `mysql`, `performance_schema`) from `data` into `backup`.
4. Replace `data` contents with `backup` contents.

---

## 11. Security & Error Logging
- All SQL queries use **PDO Prepared Statements** with parameterized inputs to eliminate SQL injection risks.
- Inputs are sanitized using `htmlspecialchars` to prevent Cross-Site Scripting (XSS).
- System errors are logged privately to `logs/app_errors.log` rather than displayed on screen in production mode.

---

## 12. Bangla / Sylheti Setup Summary
১. XAMPP ইনস্টল করে `C:\xampp\htdocs\` ফোল্ডারে `invoice` নামের একটি ফোল্ডার বানান।  
২. সমস্ত ফাইল (`index.php`, `config.php`, `api.php`, `health.php`, `database.sql`) `invoice` ফোল্ডারে পেস্ট করুন।  
৩. XAMPP Control Panel থেকে Apache এবং MySQL চালু করুন।  
৪. ব্রাউজারে `http://localhost/phpmyadmin` লিংকে গিয়ে `brpos_db` নামে একটি ডাটাবেস তৈরি করুন এবং `database.sql` ইম্পোর্ট করুন।  
৫. ব্রাউজারে `http://localhost/invoice` ওপেন করুন!
