<?php
/**
 * Database Connection & Migration Helper
 */

// Set consistent timezone for all dates, logs and deadlines (Peru Timezone)
date_default_timezone_set('America/Lima');

/**
 * Lightweight Native Environment File Loader
 */
function loadEnvFile(string $filePath): void {
    if (!file_exists($filePath) || !is_readable($filePath)) {
        return;
    }

    $lines = file($filePath, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
    if ($lines === false) {
        return;
    }

    foreach ($lines as $line) {
        $line = trim($line);
        if ($line === '' || str_starts_with($line, '#')) {
            continue;
        }

        $pos = strpos($line, '=');
        if ($pos === false) {
            continue;
        }

        $key = trim(substr($line, 0, $pos));
        $value = trim(substr($line, $pos + 1));

        // Strip surrounding quotes
        if (
            (str_starts_with($value, '"') && str_ends_with($value, '"')) ||
            (str_starts_with($value, "'") && str_ends_with($value, "'"))
        ) {
            $value = substr($value, 1, -1);
        }

        if (getenv($key) === false) {
            putenv("{$key}={$value}");
        }
        if (!isset($_ENV[$key])) {
            $_ENV[$key] = $value;
        }
        if (!isset($_SERVER[$key])) {
            $_SERVER[$key] = $value;
        }
    }
}

// Auto-load .env prioritizing api/.env then project root .env
loadEnvFile(__DIR__ . '/.env');
loadEnvFile(dirname(__DIR__) . '/.env');

// Handle CORS and Security Headers (if running in web context)
if (isset($_SERVER['REQUEST_METHOD'])) {
    $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
    $host = $_SERVER['HTTP_HOST'] ?? '';

    // Verify whether the origin is trusted (same-host or local dev)
    $isAllowedOrigin = false;
    if (!empty($origin)) {
        $parsed = parse_url($origin);
        $originHost = $parsed['host'] ?? '';
        $hostOnly = explode(':', $host)[0];
        if ($originHost === $hostOnly || $originHost === 'localhost' || $originHost === '127.0.0.1') {
            $isAllowedOrigin = true;
        }
    }

    if (!headers_sent()) {
        if ($isAllowedOrigin && !empty($origin)) {
            header('Access-Control-Allow-Origin: ' . $origin);
            header('Vary: Origin');
        }
        header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
        header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With, X-Admin-Token');
        header('X-Content-Type-Options: nosniff');
        header('X-Frame-Options: SAMEORIGIN');
        header('X-XSS-Protection: 1; mode=block');
        header('Referrer-Policy: strict-origin-when-cross-origin');
    }

    if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
        http_response_code(200);
        exit;
    }
}

// Ensure JSON response header if running in web context
if (!headers_sent()) {
    header('Content-Type: application/json; charset=UTF-8');
}

