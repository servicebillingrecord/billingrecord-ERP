<?php
// =========================================================================
// BILLINGRECORD CENTRAL API & DATABASE SERVICE ENDPOINT
// Handles JSON AJAX requests safely for XAMPP / PHP / MySQL stack
// =========================================================================

require_once __DIR__ . '/config.php';

// -------------------------------------------------------------------------
// AUTOMATIC DB SCHEMA INTEGRITY VERIFIER & MIGRATOR
// Ensures missing columns or updated tables are created automatically without data loss
// -------------------------------------------------------------------------
try {
    // 1. Upgrade receipts table columns if missing
    $stmtCheck = $pdo->query("SHOW COLUMNS FROM `receipts` LIKE 'dueAmount'");
    if (!$stmtCheck->fetch()) {
        $pdo->exec("ALTER TABLE `receipts` ADD COLUMN `dueAmount` DECIMAL(12,2) NOT NULL DEFAULT 0.00");
    }

    $stmtCheck = $pdo->query("SHOW COLUMNS FROM `receipts` LIKE 'paymentStatus'");
    if (!$stmtCheck->fetch()) {
        $pdo->exec("ALTER TABLE `receipts` ADD COLUMN `paymentStatus` ENUM('paid', 'partial', 'due') NOT NULL DEFAULT 'paid'");
    }

    $stmtCheck = $pdo->query("SHOW COLUMNS FROM `receipts` LIKE 'customerId'");
    if (!$stmtCheck->fetch()) {
        $pdo->exec("ALTER TABLE `receipts` ADD COLUMN `customerId` INT NULL");
    }

    // 2. Ensure discount types exist
    $stmtCheck = $pdo->query("SHOW COLUMNS FROM `receipts` LIKE 'overallDiscountType'");
    if (!$stmtCheck->fetch()) {
        $pdo->exec("ALTER TABLE `receipts` ADD COLUMN `overallDiscountType` VARCHAR(20) NOT NULL DEFAULT 'percent'");
    }

    $stmtCheck = $pdo->query("SHOW COLUMNS FROM `receipt_items` LIKE 'discountType'");
    if (!$stmtCheck->fetch()) {
        $pdo->exec("ALTER TABLE `receipt_items` ADD COLUMN `discountType` VARCHAR(20) NOT NULL DEFAULT 'percent'");
    }
} catch (Exception $e) {
    logAppEvent('MIGRATION_WARN', 'Schema auto-check warning: ' . $e->getMessage());
}

/**
 * Log user action into activity_logs table
 */
function recordActivity($action, $entity, $entityId = null, $details = null) {
    global $pdo;
    try {
        $stmt = $pdo->prepare("INSERT INTO activity_logs (username, action, entity, entityId, details, ipAddress) VALUES (:username, :action, :entity, :entityId, :details, :ip)");
        $stmt->execute([
            ':username' => 'Admin',
            ':action'   => $action,
            ':entity'   => $entity,
            ':entityId' => (string)$entityId,
            ':details'  => $details,
            ':ip'       => $_SERVER['REMOTE_ADDR'] ?? '127.0.0.1'
        ]);
    } catch (Exception $e) {
        // Silently skip log insertion error to avoid blocking transaction
    }
}

// Route action parameter
$action = isset($_GET['action']) ? trim($_GET['action']) : '';

