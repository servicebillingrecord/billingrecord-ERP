-- =========================================================
-- BILLINGRECORD DATABASE ARCHITECTURE FOR XAMPP (MySQL/MariaDB)
-- Import this SQL in PHPMyAdmin (http://localhost/phpmyadmin)
-- Version: 3.2.0
-- =========================================================

SET FOREIGN_KEY_CHECKS = 0;

-- 1. Company Brand Settings Table
CREATE TABLE IF NOT EXISTS `company_settings` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `companyName` VARCHAR(150) NOT NULL DEFAULT 'BILLINGRECORD',
  `tagline` VARCHAR(255) NOT NULL DEFAULT 'POS Software & Hardware Solutions',
  `address` VARCHAR(255) NOT NULL DEFAULT '39 Prottoy, Raynagor, Sylhet-3100, Bangladesh',
  `phoneSales` VARCHAR(50) NOT NULL DEFAULT '+880 96 43 17179',
  `phoneService` VARCHAR(50) NOT NULL DEFAULT '+880 96 43 217721',
  `whatsapp` VARCHAR(50) NOT NULL DEFAULT '01353 030304',
  `email` VARCHAR(100) NOT NULL DEFAULT 'jsyl80@me.com',
  `web` VARCHAR(100) NOT NULL DEFAULT 'billingrecord.com',
  `logoBase64` LONGTEXT NULL,
  `lastReceiptNo` INT NOT NULL DEFAULT 1,
  `currency` VARCHAR(10) NOT NULL DEFAULT '৳',
  `updatedAt` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO `company_settings` (`id`, `companyName`, `tagline`, `address`, `phoneSales`, `phoneService`, `whatsapp`, `email`, `web`, `logoBase64`, `lastReceiptNo`, `currency`)
VALUES (1, 'BILLINGRECORD', 'POS Software & Hardware Solutions', '39 Prottoy, Raynagor, Sylhet-3100, Bangladesh', '+880 96 43 17179', '+880 96 43 217721', '01353 030304', 'jsyl80@me.com', 'billingrecord.com', '', 1, '৳')
ON DUPLICATE KEY UPDATE `id`=`id`;

-- 2. Products Catalog Table
CREATE TABLE IF NOT EXISTS `products` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(255) UNIQUE NOT NULL,
  `mrp` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  `category` ENUM('Software', 'Hardware', 'Anti-theft', 'Consumables', 'Custom') NOT NULL DEFAULT 'Custom',
  `stock` INT NOT NULL DEFAULT 100,
  `createdAt` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO `products` (`name`, `mrp`, `category`, `stock`) VALUES
('BRPOS Standard Package (Setup)', 7000.00, 'Software', 99),
('BRPOS Premium Package (Setup)', 10000.00, 'Software', 99),
('BRPOS Enterprise Package (Setup)', 12000.00, 'Software', 99),
('BRPOS Offline - Pharmacy/Grocery/Cloth', 15000.00, 'Software', 99),
('BRPOS Offline - Electric/Hardware', 10000.00, 'Software', 99),
('BRPOS Monthly - Standard', 800.00, 'Software', 999),
('BRPOS Monthly - Premium', 1000.00, 'Software', 999),
('BRPOS Monthly - Enterprise', 1500.00, 'Software', 999),
('Touch POS Terminal T6 (i5 7th Gen)', 85000.00, 'Hardware', 15),
('Touch POS Terminal T6 (i5 3rd Gen)', 75000.00, 'Hardware', 12),
('Touch POS Terminal P10 (i5 7th Gen)', 85000.00, 'Hardware', 8),
('POS Printer (TPP-812W)', 9500.00, 'Hardware', 45),
('POS Printer (TPP-809L)', 9500.00, 'Hardware', 30),
('Barcode Scanner BSW-811', 9500.00, 'Hardware', 50),
('Barcode Scanner BSW-800 (with Stand)', 7000.00, 'Hardware', 40),
('Desktop Barcode Scanner BS-800', 9500.00, 'Hardware', 25),
('Handheld Barcode Scanner BS-721', 7000.00, 'Hardware', 60),
('Barcode Label Printer LP 503', 12500.00, 'Hardware', 20),
('Weighing Scale RLS 1100', 45000.00, 'Hardware', 10),
('Cash Drawer R-410', 6500.00, 'Hardware', 35),
('Wireless Keyboard & Mouse X100', 2000.00, 'Hardware', 100),
('AM Antenna (Pair)', 90000.00, 'Anti-theft', 5),
('Soft Tag (per pc)', 2.00, 'Anti-theft', 10000),
('Hard Tag (per pc)', 12.00, 'Anti-theft', 5000),
('Hard Tag Remover', 7000.00, 'Anti-theft', 15),
('Soft Tag Deactivator', 12000.00, 'Anti-theft', 10),
('Barcode Label with Ribbon (roll)', 400.00, 'Consumables', 500),
('Weight Scale Sticker (roll)', 160.00, 'Consumables', 400),
('POS Roll - Thermal (roll)', 60.00, 'Consumables', 2000),
('Premium Membership Card (per pc)', 50.00, 'Consumables', 1000)
ON DUPLICATE KEY UPDATE `mrp`=VALUES(`mrp`), `category`=VALUES(`category`);

-- 3. Customers Master Table
CREATE TABLE IF NOT EXISTS `customers` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `customerCode` VARCHAR(50) UNIQUE NULL,
  `name` VARCHAR(155) NOT NULL,
  `companyName` VARCHAR(155) NULL,
  `phone` VARCHAR(50) NOT NULL,
  `email` VARCHAR(100) NULL,
  `address` VARCHAR(255) NULL,
  `city` VARCHAR(100) DEFAULT 'Sylhet',
  `status` ENUM('active', 'inactive', 'suspended') DEFAULT 'active',
  `notes` TEXT NULL,
  `createdAt` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO `customers` (`id`, `customerCode`, `name`, `companyName`, `phone`, `email`, `address`, `city`, `status`) VALUES
(1, 'CUST-001', 'Anwar Hossain', 'Sylhet Mart Superstore', '01711-223344', 'anwar@sylhetmart.com', 'Zindabazar, Sylhet', 'Sylhet', 'active'),
(2, 'CUST-002', 'Rafiqul Islam', 'Al-Madina Pharmacy', '01819-556677', 'rafiq@madinapharma.bd', 'Chouhatta, Sylhet', 'Sylhet', 'active'),
(3, 'CUST-003', 'Walk-in Customer', 'General Public', '00000-000000', 'walkin@billingrecord.com', 'Counter Sales', 'Sylhet', 'active')
ON DUPLICATE KEY UPDATE `id`=`id`;

-- 4. Business Entities Table
CREATE TABLE IF NOT EXISTS `businesses` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(155) NOT NULL,
  `ownerName` VARCHAR(100) NOT NULL,
  `category` VARCHAR(100) NOT NULL DEFAULT 'Supermarket',
  `phone` VARCHAR(50) NOT NULL,
  `email` VARCHAR(100) NULL,
  `address` VARCHAR(255) NULL,
  `posTerminals` INT NOT NULL DEFAULT 1,
  `status` ENUM('active', 'trial', 'inactive') DEFAULT 'active',
  `createdAt` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO `businesses` (`id`, `name`, `ownerName`, `category`, `phone`, `email`, `address`, `posTerminals`, `status`) VALUES
(1, 'Sylhet Mart Superstore', 'Anwar Hossain', 'Supermarket', '01711-223344', 'contact@sylhetmart.com', 'Zindabazar, Sylhet', 3, 'active'),
(2, 'Al-Madina Pharmacy', 'Rafiqul Islam', 'Pharmacy', '01819-556677', 'contact@madinapharma.bd', 'Chouhatta, Sylhet', 2, 'active')
ON DUPLICATE KEY UPDATE `id`=`id`;

-- 5. Subscriptions Table
CREATE TABLE IF NOT EXISTS `subscriptions` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `subscriptionNo` VARCHAR(50) UNIQUE NOT NULL,
  `customerId` INT NOT NULL,
  `planName` VARCHAR(100) NOT NULL DEFAULT 'BRPOS Monthly - Premium',
  `amount` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  `billingCycle` ENUM('monthly', 'quarterly', 'yearly') DEFAULT 'monthly',
  `startDate` DATE NOT NULL,
  `nextBillingDate` DATE NOT NULL,
  `status` ENUM('active', 'due', 'overdue', 'cancelled') DEFAULT 'active',
  `autoRenew` TINYINT(1) DEFAULT 1,
  `createdAt` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX(`customerId`),
  INDEX(`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO `subscriptions` (`id`, `subscriptionNo`, `customerId`, `planName`, `amount`, `billingCycle`, `startDate`, `nextBillingDate`, `status`) VALUES
(1, 'SUB-2026-001', 1, 'BRPOS Enterprise Package', 1500.00, 'monthly', '2026-01-01', '2026-09-01', 'active'),
(2, 'SUB-2026-002', 2, 'BRPOS Monthly - Premium', 1000.00, 'monthly', '2026-02-15', '2026-09-15', 'active')
ON DUPLICATE KEY UPDATE `id`=`id`;

-- 6. Receipts / Invoices Table
CREATE TABLE IF NOT EXISTS `receipts` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `receiptNo` VARCHAR(50) UNIQUE NOT NULL,
  `date` DATE NOT NULL,
  `time` VARCHAR(15) NULL,
  `customerId` INT NULL,
  `customerName` VARCHAR(155) NOT NULL DEFAULT 'Walk-in Customer',
  `phone` VARCHAR(50) NULL,
  `address` VARCHAR(255) NULL,
  `subtotal` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  `taxPercent` DECIMAL(5,2) NOT NULL DEFAULT 0.00,
  `overallDiscountPercent` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  `overallDiscountType` VARCHAR(20) NOT NULL DEFAULT 'percent',
  `grandTotal` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  `paymentMethod` VARCHAR(50) NOT NULL DEFAULT 'Cash',
  `amountPaid` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  `dueAmount` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  `paymentStatus` ENUM('paid', 'partial', 'due') NOT NULL DEFAULT 'paid',
  `note` TEXT NULL,
  `createdAt` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX(`receiptNo`),
  INDEX(`date`),
  INDEX(`customerName`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 7. Receipt Line Items Table
CREATE TABLE IF NOT EXISTS `receipt_items` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `receiptId` INT NOT NULL,
  `itemName` VARCHAR(255) NOT NULL,
  `category` VARCHAR(50) NOT NULL DEFAULT 'Custom',
  `mrp` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  `discountPercent` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  `discountType` VARCHAR(20) NOT NULL DEFAULT 'percent',
  `unitPrice` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  `qty` INT NOT NULL DEFAULT 1,
  `total` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  INDEX(`receiptId`),
  CONSTRAINT `fk_receipt` FOREIGN KEY (`receiptId`) REFERENCES `receipts`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 8. Payments Ledger Table
CREATE TABLE IF NOT EXISTS `payments` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `paymentNo` VARCHAR(50) UNIQUE NOT NULL,
  `receiptId` INT NULL,
  `customerId` INT NULL,
  `amount` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  `paymentMethod` VARCHAR(50) NOT NULL DEFAULT 'Cash',
  `transactionRef` VARCHAR(100) NULL,
  `paymentDate` DATE NOT NULL,
  `notes` VARCHAR(255) NULL,
  `createdAt` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX(`receiptId`),
  INDEX(`customerId`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 9. Employees Table
CREATE TABLE IF NOT EXISTS `employees` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `employeeCode` VARCHAR(50) UNIQUE NOT NULL,
  `name` VARCHAR(155) NOT NULL,
  `designation` VARCHAR(100) NOT NULL DEFAULT 'POS Technician',
  `department` VARCHAR(100) NOT NULL DEFAULT 'Technical Support',
  `phone` VARCHAR(50) NOT NULL,
  `email` VARCHAR(100) NULL,
  `monthlySalary` DECIMAL(12,2) NOT NULL DEFAULT 20000.00,
  `joinDate` DATE NOT NULL,
  `status` ENUM('active', 'on_leave', 'resigned') DEFAULT 'active',
  `createdAt` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO `employees` (`id`, `employeeCode`, `name`, `designation`, `department`, `phone`, `email`, `monthlySalary`, `joinDate`, `status`) VALUES
(1, 'EMP-101', 'Kamrul Hasan', 'Senior POS Systems Engineer', 'Technical Support', '01755-112233', 'kamrul@billingrecord.com', 35000.00, '2023-01-15', 'active'),
(2, 'EMP-102', 'Nazmul Huda', 'Hardware Specialist', 'Maintenance', '01844-334455', 'nazmul@billingrecord.com', 28000.00, '2023-06-01', 'active')
ON DUPLICATE KEY UPDATE `id`=`id`;

-- 10. Salaries Table
CREATE TABLE IF NOT EXISTS `salaries` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `employeeId` INT NOT NULL,
  `salaryMonth` VARCHAR(20) NOT NULL, -- e.g. 'August 2026'
  `amount` DECIMAL(12,2) NOT NULL,
  `paymentMethod` VARCHAR(50) DEFAULT 'Bank Transfer',
  `paymentDate` DATE NOT NULL,
  `status` ENUM('paid', 'pending') DEFAULT 'paid',
  `notes` VARCHAR(255) NULL,
  `createdAt` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX(`employeeId`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 11. Expenses Table
CREATE TABLE IF NOT EXISTS `expenses` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `title` VARCHAR(255) NOT NULL,
  `category` VARCHAR(100) NOT NULL DEFAULT 'Office Rent',
  `amount` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  `date` DATE NOT NULL,
  `paymentMethod` VARCHAR(50) DEFAULT 'Cash',
  `description` TEXT NULL,
  `createdBy` VARCHAR(100) DEFAULT 'Admin',
  `createdAt` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX(`date`),
  INDEX(`category`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO `expenses` (`id`, `title`, `category`, `amount`, `date`, `paymentMethod`, `description`) VALUES
(1, 'Raynagor Office Rent - August', 'Office Rent', 18000.00, '2026-08-01', 'Bank Transfer', 'Monthly office rent for Sylhet head office'),
(2, 'High Speed Internet Fiber Bill', 'Utilities', 3500.00, '2026-08-05', 'bKash', 'Dedicated fiber connection for servers')
ON DUPLICATE KEY UPDATE `id`=`id`;

-- 12. Revenues Table
CREATE TABLE IF NOT EXISTS `revenues` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `title` VARCHAR(255) NOT NULL,
  `category` VARCHAR(100) NOT NULL DEFAULT 'POS Software Setup',
  `amount` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  `date` DATE NOT NULL,
  `paymentMethod` VARCHAR(50) DEFAULT 'Bank Transfer',
  `description` TEXT NULL,
  `createdBy` VARCHAR(100) DEFAULT 'Admin',
  `createdAt` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX(`date`),
  INDEX(`category`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 13. System Roles Table
CREATE TABLE IF NOT EXISTS `roles` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `roleName` VARCHAR(50) UNIQUE NOT NULL,
  `description` VARCHAR(255) NULL,
  `permissions` TEXT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO `roles` (`id`, `roleName`, `description`, `permissions`) VALUES
(1, 'Super Admin', 'Full administrative access to all modules and configurations', '*'),
(2, 'Manager', 'Access to billing, products, customers, and reports', 'invoices,products,customers,reports,salaries'),
(3, 'Billing Officer', 'Access to invoice generator and receipt archives', 'invoices,products,customers')
ON DUPLICATE KEY UPDATE `id`=`id`;

-- 14. System Users Table
CREATE TABLE IF NOT EXISTS `users` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `username` VARCHAR(50) UNIQUE NOT NULL,
  `fullName` VARCHAR(100) NOT NULL,
  `email` VARCHAR(100) UNIQUE NOT NULL,
  `passwordHash` VARCHAR(255) NOT NULL,
  `roleId` INT NOT NULL DEFAULT 1,
  `status` ENUM('active', 'inactive') DEFAULT 'active',
  `lastLogin` DATETIME NULL,
  `createdAt` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT `fk_user_role` FOREIGN KEY (`roleId`) REFERENCES `roles`(`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO `users` (`id`, `username`, `fullName`, `email`, `passwordHash`, `roleId`, `status`) VALUES
(1, 'admin', 'System Administrator', 'jsyl80@me.com', '$2y$10$8v5b9vK6y.6/yS7JjQ9q6.jR2gH9vO3tF9aK2xM4L7vN1P0qW8S2G', 1, 'active')
ON DUPLICATE KEY UPDATE `id`=`id`;

-- 15. Activity Audit Log Table
CREATE TABLE IF NOT EXISTS `activity_logs` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `userId` INT NULL,
  `username` VARCHAR(50) DEFAULT 'System',
  `action` VARCHAR(100) NOT NULL,
  `entity` VARCHAR(50) NOT NULL,
  `entityId` VARCHAR(50) NULL,
  `details` TEXT NULL,
  `ipAddress` VARCHAR(45) NULL,
  `createdAt` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX(`createdAt`),
  INDEX(`action`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

SET FOREIGN_KEY_CHECKS = 1;
