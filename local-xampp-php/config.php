<?php
// =========================================================================
// BILLINGRECORD - CENTRAL CONFIGURATION & ENVIRONMENT CONTROLLER
// Suitable for standard XAMPP, WAMP, MAMP, or production LAMP stacks.
// =========================================================================

// 1. ENVIRONMENT & APPLICATION META
define('APP_NAME', 'BILLINGRECORD');
define('APP_VERSION', '3.2.0');
define('APP_ENV', getenv('APP_ENV') ?: 'development'); // 'development' or 'production'
define('APP_URL', getenv('APP_URL') ?: 'http://localhost/invoice');
define('APP_TIMEZONE', 'Asia/Dhaka');

// Set application-wide timezone
date_default_timezone_set(APP_TIMEZONE);

// 2. ERROR REPORTING & LOGGING STRATEGY
$logDir = __DIR__ . '/logs';
if (!file_exists($logDir)) {
    @mkdir($logDir, 0755, true);
}
define('LOG_FILE', $logDir . '/app_errors.log');

if (APP_ENV === 'development') {
    error_reporting(E_ALL);
    ini_set('display_errors', 1);
    ini_set('display_startup_errors', 1);
} else {
    error_reporting(E_ALL & ~E_NOTICE & ~E_STRICT & ~E_DEPRECATED);
    ini_set('display_errors', 0);
    ini_set('log_errors', 1);
    ini_set('error_log', LOG_FILE);
}

/**
 * Log error or system event safely without exposing passwords or keys.
 */
function logAppEvent($level, $message, array $context = []) {
    $timestamp = date('Y-m-d H:i:s');
    $contextStr = !empty($context) ? ' | Context: ' . json_encode($context) : '';
    $logLine = "[{$timestamp}] [{$level}] {$message}{$contextStr}" . PHP_EOL;
    @file_put_file_contents(LOG_FILE, $logLine, FILE_APPEND);
}

// Custom error & exception handlers to capture silent failures
set_exception_handler(function ($exception) {
    logAppEvent('FATAL_EXCEPTION', $exception->getMessage(), [
        'file' => $exception->getFile(),
        'line' => $exception->getLine()
    ]);
    if (APP_ENV === 'development') {
        if (!headers_sent()) {
            header('Content-Type: application/json; charset=UTF-8', true, 500);
        }
        echo json_encode([
            'status' => 'error',
            'message' => 'System Exception: ' . $exception->getMessage(),
            'file' => $exception->getFile(),
            'line' => $exception->getLine()
        ]);
    } else {
        if (!headers_sent()) {
            header('Content-Type: application/json; charset=UTF-8', true, 500);
        }
        echo json_encode([
            'status' => 'error',
            'message' => 'An internal server error occurred. Please contact administrator.'
        ]);
    }
    exit;
});

// 3. DATABASE CONFIGURATION
define('DB_HOST', getenv('DB_HOST') ?: 'localhost');
define('DB_PORT', getenv('DB_PORT') ?: '3306');
define('DB_USER', getenv('DB_USER') ?: 'root');
define('DB_PASS', getenv('DB_PASS') !== false ? getenv('DB_PASS') : '');
define('DB_NAME', getenv('DB_NAME') ?: 'brpos_db');
define('DB_CHARSET', 'utf8mb4');

try {
    $dsn = "mysql:host=" . DB_HOST . ";port=" . DB_PORT . ";dbname=" . DB_NAME . ";charset=" . DB_CHARSET;
    $pdo = new PDO($dsn, DB_USER, DB_PASS, [
        PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES   => false,
        PDO::MYSQL_ATTR_INIT_COMMAND => "SET NAMES " . DB_CHARSET
    ]);
} catch (PDOException $e) {
    logAppEvent('DB_CONNECT_ERROR', $e->getMessage());
    if (!headers_sent()) {
        header('Content-Type: application/json; charset=UTF-8', true, 500);
    }
    echo json_encode([
        'status' => 'error',
        'message' => 'Database Connection Failure. Please verify MySQL is active in XAMPP and database "' . DB_NAME . '" exists.',
        'details' => (APP_ENV === 'development') ? $e->getMessage() : 'Database offline'
    ]);
    exit;
}

// 4. SESSION & SECURITY HEADERS
if (session_status() === PHP_SESSION_NONE) {
    ini_set('session.cookie_httponly', 1);
    ini_set('session.use_only_cookies', 1);
    session_start();
}

// Generate CSRF token if not present
if (empty($_SESSION['csrf_token'])) {
    $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
}

/**
 * Validate incoming CSRF token for state-changing requests
 */
function verifyCsrfToken($token) {
    if (empty($_SESSION['csrf_token']) || empty($token)) {
        return false;
    }
    return hash_equals($_SESSION['csrf_token'], $token);
}

// Security headers
if (!headers_sent()) {
    header('X-Frame-Options: SAMEORIGIN');
    header('X-XSS-Protection: 1; mode=block');
    header('X-Content-Type-Options: nosniff');
}

// 5. HELPER UTILITIES
function sendJsonResponse($data, $httpCode = 200) {
    if (!headers_sent()) {
        http_response_code($httpCode);
        header('Content-Type: application/json; charset=UTF-8');
    }
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
    exit;
}

function sanitizeString($val, $default = '') {
    if (!isset($val) || $val === null) return $default;
    return htmlspecialchars(trim((string)$val), ENT_QUOTES, 'UTF-8');
}

function cleanFloat($val, $default = 0.0) {
    if (!isset($val) || $val === null || $val === '') return $default;
    $floatVal = filter_var($val, FILTER_VALIDATE_FLOAT);
    return ($floatVal !== false) ? round($floatVal, 2) : $default;
}

function cleanInt($val, $default = 0) {
    if (!isset($val) || $val === null || $val === '') return $default;
    $intVal = filter_var($val, FILTER_VALIDATE_INT);
    return ($intVal !== false) ? $intVal : $default;
}
?>
