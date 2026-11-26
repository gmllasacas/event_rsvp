<?php
/**
 * Admin Management API
 * 
 * Protected by hardcoded password and token authentication.
 */

require_once __DIR__ . '/db.php';

// Master Admin Password (loaded from .env / getenv)
$envAdminPass = getenv('ADMIN_PASSWORD') ?: ($_ENV['ADMIN_PASSWORD'] ?? (getenv('ADMIN_PASSWORD') ?: ($_ENV['ADMIN_PASSWORD'] ?? 'GalaAdmin2026!')));
define('ADMIN_PASSWORD', $envAdminPass);

// Secret salt for HMAC token validation (loaded from .env / getenv)
$envAdminSalt = getenv('ADMIN_TOKEN_SALT') ?: ($_ENV['ADMIN_TOKEN_SALT'] ?? (getenv('ADMIN_TOKEN_SALT') ?: ($_ENV['ADMIN_TOKEN_SALT'] ?? 'gala_secret_salt_2026_rf93kd')));
define('ADMIN_TOKEN_SALT', $envAdminSalt);

/**
 * Generate a time-bound HMAC token (valid for 12 hours)
 */
function generateAdminToken(): string {
    $timeWindow = floor(time() / (12 * 3600)); // 12-hour window
    $raw = ADMIN_PASSWORD . ':' . $timeWindow . ':' . ADMIN_TOKEN_SALT;
    return hash('sha256', $raw);
}

/**
 * Validate admin token or direct master key
 */
function validateAdminAuth(): bool {
    $authHeader = '';
    $token = '';

    // Check getallheaders() first (works in Apache even if $_SERVER drops Authorization)
    if (function_exists('getallheaders')) {
        $headers = getallheaders();
        foreach ($headers as $key => $value) {
            $lower = strtolower($key);
            if ($lower === 'authorization') {
                $authHeader = trim($value);
            } elseif ($lower === 'x-admin-token') {
                $token = trim($value);
            }
        }
    }

    // Fallbacks in $_SERVER
    if (empty($authHeader)) {
        if (isset($_SERVER['HTTP_AUTHORIZATION'])) {
            $authHeader = trim($_SERVER['HTTP_AUTHORIZATION']);
        } elseif (isset($_SERVER['REDIRECT_HTTP_AUTHORIZATION'])) {
            $authHeader = trim($_SERVER['REDIRECT_HTTP_AUTHORIZATION']);
        }
    }

    if (empty($token) && !empty($authHeader)) {
        if (preg_match('/Bearer\s+(\S+)/i', $authHeader, $matches)) {
            $token = $matches[1];
        }
    }

    if (empty($token)) {
        if (isset($_SERVER['HTTP_X_ADMIN_TOKEN'])) {
            $token = trim($_SERVER['HTTP_X_ADMIN_TOKEN']);
        } elseif (isset($_GET['token'])) {
            $token = trim($_GET['token']);
        } elseif (isset($_POST['token'])) {
            $token = trim($_POST['token']);
        }
    }

    if (empty($token)) {
        return false;
    }

    // Direct match with hardcoded password
    if (hash_equals(ADMIN_PASSWORD, $token)) {
        return true;
    }

    // Match with current 12h time window token
    $validTokenNow = generateAdminToken();
    if (hash_equals($validTokenNow, $token)) {
        return true;
    }

    // Previous window tolerance (in case of boundary crossing)
    $prevWindow = floor(time() / (12 * 3600)) - 1;
    $validTokenPrev = hash('sha256', ADMIN_PASSWORD . ':' . $prevWindow . ':' . ADMIN_TOKEN_SALT);
    if (hash_equals($validTokenPrev, $token)) {
        return true;
    }

    return false;
}

/**
 * Brute force protection check
 */