function getDatabaseConnection() {
    static $pdo = null;
    if ($pdo !== null) {
        return $pdo;
    }

    $envDbPath = getenv('DB_PATH') ?: ($_ENV['DB_PATH'] ?? null);
    if (!empty($envDbPath)) {
        $dbFile = $envDbPath;
        $dbDir = dirname($dbFile);
        if (!is_dir($dbDir)) {
            mkdir($dbDir, 0755, true);
        }
    } else {
        $dataDir = __DIR__ . '/data';
        if (!is_dir($dataDir)) {
            mkdir($dataDir, 0755, true);
        }
        $dbFile = $dataDir . '/database.sqlite';
    }
    $isNewDb = !file_exists($dbFile);

    try {
        $pdo = new PDO('sqlite:' . $dbFile);
        $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
        $pdo->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);

        // High concurrency settings for SQLite
        $pdo->exec("PRAGMA journal_mode = WAL;");
        $pdo->exec("PRAGMA busy_timeout = 5000;");
        $pdo->exec("PRAGMA synchronous = NORMAL;");

        // Auto-migrate schema
        $pdo->exec("
            CREATE TABLE IF NOT EXISTS guests (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                dni TEXT UNIQUE NOT NULL,
                name TEXT NOT NULL,
                table_number TEXT NULL DEFAULT 'General',
                passes INTEGER DEFAULT 0,
                rsvp_status TEXT DEFAULT 'pending',
                song_requests TEXT NULL,
                confirmed_at DATETIME NULL,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP
            )
        ");

        // Safely add song_requests column to existing tables
        try {
            $pdo->exec("ALTER TABLE guests ADD COLUMN song_requests TEXT NULL");
        } catch (PDOException $e) {
            // Column already exists, safe to ignore
        }

        // Auto-normalize any existing 7-digit numeric DNI by prepending leading zero
        try {
            $pdo->exec("
                UPDATE guests 
                SET dni = '0' || dni 
                WHERE length(dni) = 7 AND dni GLOB '[0-9]*'
            ");
        } catch (PDOException $e) {
            // Safe to ignore if already updated or constraint
        }

        // Seed default guest data from api/data/invitados.csv if empty
        $stmt = $pdo->query("SELECT COUNT(*) as total FROM guests");
        $count = (int)$stmt->fetchColumn();

        if ($count === 0) {
            $csvFile = __DIR__ . '/data/invitados.csv';
            $insertedFromCsv = false;

            if (file_exists($csvFile)) {
                $content = file_get_contents($csvFile);
                $content = preg_replace('/^\xEF\xBB\xBF/', '', $content);
                $lines = explode("\n", $content);

                $insert = $pdo->prepare("
                    INSERT INTO guests (dni, name, passes, rsvp_status, table_number)
                    VALUES (:dni, :name, 0, 'pending', 'General')
                ");

                foreach ($lines as $line) {
                    $line = trim($line);
                    if (empty($line)) continue;
                    $parts = str_getcsv($line, ',', '"', '\\');
                    if (count($parts) < 2) continue;
                    $name = trim(preg_replace('/^\xEF\xBB\xBF/', '', $parts[0]));
                    $dni = trim($parts[1]);
                    if (strlen($dni) === 7 && ctype_digit($dni)) {
                        $dni = '0' . $dni;
                    }

                    if (!empty($name) && !empty($dni)) {
                        $insert->execute([
                            ':dni' => $dni,
                            ':name' => $name
                        ]);
                        $insertedFromCsv = true;
                    }
                }
            }

            if (!$insertedFromCsv) {
                $insert = $pdo->prepare("
                    INSERT INTO guests (dni, name, passes, rsvp_status, confirmed_at)
                    VALUES (:dni, :name, :passes, :rsvp_status, :confirmed_at)
                ");

                $seedData = [
                    [
                        'dni' => '10000001',
                        'name' => 'Ana Maria Torres Vega',
                        'passes' => 0,
                        'rsvp_status' => 'pending',
                        'confirmed_at' => null
                    ],
                    [
                        'dni' => '10000002',
                        'name' => 'Carlos Eduardo Mendoza Ruiz',
                        'passes' => 0,
                        'rsvp_status' => 'pending',
                        'confirmed_at' => null
                    ]
                ];

                foreach ($seedData as $guest) {
                    $insert->execute($guest);
                }
            }
        }

        return $pdo;
    } catch (PDOException $e) {
        error_log('Database error: ' . $e->getMessage());
        jsonResponse([
            'success' => false,
            'message' => 'Ocurrió un error interno al conectar con la base de datos.'
        ], 500);
        exit;
    }
}

function jsonResponse($data, $statusCode = 200) {
    http_response_code($statusCode);
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
    exit;
}

function getJsonInput() {
    $raw = file_get_contents('php://input');
    if (!empty($raw)) {
        $decoded = json_decode($raw, true);
        if (is_array($decoded)) {
            return $decoded;
        }
    }
    return $_POST;
}

/**
 * Centralized Deadline Configuration for RSVP Acceptance
 */
function getDeadlineConfig(): array {
    static $config = null;
    if ($config !== null) {
        return $config;
    }

    $possiblePaths = [
        dirname(__DIR__) . '/config/deadline.json',
        __DIR__ . '/../config/deadline.json',
        __DIR__ . '/deadline.json',
    ];

    foreach ($possiblePaths as $path) {
        if (file_exists($path)) {
            $raw = @file_get_contents($path);
            if ($raw !== false) {
                $decoded = json_decode($raw, true);
                if (is_array($decoded) && !empty($decoded['deadlineIso'])) {
                    $config = [
                        'deadlineIso' => trim((string)$decoded['deadlineIso']),
                        'deadlineText' => !empty($decoded['deadlineText']) 
                            ? trim((string)$decoded['deadlineText']) 
                            : 'la fecha límite establecida',
                    ];
                    return $config;
                }
            }
        }
    }

    // Default safe fallback
    $config = [
        'deadlineIso' => '2026-11-21T00:00:00-05:00',
        'deadlineText' => '20 de noviembre a las 24:00 horas',
    ];
    return $config;
}

function isRsvpDeadlineExpired(): bool {
    $cfg = getDeadlineConfig();
    $deadline = strtotime($cfg['deadlineIso']);
    if ($deadline === false) {
        return false;
    }
    return time() >= $deadline;
}

function checkRsvpDeadline(): void {
    if (isRsvpDeadlineExpired()) {
        $cfg = getDeadlineConfig();
        jsonResponse([
            'success' => false,
            'expired' => true,
            'message' => 'El plazo para confirmar asistencia finalizó el ' . $cfg['deadlineText'] . '.'
        ], 403);
    }
}
