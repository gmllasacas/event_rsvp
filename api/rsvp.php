<?php
/**
 * RSVP & Song Requests Update Endpoint
 * 
 * Method: POST
 * Payload: { "dni": "12345678", "status": "confirmed" | "declined", "song_requests": "..." }
 */

require_once __DIR__ . '/db.php';

// Validación centralizada de fecha límite
checkRsvpDeadline();

$input = getJsonInput();
$dni = isset($input['dni']) ? trim((string)$input['dni']) : '';
$status = isset($input['status']) ? trim(strtolower((string)$input['status'])) : null;
$hasSongRequests = array_key_exists('song_requests', $input);
$songRequests = $hasSongRequests ? trim((string)$input['song_requests']) : null;
if ($hasSongRequests && ($songRequests === null || $songRequests === '')) {
    jsonResponse([
        'success' => false,
        'message' => 'Debe ingresar al menos una canción o artista sugerido para el DJ.'
    ], 400);
}

$hasPasses = array_key_exists('passes', $input);
$passes = null;
if ($hasPasses) {
    $passesVal = (int)$input['passes'];
    if ($passesVal < 1 || $passesVal > 3) {
        jsonResponse([
            'success' => false,
            'message' => 'El número total de asistentes debe ser de 1 a 3 personas (1 titular + hasta 2 acompañantes).'
        ], 400);
    }
    $passes = $passesVal;
}

if (empty($dni)) {
    jsonResponse([
        'success' => false,
        'message' => 'El número de DNI es obligatorio.'
    ], 400);
}

if ($status !== null && !in_array($status, ['confirmed', 'declined', 'pending'])) {
    jsonResponse([
        'success' => false,
        'message' => 'El estado de RSVP debe ser "confirmed" o "declined".'
    ], 400);
}

$cleanDni = $dni;
$paddedDni = (strlen($cleanDni) === 7 && ctype_digit($cleanDni)) ? '0' . $cleanDni : $cleanDni;
$unpaddedDni = (strlen($cleanDni) === 8 && $cleanDni[0] === '0' && ctype_digit($cleanDni)) ? substr($cleanDni, 1) : $cleanDni;

$pdo = getDatabaseConnection();

// Verify guest existence first (handles both 7 and 8 digits)
$check = $pdo->prepare("
    SELECT id, dni, name, rsvp_status, song_requests, passes 
    FROM guests 
    WHERE dni = :d1 OR dni = :d2 OR dni = :d3 
    LIMIT 1
");
$check->execute([
    ':d1' => $cleanDni,
    ':d2' => $paddedDni,
    ':d3' => $unpaddedDni
]);
$guest = $check->fetch();

if (!$guest) {
    jsonResponse([
        'success' => false,
        'message' => 'Invitado no encontrado.'
    ], 404);
}

$guestId = (int)$guest['id'];

// Build dynamic update query
$fields = [];
$params = [':id' => $guestId];

if ($status !== null) {
    $fields[] = "rsvp_status = :status";
    $params[':status'] = $status;
    $fields[] = "confirmed_at = :confirmed_at";
    $params[':confirmed_at'] = ($status === 'confirmed') ? date('Y-m-d H:i:s') : null;
    if ($status === 'confirmed' && !$hasPasses && (int)$guest['passes'] < 1) {
        $fields[] = "passes = 1";
    }
}

if ($hasPasses) {
    $fields[] = "passes = :passes";
    $params[':passes'] = $passes;
}

if ($hasSongRequests) {
    $fields[] = "song_requests = :song_requests";
    $params[':song_requests'] = $songRequests;
}

if (!empty($fields)) {
    $sql = "UPDATE guests SET " . implode(", ", $fields) . " WHERE id = :id";
    $update = $pdo->prepare($sql);
    $update->execute($params);
}

// Return fresh updated guest record
$fetchStmt = $pdo->prepare("
    SELECT id, dni, name, passes, rsvp_status, song_requests, confirmed_at 
    FROM guests 
    WHERE id = :id
    LIMIT 1
");
$fetchStmt->execute([':id' => $guestId]);
$updated = $fetchStmt->fetch();

$message = 'Información actualizada con éxito.';
if ($status === 'confirmed') {
    $message = 'Su asistencia ha sido confirmada con éxito. Lo esperamos en la Gala.';
} elseif ($status === 'declined') {
    $message = 'Hemos registrado su respuesta. Lamentamos que no pueda acompañarnos.';
} elseif ($hasPasses || $hasSongRequests) {
    $message = 'Su información y sugerencias han sido guardadas con éxito.';
}

jsonResponse([
    'success' => true,
    'message' => $message,
    'guest' => [
        'id' => (int)$updated['id'],
        'dni' => $updated['dni'],
        'name' => $updated['name'],
        'passes' => (int)$updated['passes'],
        'rsvpStatus' => $updated['rsvp_status'],
        'songRequests' => $updated['song_requests'] ?? '',
        'confirmedAt' => $updated['confirmed_at']
    ]
], 200);