function checkRateLimit(PDO $pdo, string $ip): void {
    // Create rate limit table if not exists
    $pdo->exec("
        CREATE TABLE IF NOT EXISTS admin_login_attempts (
            ip TEXT PRIMARY KEY,
            attempts INTEGER DEFAULT 0,
            last_attempt INTEGER
        )
    ");

    $stmt = $pdo->prepare("SELECT attempts, last_attempt FROM admin_login_attempts WHERE ip = :ip");
    $stmt->execute([':ip' => $ip]);
    $row = $stmt->fetch();

    $now = time();
    $lockoutTime = 600; // 10 minutes

    if ($row) {
        $attempts = (int)$row['attempts'];
        $lastAttempt = (int)$row['last_attempt'];

        // Reset if lockout window has passed
        if ($now - $lastAttempt > $lockoutTime) {
            $pdo->prepare("DELETE FROM admin_login_attempts WHERE ip = :ip")->execute([':ip' => $ip]);
            return;
        }

        if ($attempts >= 6) {
            $remaining = $lockoutTime - ($now - $lastAttempt);
            jsonResponse([
                'success' => false,
                'message' => "Demasiados intentos fallidos. Acceso bloqueado por {$remaining} segundos."
            ], 429);
        }
    }
}

/**
 * Record a failed attempt
 */
function recordFailedAttempt(PDO $pdo, string $ip): void {
    $now = time();
    $stmt = $pdo->prepare("
        INSERT INTO admin_login_attempts (ip, attempts, last_attempt) 
        VALUES (:ip, 1, :now)
        ON CONFLICT(ip) DO UPDATE SET 
            attempts = attempts + 1,
            last_attempt = :now
    ");
    $stmt->execute([':ip' => $ip, ':now' => $now]);
}

/**
 * Clear failed attempts on successful login
 */
function clearFailedAttempts(PDO $pdo, string $ip): void {
    $stmt = $pdo->prepare("DELETE FROM admin_login_attempts WHERE ip = :ip");
    $stmt->execute([':ip' => $ip]);
}

// -----------------------------------------------------------------------------
// Route Dispatcher
// -----------------------------------------------------------------------------

$pdo = getDatabaseConnection();
$clientIp = $_SERVER['REMOTE_ADDR'] ?? '127.0.0.1';
$action = isset($_GET['action']) ? trim($_GET['action']) : '';

// 1. LOGIN ACTION (Publicly accessible with rate limiting)
if ($action === 'login') {
    checkRateLimit($pdo, $clientIp);
    $input = getJsonInput();
    $password = isset($input['password']) ? trim((string)$input['password']) : '';

    if (empty($password)) {
        jsonResponse([
            'success' => false,
            'message' => 'Por favor ingrese la contraseña de administrador.'
        ], 400);
    }

    if (hash_equals(ADMIN_PASSWORD, $password)) {
        clearFailedAttempts($pdo, $clientIp);
        $token = generateAdminToken();
        jsonResponse([
            'success' => true,
            'message' => 'Acceso autorizado como administrador.',
            'token' => $token,
            'expiresIn' => '12h'
        ], 200);
    } else {
        recordFailedAttempt($pdo, $clientIp);
        jsonResponse([
            'success' => false,
            'message' => 'Contraseña de administrador incorrecta.'
        ], 401);
    }
}

// -----------------------------------------------------------------------------
// Protected Actions - Require Valid Authentication
// -----------------------------------------------------------------------------

if (!validateAdminAuth()) {
    jsonResponse([
        'success' => false,
        'message' => 'Acceso no autorizado. Inicie sesión con la clave de administrador.'
    ], 401);
}

switch ($action) {
    // -------------------------------------------------------------------------
    // STATS SUMMARY
    // -------------------------------------------------------------------------
    case 'stats':
        $totalGuests = (int)$pdo->query("SELECT COUNT(*) FROM guests")->fetchColumn();
        $totalPasses = (int)$pdo->query("SELECT SUM(passes) FROM guests")->fetchColumn();
        
        $confirmedGuests = (int)$pdo->query("SELECT COUNT(*) FROM guests WHERE rsvp_status = 'confirmed'")->fetchColumn();
        $confirmedPasses = (int)$pdo->query("SELECT SUM(passes) FROM guests WHERE rsvp_status = 'confirmed'")->fetchColumn();
        
        $declinedGuests = (int)$pdo->query("SELECT COUNT(*) FROM guests WHERE rsvp_status = 'declined'")->fetchColumn();
        $pendingGuests = (int)$pdo->query("SELECT COUNT(*) FROM guests WHERE rsvp_status = 'pending'")->fetchColumn();

        $songCount = (int)$pdo->query("
            SELECT COUNT(*) FROM guests 
            WHERE song_requests IS NOT NULL AND length(trim(song_requests)) > 0
        ")->fetchColumn();

        jsonResponse([
            'success' => true,
            'stats' => [
                'totalGuests' => $totalGuests,
                'totalPasses' => $totalPasses,
                'confirmedGuests' => $confirmedGuests,
                'confirmedPasses' => $confirmedPasses,
                'declinedGuests' => $declinedGuests,
                'pendingGuests' => $pendingGuests,
                'songsCount' => $songCount,
                'confirmationRate' => $totalGuests > 0 ? round(($confirmedGuests / $totalGuests) * 100, 1) : 0
            ]
        ], 200);
        break;

    // -------------------------------------------------------------------------
    // GET GUESTS LIST (WITH SEARCH & FILTER)
    // -------------------------------------------------------------------------
    case 'guests':
        $search = isset($_GET['search']) ? trim($_GET['search']) : '';
        $status = isset($_GET['status']) ? trim($_GET['status']) : 'all';

        $sql = "SELECT id, dni, name, passes, rsvp_status, song_requests, confirmed_at, created_at FROM guests WHERE 1=1";
        $params = [];

        if (!empty($search)) {
            $sql .= " AND (dni LIKE :s1 OR name LIKE :s2)";
            $term = '%' . $search . '%';
            $params[':s1'] = $term;
            $params[':s2'] = $term;
        }

        if ($status !== 'all' && in_array($status, ['confirmed', 'declined', 'pending'])) {
            $sql .= " AND rsvp_status = :status";
            $params[':status'] = $status;
        }

        $sql .= " ORDER BY id DESC";

        $stmt = $pdo->prepare($sql);
        $stmt->execute($params);
        $rows = $stmt->fetchAll();

        $guests = array_map(function($g) {
            return [
                'id' => (int)$g['id'],
                'dni' => $g['dni'],
                'name' => $g['name'],
                'passes' => (int)$g['passes'],
                'rsvpStatus' => $g['rsvp_status'],
                'songRequests' => $g['song_requests'] ?? '',
                'confirmedAt' => $g['confirmed_at'],
                'createdAt' => $g['created_at']
            ];
        }, $rows);

        jsonResponse([
            'success' => true,
            'count' => count($guests),
            'guests' => $guests
        ], 200);
        break;

    // -------------------------------------------------------------------------
    // SAVE GUEST (INSERT OR UPDATE)
    // -------------------------------------------------------------------------
    case 'save_guest':
        $input = getJsonInput();

        $id = isset($input['id']) ? (int)$input['id'] : null;
        $dni = isset($input['dni']) ? trim((string)$input['dni']) : '';
        if (strlen($dni) === 7 && ctype_digit($dni)) {
            $dni = '0' . $dni;
        }
        $name = isset($input['name']) ? trim((string)$input['name']) : '';
        $hasPasses = array_key_exists('passes', $input);
        $passes = $hasPasses ? (int)$input['passes'] : 0;
        if ($passes < 1) {
            jsonResponse([
                'success' => false,
                'message' => 'El número de pases debe ser como mínimo 1.'
            ], 400);
        }
        $rsvpStatus = isset($input['rsvpStatus']) && in_array($input['rsvpStatus'], ['confirmed', 'declined', 'pending']) 
            ? $input['rsvpStatus'] 
            : 'pending';

        if (empty($dni) || !preg_match('/^\d{8,9}$/', $dni)) {
            jsonResponse([
                'success' => false,
                'message' => 'El DNI debe tener 8 dígitos numéricos.'
            ], 400);
        }

        if (empty($name)) {
            jsonResponse([
                'success' => false,
                'message' => 'El nombre del invitado es obligatorio.'
            ], 400);
        }

        // Check uniqueness of DNI
        if ($id) {
            $check = $pdo->prepare("SELECT id FROM guests WHERE dni = :dni AND id != :id LIMIT 1");
            $check->execute([':dni' => $dni, ':id' => $id]);
        } else {
            $check = $pdo->prepare("SELECT id FROM guests WHERE dni = :dni LIMIT 1");
            $check->execute([':dni' => $dni]);
        }

        if ($check->fetch()) {
            jsonResponse([
                'success' => false,
                'message' => "El DNI {$dni} ya está registrado para otro invitado."
            ], 409);
        }

        if ($id) {
            // Update existing guest
            $update = $pdo->prepare("
                UPDATE guests 
                SET dni = :dni, name = :name, passes = :passes, rsvp_status = :rsvp_status
                WHERE id = :id
            ");
            $update->execute([
                ':dni' => $dni,
                ':name' => $name,
                ':passes' => $passes,
                ':rsvp_status' => $rsvpStatus,
                ':id' => $id
            ]);

            jsonResponse([
                'success' => true,
                'message' => 'Invitado actualizado exitosamente.'
            ], 200);
        } else {
            // Insert new guest
            $insert = $pdo->prepare("
                INSERT INTO guests (dni, name, passes, rsvp_status, table_number)
                VALUES (:dni, :name, :passes, :rsvp_status, 'General')
            ");
            $insert->execute([
                ':dni' => $dni,
                ':name' => $name,
                ':passes' => $passes,
                ':rsvp_status' => $rsvpStatus
            ]);

            jsonResponse([
                'success' => true,
                'message' => 'Nuevo invitado registrado exitosamente.',
                'newId' => (int)$pdo->lastInsertId()
            ], 201);
        }
        break;

    // -------------------------------------------------------------------------
    // DELETE GUEST
    // -------------------------------------------------------------------------
    case 'delete_guest':
        $input = getJsonInput();
        $id = isset($input['id']) ? (int)$input['id'] : null;

        if (!$id) {
            jsonResponse([
                'success' => false,
                'message' => 'Identificador de invitado inválido.'
            ], 400);
        }

        $stmt = $pdo->prepare("DELETE FROM guests WHERE id = :id");
        $stmt->execute([':id' => $id]);

        if ($stmt->rowCount() > 0) {
            jsonResponse([
                'success' => true,
                'message' => 'Invitado eliminado de la lista.'
            ], 200);
        } else {
            jsonResponse([
                'success' => false,
                'message' => 'No se encontró el invitado indicado.'
            ], 404);
        }
        break;

    // -------------------------------------------------------------------------
    // QUICK UPDATE RSVP STATUS
    // -------------------------------------------------------------------------
    case 'update_rsvp':
        $input = getJsonInput();
        $id = isset($input['id']) ? (int)$input['id'] : null;
        $status = isset($input['status']) ? trim($input['status']) : '';

        if (!$id || !in_array($status, ['confirmed', 'declined', 'pending'])) {
            jsonResponse([
                'success' => false,
                'message' => 'Parámetros inválidos para actualización de asistencia.'
            ], 400);
        }

        $confirmedAt = ($status === 'confirmed') ? date('Y-m-d H:i:s') : null;

        $stmt = $pdo->prepare("
            UPDATE guests 
            SET rsvp_status = :status, confirmed_at = :confirmed_at 
            WHERE id = :id
        ");
        $stmt->execute([':status' => $status, ':confirmed_at' => $confirmedAt, ':id' => $id]);

        jsonResponse([
            'success' => true,
            'message' => 'Estado de asistencia actualizado.'
        ], 200);
        break;

    // -------------------------------------------------------------------------
    // SONGS LIST FOR DJ
    // -------------------------------------------------------------------------
    case 'songs':
        $stmt = $pdo->query("
            SELECT id, dni, name, song_requests, confirmed_at 
            FROM guests 
            WHERE song_requests IS NOT NULL AND length(trim(song_requests)) > 0
            ORDER BY id ASC
        ");
        $rows = $stmt->fetchAll();

        $songs = array_map(function($r) {
            return [
                'id' => (int)$r['id'],
                'dni' => $r['dni'],
                'guestName' => $r['name'],
                'requests' => $r['song_requests']
            ];
        }, $rows);

        jsonResponse([
            'success' => true,
            'count' => count($songs),
            'songs' => $songs
        ], 200);
        break;

    // -------------------------------------------------------------------------
    // EXPORT TO CSV
    // -------------------------------------------------------------------------
    case 'export_csv':
        $stmt = $pdo->query("
            SELECT id, dni, name, passes, rsvp_status, confirmed_at, song_requests 
            FROM guests 
            ORDER BY id ASC
        ");
        $rows = $stmt->fetchAll();

        header('Content-Type: text/csv; charset=UTF-8');
        header('Content-Disposition: attachment; filename="invitados_compartir_navideno.csv"');
        header('Pragma: no-cache');
        header('Expires: 0');

        // Output UTF-8 BOM so Excel opens with proper accents
        echo "\xEF\xBB\xBF";

        $output = fopen('php://output', 'w');
        // CSV Header
        fputcsv($output, [
            'ID',
            'DNI',
            'Nombre Completo',
            'Total Asistentes',
            'Desglose',
            'Estado RSVP',
            'Fecha Confirmación',
            'Sugerencias de Canciones'
        ], ',', '"', "\\");

        $sanitizeCsvField = function ($val): string {
            $str = (string)($val ?? '');
            if ($str !== '' && in_array($str[0], ['=', '+', '-', '@', "\t", "\r"], true)) {
                return "'" . $str;
            }
            return $str;
        };

        foreach ($rows as $row) {
            $statusLabel = match($row['rsvp_status']) {
                'confirmed' => 'Confirmado',
                'declined' => 'No Asistirá',
                default => 'Pendiente'
            };

            $totalPasses = max(1, (int)$row['passes']);
            $invitados = max(0, $totalPasses - 1);
            $desglose = "1 titular + {$invitados} " . ($invitados === 1 ? 'invitado' : 'invitados');
            $cleanSongs = str_replace(["\r\n", "\r", "\n"], ' | ', $row['song_requests'] ?? '');

            fputcsv($output, [
                $row['id'],
                $sanitizeCsvField($row['dni']),
                $sanitizeCsvField($row['name']),
                $totalPasses,
                $desglose,
                $statusLabel,
                $row['confirmed_at'] ?? 'N/A',
                $sanitizeCsvField($cleanSongs)
            ], ',', '"', "\\");
        }

        fclose($output);
        exit;

    default:
        jsonResponse([
            'success' => false,
            'message' => 'Acción no especificada o desconocida.'
        ], 400);
        break;
}