switch ($action) {

    // =========================================================================
    // 0. DASHBOARD KPI & OVERVIEW STATS
    // =========================================================================
    case 'get_dashboard':
        try {
            $stmtInv = $pdo->query("SELECT COUNT(*) as totalInvoices, COALESCE(SUM(grandTotal), 0) as totalBilled, COALESCE(SUM(amountPaid), 0) as totalCollected, COALESCE(SUM(dueAmount), 0) as totalDue FROM receipts");
            $invStats = $stmtInv->fetch();

            $stmtCust = $pdo->query("SELECT COUNT(*) as totalCustomers FROM customers");
            $custStats = $stmtCust->fetch();

            $stmtBiz = $pdo->query("SELECT COUNT(*) as totalBusinesses FROM businesses");
            $bizStats = $stmtBiz->fetch();

            $stmtSub = $pdo->query("SELECT COUNT(*) as totalSubscriptions, COALESCE(SUM(amount), 0) as mrr FROM subscriptions WHERE status = 'active'");
            $subStats = $stmtSub->fetch();

            $stmtExp = $pdo->query("SELECT COALESCE(SUM(amount), 0) as totalExpenses FROM expenses");
            $expStats = $stmtExp->fetch();

            $totalRevenue = floatval($invStats['totalCollected']);
            $totalExpenses = floatval($expStats['totalExpenses']);
            $netProfit = $totalRevenue - $totalExpenses;

            // Recent Invoices
            $stmtRecentInv = $pdo->query("SELECT receiptNo, customerName, grandTotal, dueAmount, date FROM receipts ORDER BY id DESC LIMIT 5");
            $recentInvoices = $stmtRecentInv->fetchAll();

            // Recent Activity Logs
            $stmtRecentLogs = $pdo->query("SELECT action, entity, details, createdAt FROM activity_logs ORDER BY id DESC LIMIT 5");
            $recentLogs = $stmtRecentLogs->fetchAll();

            sendJsonResponse([
                'status' => 'success',
                'data' => [
                    'totalInvoices'      => intval($invStats['totalInvoices']),
                    'totalBilled'        => floatval($invStats['totalBilled']),
                    'totalCollected'     => floatval($invStats['totalCollected']),
                    'totalDue'           => floatval($invStats['totalDue']),
                    'totalCustomers'     => intval($custStats['totalCustomers']),
                    'totalBusinesses'    => intval($bizStats['totalBusinesses']),
                    'totalSubscriptions' => intval($subStats['totalSubscriptions']),
                    'mrr'                => floatval($subStats['mrr']),
                    'totalExpenses'      => $totalExpenses,
                    'netProfit'          => $netProfit,
                    'recentInvoices'     => $recentInvoices,
                    'recentLogs'         => $recentLogs
                ]
            ]);
        } catch (Exception $e) {
            sendJsonResponse(['status' => 'error', 'message' => $e->getMessage()], 500);
        }
        break;

    // =========================================================================
    // 1. COMPANY SETTINGS
    // =========================================================================
    case 'get_settings':
        try {
            $stmt = $pdo->query("SELECT * FROM company_settings WHERE id = 1 LIMIT 1");
            $settings = $stmt->fetch();
            if (!$settings) {
                $pdo->query("INSERT INTO company_settings (id) VALUES (1)");
                $stmt = $pdo->query("SELECT * FROM company_settings WHERE id = 1 LIMIT 1");
                $settings = $stmt->fetch();
            }
            sendJsonResponse(['status' => 'success', 'data' => $settings]);
        } catch (Exception $e) {
            sendJsonResponse(['status' => 'error', 'message' => $e->getMessage()], 500);
        }
        break;

    case 'save_settings':
        try {
            $json = file_get_contents('php://input');
            $data = json_decode($json, true);

            if (!$data) {
                throw new Exception('Invalid or empty settings JSON payload');
            }

            $sql = "UPDATE company_settings SET 
                        companyName = :companyName,
                        tagline = :tagline,
                        address = :address,
                        phoneSales = :phoneSales,
                        phoneService = :phoneService,
                        whatsapp = :whatsapp,
                        email = :email,
                        web = :web,
                        logoBase64 = :logoBase64,
                        lastReceiptNo = :lastReceiptNo
                    WHERE id = 1";
            
            $stmt = $pdo->prepare($sql);
            $stmt->execute([
                ':companyName'   => sanitizeString($data['companyName'] ?? 'BILLINGRECORD'),
                ':tagline'       => sanitizeString($data['tagline'] ?? ''),
                ':address'       => sanitizeString($data['address'] ?? ''),
                ':phoneSales'    => sanitizeString($data['phoneSales'] ?? ''),
                ':phoneService'  => sanitizeString($data['phoneService'] ?? ''),
                ':whatsapp'      => sanitizeString($data['whatsapp'] ?? ''),
                ':email'         => sanitizeString($data['email'] ?? ''),
                ':web'           => sanitizeString($data['web'] ?? ''),
                ':logoBase64'    => $data['logoBase64'] ?? '',
                ':lastReceiptNo' => cleanInt($data['lastReceiptNo'] ?? 1)
            ]);

            recordActivity('UPDATE', 'Settings', '1', 'Updated company profile and contact details');
            sendJsonResponse(['status' => 'success', 'message' => 'Settings saved successfully']);
        } catch (Exception $e) {
            sendJsonResponse(['status' => 'error', 'message' => $e->getMessage()], 400);
        }
        break;

    // =========================================================================
    // 2. PRODUCTS CATALOG
    // =========================================================================
    case 'get_products':
        try {
            $stmt = $pdo->query("SELECT * FROM products ORDER BY category ASC, name ASC");
            $products = $stmt->fetchAll();
            sendJsonResponse(['status' => 'success', 'data' => $products]);
        } catch (Exception $e) {
            sendJsonResponse(['status' => 'error', 'message' => $e->getMessage()], 500);
        }
        break;

    case 'save_product':
        try {
            $json = file_get_contents('php://input');
            $data = json_decode($json, true);

            if (!$data || empty($data['name'])) {
                throw new Exception('Product name is required');
            }

            $name = sanitizeString($data['name']);
            $mrp = cleanFloat($data['mrp'] ?? 0);
            $category = sanitizeString($data['category'] ?? 'Custom');
            $stock = cleanInt($data['stock'] ?? 100);

            $stmt = $pdo->prepare("SELECT id FROM products WHERE name = :name");
            $stmt->execute([':name' => $name]);
            $existing = $stmt->fetch();

            if ($existing) {
                $stmt = $pdo->prepare("UPDATE products SET mrp = :mrp, category = :category, stock = :stock WHERE id = :id");
                $stmt->execute([':mrp' => $mrp, ':category' => $category, ':stock' => $stock, ':id' => $existing['id']]);
                $productId = $existing['id'];
            } else {
                $stmt = $pdo->prepare("INSERT INTO products (name, mrp, category, stock) VALUES (:name, :mrp, :category, :stock)");
                $stmt->execute([':name' => $name, ':mrp' => $mrp, ':category' => $category, ':stock' => $stock]);
                $productId = $pdo->lastInsertId();
            }

            recordActivity('UPSERT', 'Product', $productId, "Saved item {$name} (৳{$mrp})");
            sendJsonResponse(['status' => 'success', 'message' => 'Product saved successfully', 'id' => $productId]);
        } catch (Exception $e) {
            sendJsonResponse(['status' => 'error', 'message' => $e->getMessage()], 400);
        }
        break;

    case 'delete_product':
        try {
            $json = file_get_contents('php://input');
            $data = json_decode($json, true);

            if (!$data || (empty($data['id']) && empty($data['name']))) {
                throw new Exception('Product identifier is required');
            }

            if (!empty($data['id'])) {
                $stmt = $pdo->prepare("DELETE FROM products WHERE id = :id");
                $stmt->execute([':id' => cleanInt($data['id'])]);
            } else {
                $stmt = $pdo->prepare("DELETE FROM products WHERE name = :name");
                $stmt->execute([':name' => sanitizeString($data['name'])]);
            }

            recordActivity('DELETE', 'Product', $data['id'] ?? $data['name'], "Deleted product from catalog");
            sendJsonResponse(['status' => 'success', 'message' => 'Product deleted from catalog']);
        } catch (Exception $e) {
            sendJsonResponse(['status' => 'error', 'message' => $e->getMessage()], 400);
        }
        break;

    // =========================================================================
    // 3. INVOICES / RECEIPTS
    // =========================================================================
    case 'get_receipts':
        try {
            $stmt = $pdo->query("SELECT id, receiptNo, customerName, grandTotal, amountPaid, dueAmount, paymentStatus, date, time, createdAt FROM receipts ORDER BY id DESC");
            $receipts = $stmt->fetchAll();
            sendJsonResponse(['status' => 'success', 'data' => $receipts]);
        } catch (Exception $e) {
            sendJsonResponse(['status' => 'error', 'message' => $e->getMessage()], 500);
        }
        break;

    case 'get_receipt_details':
        try {
            $id = cleanInt($_GET['id'] ?? 0);
            $receiptNo = sanitizeString($_GET['receiptNo'] ?? '');

            if ($id > 0) {
                $stmt = $pdo->prepare("SELECT * FROM receipts WHERE id = :id LIMIT 1");
                $stmt->execute([':id' => $id]);
            } else {
                $stmt = $pdo->prepare("SELECT * FROM receipts WHERE receiptNo = :receiptNo LIMIT 1");
                $stmt->execute([':receiptNo' => $receiptNo]);
            }

            $receipt = $stmt->fetch();
            if (!$receipt) {
                throw new Exception('Receipt record not found in archive');
            }

            $stmtItems = $pdo->prepare("SELECT * FROM receipt_items WHERE receiptId = :receiptId ORDER BY id ASC");
            $stmtItems->execute([':receiptId' => $receipt['id']]);
            $receipt['items'] = $stmtItems->fetchAll();

            sendJsonResponse(['status' => 'success', 'data' => $receipt]);
        } catch (Exception $e) {
            sendJsonResponse(['status' => 'error', 'message' => $e->getMessage()], 404);
        }
        break;

    case 'save_receipt':
        try {
            $json = file_get_contents('php://input');
            $data = json_decode($json, true);

            if (!$data || empty($data['receiptNo']) || empty($data['items'])) {
                throw new Exception('Receipt number and line items are required');
            }

            $pdo->beginTransaction();

            $receiptNo = sanitizeString($data['receiptNo']);
            $stmtCheck = $pdo->prepare("SELECT id FROM receipts WHERE receiptNo = :receiptNo");
            $stmtCheck->execute([':receiptNo' => $receiptNo]);
            $existing = $stmtCheck->fetch();

            if ($existing) {
                $stmtDel = $pdo->prepare("DELETE FROM receipts WHERE id = :id");
                $stmtDel->execute([':id' => $existing['id']]);
            }

            $subtotal = cleanFloat($data['subtotal'] ?? 0.0);
            $taxPercent = cleanFloat($data['taxPercent'] ?? 0.0);
            $overallDiscountPercent = cleanFloat($data['overallDiscountPercent'] ?? 0.0);
            $overallDiscountType = sanitizeString($data['overallDiscountType'] ?? 'percent');
            $grandTotal = cleanFloat($data['grandTotal'] ?? 0.0);
            $amountPaid = cleanFloat($data['amountPaid'] ?? 0.0);
            $dueAmount = max(0.0, round($grandTotal - $amountPaid, 2));

            $paymentStatus = 'paid';
            if ($dueAmount > 0 && $amountPaid > 0) {
                $paymentStatus = 'partial';
            } elseif ($dueAmount >= $grandTotal && $grandTotal > 0) {
                $paymentStatus = 'due';
            }

            $sqlReceipt = "INSERT INTO receipts (
                            receiptNo, date, time, customerName, phone, address,
                            subtotal, taxPercent, overallDiscountPercent, overallDiscountType, grandTotal,
                            paymentMethod, amountPaid, dueAmount, paymentStatus, note
                           ) VALUES (
                            :receiptNo, :date, :time, :customerName, :phone, :address,
                            :subtotal, :taxPercent, :overallDiscountPercent, :overallDiscountType, :grandTotal,
                            :paymentMethod, :amountPaid, :dueAmount, :paymentStatus, :note
                           )";
            
            $stmtReceipt = $pdo->prepare($sqlReceipt);
            $stmtReceipt->execute([
                ':receiptNo'              => $receiptNo,
                ':date'                   => $data['date'] ?? date('Y-m-d'),
                ':time'                   => $data['time'] ?? date('h:i A'),
                ':customerName'           => sanitizeString($data['customerName'] ?? 'Walk-in Customer'),
                ':phone'                  => sanitizeString($data['phone'] ?? ''),
                ':address'                => sanitizeString($data['address'] ?? ''),
                ':subtotal'               => $subtotal,
                ':taxPercent'             => $taxPercent,
                ':overallDiscountPercent' => $overallDiscountPercent,
                ':overallDiscountType'    => $overallDiscountType,
                ':grandTotal'             => $grandTotal,
                ':paymentMethod'          => sanitizeString($data['paymentMethod'] ?? 'Cash'),
                ':amountPaid'             => $amountPaid,
                ':dueAmount'              => $dueAmount,
                ':paymentStatus'          => $paymentStatus,
                ':note'                   => sanitizeString($data['note'] ?? '')
            ]);

            $receiptId = $pdo->lastInsertId();

            $sqlItem = "INSERT INTO receipt_items (
                            receiptId, itemName, category, mrp, discountPercent, discountType, unitPrice, qty, total
                        ) VALUES (
                            :receiptId, :itemName, :category, :mrp, :discountPercent, :discountType, :unitPrice, :qty, :total
                        )";
            $stmtItem = $pdo->prepare($sqlItem);

            foreach ($data['items'] as $item) {
                $stmtItem->execute([
                    ':receiptId'       => $receiptId,
                    ':itemName'       => sanitizeString($item['itemName'] ?? 'Unnamed Item'),
                    ':category'       => sanitizeString($item['category'] ?? 'Custom'),
                    ':mrp'            => cleanFloat($item['mrp'] ?? 0.0),
                    ':discountPercent'=> cleanFloat($item['discountPercent'] ?? 0.0),
                    ':discountType'   => sanitizeString($item['discountType'] ?? 'percent'),
                    ':unitPrice'      => cleanFloat($item['unitPrice'] ?? 0.0),
                    ':qty'            => cleanInt($item['qty'] ?? 1),
                    ':total'          => cleanFloat($item['total'] ?? 0.0)
                ]);
            }

            // Increment sequential last receipt number automatically
            $numMatch = [];
            if (preg_match('/(?:[^\d]*)(\d+)/', $receiptNo, $numMatch)) {
                $parsedNo = intval($numMatch[1]);
                $stmtInc = $pdo->prepare("UPDATE company_settings SET lastReceiptNo = GREATEST(lastReceiptNo, :lastReceiptNo + 1) WHERE id = 1");
                $stmtInc->execute([':lastReceiptNo' => $parsedNo]);
            }

            $pdo->commit();
            recordActivity('CREATE', 'Invoice', $receiptNo, "Saved invoice {$receiptNo} for ৳{$grandTotal}");

            sendJsonResponse([
                'status' => 'success', 
                'message' => 'Invoice saved permanently',
                'id' => $receiptId
            ]);
        } catch (Exception $e) {
            if ($pdo->inTransaction()) {
                $pdo->rollBack();
            }
            sendJsonResponse(['status' => 'error', 'message' => $e->getMessage()], 400);
        }
        break;

    // =========================================================================
    // 4. CUSTOMERS & CRM
    // =========================================================================
    case 'get_customers':
        try {
            $stmt = $pdo->query("SELECT * FROM customers ORDER BY id DESC");
            $customers = $stmt->fetchAll();
            sendJsonResponse(['status' => 'success', 'data' => $customers]);
        } catch (Exception $e) {
            sendJsonResponse(['status' => 'error', 'message' => $e->getMessage()], 500);
        }
        break;

    case 'save_customer':
        try {
            $json = file_get_contents('php://input');
            $data = json_decode($json, true);

            if (!$data || empty($data['name']) || empty($data['phone'])) {
                throw new Exception('Customer name and phone number are required');
            }

            $id = cleanInt($data['id'] ?? 0);
            $name = sanitizeString($data['name']);
            $phone = sanitizeString($data['phone']);
            $email = sanitizeString($data['email'] ?? '');
            $companyName = sanitizeString($data['companyName'] ?? '');
            $address = sanitizeString($data['address'] ?? '');
            $city = sanitizeString($data['city'] ?? 'Sylhet');

            if ($id > 0) {
                $stmt = $pdo->prepare("UPDATE customers SET name = :name, phone = :phone, email = :email, companyName = :companyName, address = :address, city = :city WHERE id = :id");
                $stmt->execute([':name' => $name, ':phone' => $phone, ':email' => $email, ':companyName' => $companyName, ':address' => $address, ':city' => $city, ':id' => $id]);
            } else {
                $code = 'CUST-' . str_pad((string)(rand(100, 999)), 3, '0', STR_PAD_LEFT);
                $stmt = $pdo->prepare("INSERT INTO customers (customerCode, name, phone, email, companyName, address, city) VALUES (:code, :name, :phone, :email, :companyName, :address, :city)");
                $stmt->execute([':code' => $code, ':name' => $name, ':phone' => $phone, ':email' => $email, ':companyName' => $companyName, ':address' => $address, ':city' => $city]);
                $id = $pdo->lastInsertId();
            }

            recordActivity('SAVE', 'Customer', $id, "Saved customer {$name} ({$phone})");
            sendJsonResponse(['status' => 'success', 'message' => 'Customer saved successfully', 'id' => $id]);
        } catch (Exception $e) {
            sendJsonResponse(['status' => 'error', 'message' => $e->getMessage()], 400);
        }
        break;

    case 'delete_customer':
        try {
            $json = file_get_contents('php://input');
            $data = json_decode($json, true);
            if (!$data || empty($data['id'])) throw new Exception('Customer ID is required');
            $stmt = $pdo->prepare("DELETE FROM customers WHERE id = :id");
            $stmt->execute([':id' => cleanInt($data['id'])]);
            recordActivity('DELETE', 'Customer', $data['id'], "Deleted customer record");
            sendJsonResponse(['status' => 'success', 'message' => 'Customer record deleted']);
        } catch (Exception $e) {
            sendJsonResponse(['status' => 'error', 'message' => $e->getMessage()], 400);
        }
        break;

    // =========================================================================
    // 4B. BUSINESS ENTITIES & OUTLETS
    // =========================================================================
    case 'get_businesses':
        try {
            $stmt = $pdo->query("SELECT * FROM businesses ORDER BY id DESC");
            $businesses = $stmt->fetchAll();
            sendJsonResponse(['status' => 'success', 'data' => $businesses]);
        } catch (Exception $e) {
            sendJsonResponse(['status' => 'error', 'message' => $e->getMessage()], 500);
        }
        break;

    case 'save_business':
        try {
            $json = file_get_contents('php://input');
            $data = json_decode($json, true);
            if (!$data || empty($data['name']) || empty($data['ownerName'])) {
                throw new Exception('Business name and owner name are required');
            }
            $id = cleanInt($data['id'] ?? 0);
            $name = sanitizeString($data['name']);
            $owner = sanitizeString($data['ownerName']);
            $category = sanitizeString($data['category'] ?? 'Supermarket');
            $phone = sanitizeString($data['phone'] ?? '');
            $email = sanitizeString($data['email'] ?? '');
            $address = sanitizeString($data['address'] ?? '');
            $terminals = cleanInt($data['posTerminals'] ?? 1);

            if ($id > 0) {
                $stmt = $pdo->prepare("UPDATE businesses SET name = :name, ownerName = :owner, category = :category, phone = :phone, email = :email, address = :address, posTerminals = :terminals WHERE id = :id");
                $stmt->execute([':name' => $name, ':owner' => $owner, ':category' => $category, ':phone' => $phone, ':email' => $email, ':address' => $address, ':terminals' => $terminals, ':id' => $id]);
            } else {
                $stmt = $pdo->prepare("INSERT INTO businesses (name, ownerName, category, phone, email, address, posTerminals) VALUES (:name, :owner, :category, :phone, :email, :address, :terminals)");
                $stmt->execute([':name' => $name, ':owner' => $owner, ':category' => $category, ':phone' => $phone, ':email' => $email, ':address' => $address, ':terminals' => $terminals]);
                $id = $pdo->lastInsertId();
            }
            recordActivity('SAVE', 'Business', $id, "Saved business entity {$name}");
            sendJsonResponse(['status' => 'success', 'message' => 'Business record updated', 'id' => $id]);
        } catch (Exception $e) {
            sendJsonResponse(['status' => 'error', 'message' => $e->getMessage()], 400);
        }
        break;

    // =========================================================================
    // 4C. SUBSCRIPTIONS & RENEWALS
    // =========================================================================
    case 'get_subscriptions':
        try {
            $stmt = $pdo->query("SELECT s.*, c.name as customerName, c.phone as customerPhone FROM subscriptions s LEFT JOIN customers c ON s.customerId = c.id ORDER BY s.id DESC");
            $subs = $stmt->fetchAll();
            sendJsonResponse(['status' => 'success', 'data' => $subs]);
        } catch (Exception $e) {
            sendJsonResponse(['status' => 'error', 'message' => $e->getMessage()], 500);
        }
        break;

    case 'save_subscription':
        try {
            $json = file_get_contents('php://input');
            $data = json_decode($json, true);
            if (!$data || empty($data['planName'])) {
                throw new Exception('Plan name is required');
            }
            $id = cleanInt($data['id'] ?? 0);
            $plan = sanitizeString($data['planName']);
            $custId = cleanInt($data['customerId'] ?? 1);
            $amount = cleanFloat($data['amount'] ?? 1000);
            $cycle = sanitizeString($data['billingCycle'] ?? 'monthly');
            $nextDate = $data['nextBillingDate'] ?? date('Y-m-d', strtotime('+1 month'));

            if ($id > 0) {
                $stmt = $pdo->prepare("UPDATE subscriptions SET planName = :plan, customerId = :custId, amount = :amount, billingCycle = :cycle, nextBillingDate = :nextDate WHERE id = :id");
                $stmt->execute([':plan' => $plan, ':custId' => $custId, ':amount' => $amount, ':cycle' => $cycle, ':nextDate' => $nextDate, ':id' => $id]);
            } else {
                $subNo = 'SUB-' . date('Y') . '-' . rand(100, 999);
                $stmt = $pdo->prepare("INSERT INTO subscriptions (subscriptionNo, customerId, planName, amount, billingCycle, startDate, nextBillingDate, status) VALUES (:subNo, :custId, :plan, :amount, :cycle, NOW(), :nextDate, 'active')");
                $stmt->execute([':subNo' => $subNo, ':custId' => $custId, ':plan' => $plan, ':amount' => $amount, ':cycle' => $cycle, ':nextDate' => $nextDate]);
                $id = $pdo->lastInsertId();
            }
            recordActivity('SAVE', 'Subscription', $id, "Updated subscription {$plan}");
            sendJsonResponse(['status' => 'success', 'message' => 'Subscription updated', 'id' => $id]);
        } catch (Exception $e) {
            sendJsonResponse(['status' => 'error', 'message' => $e->getMessage()], 400);
        }
        break;

    // =========================================================================
    // 4D. PAYMENTS LEDGER & DUE COLLECTION
    // =========================================================================
    case 'get_payments':
        try {
            $stmt = $pdo->query("SELECT p.*, r.receiptNo, c.name as customerName FROM payments p LEFT JOIN receipts r ON p.receiptId = r.id LEFT JOIN customers c ON p.customerId = c.id ORDER BY p.id DESC");
            $payments = $stmt->fetchAll();
            sendJsonResponse(['status' => 'success', 'data' => $payments]);
        } catch (Exception $e) {
            sendJsonResponse(['status' => 'error', 'message' => $e->getMessage()], 500);
        }
        break;

    case 'save_payment':
        try {
            $json = file_get_contents('php://input');
            $data = json_decode($json, true);
            if (!$data || empty($data['amount'])) {
                throw new Exception('Payment amount is required');
            }
            $receiptId = cleanInt($data['receiptId'] ?? 0);
            $amount = cleanFloat($data['amount']);
            $method = sanitizeString($data['paymentMethod'] ?? 'Cash');
            $ref = sanitizeString($data['transactionRef'] ?? '');
            $notes = sanitizeString($data['notes'] ?? 'Due Payment Collection');

            $payNo = 'PAY-' . date('Ymd') . '-' . rand(100, 999);
            $stmt = $pdo->prepare("INSERT INTO payments (paymentNo, receiptId, amount, paymentMethod, transactionRef, paymentDate, notes) VALUES (:payNo, :receiptId, :amount, :method, :ref, NOW(), :notes)");
            $stmt->execute([':payNo' => $payNo, ':receiptId' => $receiptId, ':amount' => $amount, ':method' => $method, ':ref' => $ref, ':notes' => $notes]);

            if ($receiptId > 0) {
                $stmtReceipt = $pdo->prepare("UPDATE receipts SET amountPaid = amountPaid + :amount, dueAmount = GREATEST(0, dueAmount - :amount) WHERE id = :receiptId");
                $stmtReceipt->execute([':amount' => $amount, ':receiptId' => $receiptId]);
            }

            recordActivity('CREATE', 'Payment', $payNo, "Collected due payment of ৳{$amount}");
            sendJsonResponse(['status' => 'success', 'message' => 'Payment recorded successfully']);
        } catch (Exception $e) {
            sendJsonResponse(['status' => 'error', 'message' => $e->getMessage()], 400);
        }
        break;

    // =========================================================================
    // 5. EMPLOYEES & SALARIES
    // =========================================================================
    case 'get_employees':
        try {
            $stmt = $pdo->query("SELECT * FROM employees ORDER BY id DESC");
            $employees = $stmt->fetchAll();
            sendJsonResponse(['status' => 'success', 'data' => $employees]);
        } catch (Exception $e) {
            sendJsonResponse(['status' => 'error', 'message' => $e->getMessage()], 500);
        }
        break;

    case 'save_employee':
        try {
            $json = file_get_contents('php://input');
            $data = json_decode($json, true);

            if (!$data || empty($data['name']) || empty($data['phone'])) {
                throw new Exception('Employee name and phone are required');
            }

            $id = cleanInt($data['id'] ?? 0);
            $name = sanitizeString($data['name']);
            $designation = sanitizeString($data['designation'] ?? 'POS Technician');
            $department = sanitizeString($data['department'] ?? 'Technical Support');
            $phone = sanitizeString($data['phone']);
            $email = sanitizeString($data['email'] ?? '');
            $monthlySalary = cleanFloat($data['monthlySalary'] ?? 20000);
            $joinDate = $data['joinDate'] ?? date('Y-m-d');

            if ($id > 0) {
                $stmt = $pdo->prepare("UPDATE employees SET name = :name, designation = :designation, department = :department, phone = :phone, email = :email, monthlySalary = :salary, joinDate = :joinDate WHERE id = :id");
                $stmt->execute([':name' => $name, ':designation' => $designation, ':department' => $department, ':phone' => $phone, ':email' => $email, ':salary' => $monthlySalary, ':joinDate' => $joinDate, ':id' => $id]);
            } else {
                $code = 'EMP-' . rand(100, 999);
                $stmt = $pdo->prepare("INSERT INTO employees (employeeCode, name, designation, department, phone, email, monthlySalary, joinDate) VALUES (:code, :name, :designation, :department, :phone, :email, :salary, :joinDate)");
                $stmt->execute([':code' => $code, ':name' => $name, ':designation' => $designation, ':department' => $department, ':phone' => $phone, ':email' => $email, ':salary' => $monthlySalary, ':joinDate' => $joinDate]);
                $id = $pdo->lastInsertId();
            }

            recordActivity('SAVE', 'Employee', $id, "Saved employee {$name}");
            sendJsonResponse(['status' => 'success', 'message' => 'Employee record updated', 'id' => $id]);
        } catch (Exception $e) {
            sendJsonResponse(['status' => 'error', 'message' => $e->getMessage()], 400);
        }
        break;

    case 'delete_employee':
        try {
            $json = file_get_contents('php://input');
            $data = json_decode($json, true);
            if (!$data || empty($data['id'])) throw new Exception('Employee ID is required');
            $stmt = $pdo->prepare("DELETE FROM employees WHERE id = :id");
            $stmt->execute([':id' => cleanInt($data['id'])]);
            recordActivity('DELETE', 'Employee', $data['id'], "Deleted employee record");
            sendJsonResponse(['status' => 'success', 'message' => 'Employee deleted']);
        } catch (Exception $e) {
            sendJsonResponse(['status' => 'error', 'message' => $e->getMessage()], 400);
        }
        break;

    case 'get_salaries':
        try {
            $stmt = $pdo->query("SELECT s.*, e.name as employeeName, e.employeeCode FROM salaries s LEFT JOIN employees e ON s.employeeId = e.id ORDER BY s.id DESC");
            $salaries = $stmt->fetchAll();
            sendJsonResponse(['status' => 'success', 'data' => $salaries]);
        } catch (Exception $e) {
            sendJsonResponse(['status' => 'error', 'message' => $e->getMessage()], 500);
        }
        break;

    case 'save_salary':
        try {
            $json = file_get_contents('php://input');
            $data = json_decode($json, true);
            if (!$data || empty($data['employeeId']) || empty($data['amount'])) {
                throw new Exception('Employee ID and amount are required');
            }
            $empId = cleanInt($data['employeeId']);
            $month = sanitizeString($data['salaryMonth'] ?? date('F Y'));
            $amount = cleanFloat($data['amount']);
            $method = sanitizeString($data['paymentMethod'] ?? 'Bank Transfer');
            $date = $data['paymentDate'] ?? date('Y-m-d');

            $stmt = $pdo->prepare("INSERT INTO salaries (employeeId, salaryMonth, amount, paymentMethod, paymentDate, status) VALUES (:empId, :month, :amount, :method, :date, 'paid')");
            $stmt->execute([':empId' => $empId, ':month' => $month, ':amount' => $amount, ':method' => $method, ':date' => $date]);
            $id = $pdo->lastInsertId();

            recordActivity('CREATE', 'Salary', $id, "Logged salary payment of ৳{$amount} for month {$month}");
            sendJsonResponse(['status' => 'success', 'message' => 'Salary disbursement logged', 'id' => $id]);
        } catch (Exception $e) {
            sendJsonResponse(['status' => 'error', 'message' => $e->getMessage()], 400);
        }
        break;

    // =========================================================================
    // 5B. TEAM USERS & ROLES
    // =========================================================================
    case 'get_users':
        try {
            $stmt = $pdo->query("SELECT u.id, u.username, u.fullName, u.email, u.status, r.roleName FROM users u LEFT JOIN roles r ON u.roleId = r.id ORDER BY u.id DESC");
            $users = $stmt->fetchAll();
            sendJsonResponse(['status' => 'success', 'data' => $users]);
        } catch (Exception $e) {
            sendJsonResponse(['status' => 'error', 'message' => $e->getMessage()], 500);
        }
        break;

    case 'save_user':
        try {
            $json = file_get_contents('php://input');
            $data = json_decode($json, true);
            if (!$data || empty($data['username']) || empty($data['fullName'])) {
                throw new Exception('Username and full name are required');
            }
            $username = sanitizeString($data['username']);
            $fullName = sanitizeString($data['fullName']);
            $email = sanitizeString($data['email'] ?? $username . '@billingrecord.com');
            $roleId = cleanInt($data['roleId'] ?? 1);

            $stmt = $pdo->prepare("INSERT INTO users (username, fullName, email, passwordHash, roleId, status) VALUES (:username, :fullName, :email, 'hash_placeholder', :roleId, 'active') ON DUPLICATE KEY UPDATE fullName = :fullName, email = :email, roleId = :roleId");
            $stmt->execute([':username' => $username, ':fullName' => $fullName, ':email' => $email, ':roleId' => $roleId]);

            recordActivity('SAVE', 'User', $username, "Saved user account {$username}");
            sendJsonResponse(['status' => 'success', 'message' => 'User account updated']);
        } catch (Exception $e) {
            sendJsonResponse(['status' => 'error', 'message' => $e->getMessage()], 400);
        }
        break;

    // =========================================================================
    // 6. EXPENSES & REVENUES
    // =========================================================================
    case 'get_expenses':
        try {
            $stmt = $pdo->query("SELECT * FROM expenses ORDER BY date DESC, id DESC");
            $expenses = $stmt->fetchAll();
            sendJsonResponse(['status' => 'success', 'data' => $expenses]);
        } catch (Exception $e) {
            sendJsonResponse(['status' => 'error', 'message' => $e->getMessage()], 500);
        }
        break;

    case 'save_expense':
        try {
            $json = file_get_contents('php://input');
            $data = json_decode($json, true);

            if (!$data || empty($data['title']) || empty($data['amount'])) {
                throw new Exception('Title and amount are required');
            }

            $title = sanitizeString($data['title']);
            $category = sanitizeString($data['category'] ?? 'General');
            $amount = cleanFloat($data['amount']);
            $date = $data['date'] ?? date('Y-m-d');
            $method = sanitizeString($data['paymentMethod'] ?? 'Cash');
            $desc = sanitizeString($data['description'] ?? '');

            $stmt = $pdo->prepare("INSERT INTO expenses (title, category, amount, date, paymentMethod, description) VALUES (:title, :category, :amount, :date, :method, :desc)");
            $stmt->execute([':title' => $title, ':category' => $category, ':amount' => $amount, ':date' => $date, ':method' => $method, ':desc' => $desc]);
            $id = $pdo->lastInsertId();

            recordActivity('CREATE', 'Expense', $id, "Added expense: {$title} (৳{$amount})");
            sendJsonResponse(['status' => 'success', 'message' => 'Expense entry logged', 'id' => $id]);
        } catch (Exception $e) {
            sendJsonResponse(['status' => 'error', 'message' => $e->getMessage()], 400);
        }
        break;

    case 'get_revenues':
        try {
            $stmt = $pdo->query("SELECT * FROM revenues ORDER BY date DESC, id DESC");
            $revenues = $stmt->fetchAll();
            sendJsonResponse(['status' => 'success', 'data' => $revenues]);
        } catch (Exception $e) {
            sendJsonResponse(['status' => 'error', 'message' => $e->getMessage()], 500);
        }
        break;

    // =========================================================================
    // 7. FINANCIAL & OPERATIONAL REPORTS
    // =========================================================================
    case 'get_reports':
        try {
            // Calculate total invoice revenue
            $stmtInvoices = $pdo->query("SELECT COUNT(*) as totalInvoices, COALESCE(SUM(grandTotal), 0) as totalBilled, COALESCE(SUM(amountPaid), 0) as totalCollected, COALESCE(SUM(dueAmount), 0) as totalDue FROM receipts");
            $invoiceStats = $stmtInvoices->fetch();

            // Calculate total expenses
            $stmtExpenses = $pdo->query("SELECT COALESCE(SUM(amount), 0) as totalExpenses FROM expenses");
            $expenseStats = $stmtExpenses->fetch();

            // Calculate total non-invoice revenues
            $stmtRev = $pdo->query("SELECT COALESCE(SUM(amount), 0) as totalOtherRevenue FROM revenues");
            $revStats = $stmtRev->fetch();

            $totalRevenue = floatval($invoiceStats['totalCollected']) + floatval($revStats['totalOtherRevenue']);
            $totalExpenses = floatval($expenseStats['totalExpenses']);
            $netProfit = $totalRevenue - $totalExpenses;

            sendJsonResponse([
                'status' => 'success',
                'data' => [
                    'totalInvoices'  => intval($invoiceStats['totalInvoices']),
                    'totalBilled'    => floatval($invoiceStats['totalBilled']),
                    'totalCollected' => floatval($invoiceStats['totalCollected']),
                    'totalDue'       => floatval($invoiceStats['totalDue']),
                    'totalExpenses'  => $totalExpenses,
                    'otherRevenue'   => floatval($revStats['totalOtherRevenue']),
                    'netProfit'      => $netProfit
                ]
            ]);
        } catch (Exception $e) {
            sendJsonResponse(['status' => 'error', 'message' => $e->getMessage()], 500);
        }
        break;

    // =========================================================================
    // 8. SYSTEM HEALTH CHECK & DIAGNOSTICS
    // =========================================================================
    case 'health_check':
        try {
            $requiredExts = ['pdo', 'pdo_mysql', 'json', 'mbstring', 'gd'];
            $extStatuses = [];
            foreach ($requiredExts as $ext) {
                $extStatuses[$ext] = extension_loaded($ext);
            }

            $logWritable = is_writable(dirname(LOG_FILE));

            $tableCounts = [];
            $tables = ['company_settings', 'products', 'receipts', 'receipt_items', 'customers', 'employees', 'expenses', 'revenues', 'users'];
            foreach ($tables as $t) {
                try {
                    $stmt = $pdo->query("SELECT COUNT(*) FROM `{$t}`");
                    $tableCounts[$t] = intval($stmt->fetchColumn());
                } catch (Exception $e) {
                    $tableCounts[$t] = 'Missing';
                }
            }

            sendJsonResponse([
                'status' => 'success',
                'environment' => [
                    'appName'        => APP_NAME,
                    'appVersion'     => APP_VERSION,
                    'phpVersion'     => PHP_VERSION,
                    'os'             => PHP_OS,
                    'timezone'       => date_default_timezone_get(),
                    'serverTime'     => date('Y-m-d H:i:s'),
                    'logWritable'    => $logWritable,
                    'extensions'     => $extStatuses,
                    'databaseHost'   => DB_HOST,
                    'databaseName'   => DB_NAME,
                    'tableCounts'    => $tableCounts
                ]
            ]);
        } catch (Exception $e) {
            sendJsonResponse(['status' => 'error', 'message' => $e->getMessage()], 500);
        }
        break;

    // =========================================================================
    // 9. ACTIVITY AUDIT LOG
    // =========================================================================
    case 'get_activity_logs':
        try {
            $stmt = $pdo->query("SELECT * FROM activity_logs ORDER BY id DESC LIMIT 100");
            $logs = $stmt->fetchAll();
            sendJsonResponse(['status' => 'success', 'data' => $logs]);
        } catch (Exception $e) {
            sendJsonResponse(['status' => 'error', 'message' => $e->getMessage()], 500);
        }
        break;

    default:
        sendJsonResponse(['status' => 'error', 'message' => 'Action endpoint requested was not recognized.'], 404);
        break;
}
?>
