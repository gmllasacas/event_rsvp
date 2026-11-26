<?php
/**
 * DNI Verification Endpoint
 * 
 * Method: POST (or GET for rapid testing)
 * Payload: { "dni": "12345678" }
 */

require_once __DIR__ . '/db.php';

// Validación centralizada de fecha límite
checkRsvpDeadline();

$input = getJsonInput();
$dni = '';
if (!empty($input['dni'])) {
    $dni = trim((string)$input['dni']);
} elseif (!empty($input['identifier'])) {
    $dni = trim((string)$input['identifier']);
} elseif (isset($_GET['dni'])) {
    $dni = trim((string)$_GET['dni']);
}

if (empty($dni)) {
    jsonResponse([
        'success' => false,
        'message' => 'Ingrese su número de DNI.'
    ], 400);
}

$cleanDni = $dni;
$paddedDni = (strlen($cleanDni) === 7 && ctype_digit($cleanDni)) ? '0' . $cleanDni : $cleanDni;
$unpaddedDni = (strlen($cleanDni) === 8 && $cleanDni[0] === '0' && ctype_digit($cleanDni)) ? substr($cleanDni, 1) : $cleanDni;

$pdo = getDatabaseConnection();
$clientIp = $_SERVER['REMOTE_ADDR'] ?? '127.0.0.1';

// Rate Limiting contra fuerza bruta y scraping masivo de DNIs
function checkVerifyRateLimit(PDO $pdo, string $ip): void {
    $pdo->exec("
        CREATE TABLE IF NOT EXISTS verify_rate_limits (
            ip TEXT PRIMARY KEY,
            failed_attempts INTEGER DEFAULT 0,
            last_attempt INTEGER
        )
    ");

    $stmt = $pdo->prepare("SELECT failed_attempts, last_attempt FROM verify_rate_limits WHERE ip = :ip");
    $stmt->execute([':ip' => $ip]);
    $row = $stmt->fetch();

    $now = time();
    $lockoutWindow = 600; // 10 minutos
    $maxAttempts = 15;

    if ($row) {
        $failed = (int)$row['failed_attempts'];
        $last = (int)$row['last_attempt'];

        if ($now - $last > $lockoutWindow) {
            $pdo->prepare("DELETE FROM verify_rate_limits WHERE ip = :ip")->execute([':ip' => $ip]);
            return;
        }

        if ($failed >= $maxAttempts) {
            $remaining = $lockoutWindow - ($now - $last);
            jsonResponse([
                'success' => false,
                'message' => "Demasiados intentos de verificación no válidos. Acceso temporalmente pausado por {$remaining} segundos."
            ], 429);
        }
    }
}

function recordVerifyFailedAttempt(PDO $pdo, string $ip): void {
    $now = time();
    $stmt = $pdo->prepare("
        INSERT INTO verify_rate_limits (ip, failed_attempts, last_attempt) 
        VALUES (:ip, 1, :now)
        ON CONFLICT(ip) DO UPDATE SET 
            failed_attempts = failed_attempts + 1,
            last_attempt = :now
    ");
    $stmt->execute([':ip' => $ip, ':now' => $now]);
}

function clearVerifyAttempts(PDO $pdo, string $ip): void {
    $stmt = $pdo->prepare("DELETE FROM verify_rate_limits WHERE ip = :ip");
    $stmt->execute([':ip' => $ip]);
}

checkVerifyRateLimit($pdo, $clientIp);

$stmt = $pdo->prepare("
    SELECT id, dni, name, passes, rsvp_status, song_requests, confirmed_at 
    FROM guests 
    WHERE dni = :dni OR dni = :padded OR dni = :unpadded
    LIMIT 1
");

$stmt->execute([
    ':dni' => $cleanDni,
    ':padded' => $paddedDni,
    ':unpadded' => $unpaddedDni
]);
$guest = $stmt->fetch();

if (!$guest) {
    recordVerifyFailedAttempt($pdo, $clientIp);
    jsonResponse([
        'success' => false,
        'message' => 'El DNI ingresado no figura en el registro oficial de la Gala.'
    ], 404);
}

clearVerifyAttempts($pdo, $clientIp);

jsonResponse([
    'success' => true,
    'message' => 'Invitado identificado exitosamente.',
    'guest' => [
        'id' => (int)$guest['id'],
        'dni' => $guest['dni'],
        'name' => $guest['name'],
        'passes' => (int)$guest['passes'],
        'rsvpStatus' => $guest['rsvp_status'],
        'songRequests' => $guest['song_requests'] ?? '',
        'confirmedAt' => $guest['confirmed_at']
    ]
], 200);

