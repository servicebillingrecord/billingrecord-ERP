# BILLINGRECORD Local POS Receipt System for XAMPP (invoice folder configuration)

This directory contains the fully converted **PHP, HTML, JavaScript, CSS, and MySQL** version of your application. You can run this offline on any local computer using XAMPP, WAMP, or MAMP!

## 🚀 How to Run locally on XAMPP

Follow these extremely simple steps to set up the system on your local machine:

### 1. Copy Files to XAMPP folder
1. Open your XAMPP installation directory (normally `C:\xampp`).
2. Navigate to the `htdocs` folder (`C:\xampp\htdocs`).
3. Create a new folder named **`invoice`**.
4. Copy all files from **this folder** (`index.php`, `config.php`, `api.php`, `database.sql`) into your new `C:\xampp\htdocs\invoice` directory.

### 2. Startup XAMPP Services
1. Open the **XAMPP Control Panel**.
2. Click **Start** next to **Apache** (Web Server).
3. Click **Start** next to **MySQL** (Database Server).

### 3. Import Database to MySQL (phpMyAdmin)
1. Open your web browser and go to: **[http://localhost/phpmyadmin](http://localhost/phpmyadmin)**.
2. Create a database named **`invoice`** (click "New" on the left sidebar and name it **`invoice`**).
3. **IMPORTANT**: Click on your newly created database **`invoice`** in the left sidebar so you are INSIDE the `invoice` database.
4. Click on the **Import** tab at the top.
5. Click **Choose File** and select the clean **`database.sql`** file from your `invoice` folder.
6. Scroll to the bottom and click the **Import** button.
7. Open **`config.php`** file in your text editor and ensure the `'DB_NAME'` is set to `'invoice'`:
   ```php
   define('DB_NAME', 'invoice');
   ```

### 4. Open App in Browser
* Now, simply type the following URL in your browser:  
  👉 **[http://localhost/invoice](http://localhost/invoice)**
  
---

## 📂 Project Architecture Reference

* **`index.php`**: The main user interface. Responsive desk workspace matching your brand theme exactly, with responsive paper sheets scaling, line items controller, and signature blocks.
* **`api.php`**: The central SQL server controller. Handles saving invoices, updating products, uploading base64 logos, and loading saved histories via AJAX.
* **`config.php`**: Secure database connections parameters using PHP PDO patterns.
* **`database.sql`**: Full database schema tables and seed data setup.
* **`README.md`**: Setup manual instructions.

---
### 🇧🇩 Sylheti / Bangla Guidance:
১. আপনার **XAMPP** এর `htdocs` ফোল্ডার এ গিয়ে একটা নতুন ফোল্ডার তৈরি করুন যার নাম দিন `invoice` (`C:\xampp\htdocs\invoice`)।  
২. এই ফোল্ডার থেকে `index.php`, `config.php`, `api.php`, এবং `database.sql` ফাইলগুলো ওই নতুন ফোল্ডারে পেস্ট করুন।  
৩. XAMPP কন্ট্রোল প্যানেল থেকে **Apache** এবং **MySQL** স্টার্ট করুন।  
৪. ব্রাউজারে **[http://localhost/phpmyadmin](http://localhost/phpmyadmin)** লিংকে যান। বাম পাশের মেনু থেকে প্রথমে আপনার তৈরি করা ডেটাবেস **`invoice`** এর উপর ক্লিক করুন। ডেটাবেসের ভেতর ঢুকে তারপর উপরে **Import** ট্যাবে গিয়ে `database.sql` ফাইলটি সিলেক্ট করে ইম্পোর্ট করুন।  
৫. আপনার ডেটাবেসের নাম অনুযায়ী **`config.php`** ফাইলের ১৫ নম্বর লাইনে ডেটাবেসের নাম একই রাখুন (যেমন: `define('DB_NAME', 'invoice');`)।  
৬. এরপর ব্রাউজারে **[http://localhost/invoice](http://localhost/invoice)** লিংকে যান। আপনার সিস্টেম রেডি!

