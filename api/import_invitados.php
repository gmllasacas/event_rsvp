<?php
require_once __DIR__ . '/db.php';

// Seguridad: Restringir ejecución exclusivamente a terminal (CLI)
if (php_sapi_name() !== 'cli') {
    http_response_code(403);
    header('Content-Type: application/json; charset=UTF-8');
    echo json_encode([
        'success' => false,
        'message' => 'Acceso denegado. Este script de importación masiva solo puede ejecutarse desde la terminal (CLI).'
    ], JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
    exit;
}

$customCsv = $argv[1] ?? null;
$csvFile = $customCsv ? $customCsv : (__DIR__ . '/data/invitados.csv');

if (!file_exists($csvFile)) {
    die("Error: No se encontró el archivo $csvFile\n");
}

function fixMojibake($str) {
    $fixes = [
        'Ã¡' => 'á',
        'Ã©' => 'é',
        'Ã­' => 'í',
        'Ã³' => 'ó',
        'Ãº' => 'ú',
        'Ã ' => 'Á',
        'Ã‰' => 'É',
        'Ã ' => 'Í',
        'Ã“' => 'Ó',
        'Ãš' => 'Ú',
        'Ã±' => 'ñ',
        'Ã‘' => 'Ñ',
        'Ã¼' => 'ü',
        'Ãœ' => 'Ü',
    ];
    return strtr($str, $fixes);
}

$pdo = getDatabaseConnection();

$content = file_get_contents($csvFile);
// Strip UTF-8 BOM if present
$content = preg_replace('/^\xEF\xBB\xBF/', '', $content);

$lines = explode("\n", $content);
$guests = [];
$seenDni = [];
$duplicatesCount = 0;

foreach ($lines as $line) {
    $line = trim($line);
    if (empty($line)) continue;

    $parts = str_getcsv($line, ',', '"', '\\');
    if (count($parts) < 2) continue;

    $name = fixMojibake(trim(preg_replace('/^\xEF\xBB\xBF/', '', $parts[0])));
    $dni = trim($parts[1]);
    if (strlen($dni) === 7 && ctype_digit($dni)) {
        $dni = '0' . $dni;
    }

    if (!empty($name) && !empty($dni)) {
        // Remove duplicates by DNI, keep the first occurrence
        if (isset($seenDni[$dni])) {
            $duplicatesCount++;
            continue;
        }
        $seenDni[$dni] = true;
        $guests[] = [
            'name' => $name,
            'dni' => $dni
        ];
    }
}

echo "Total líneas leídas: " . count($lines) . "\n";
echo "Total duplicados omitidos: $duplicatesCount\n";
echo "Total invitados únicos: " . count($guests) . "\n";

$pdo->beginTransaction();

try {
    $pdo->exec("DELETE FROM guests");
    try {
        $pdo->exec("DELETE FROM sqlite_sequence WHERE name='guests'");
    } catch (Exception $e) {}

    $insert = $pdo->prepare("
        INSERT INTO guests (dni, name, passes, rsvp_status, table_number, song_requests, confirmed_at)
        VALUES (:dni, :name, 0, 'pending', 'General', NULL, NULL)
    ");

    $count = 0;
    foreach ($guests as $g) {
        $insert->execute([
            ':dni' => $g['dni'],
            ':name' => $g['name']
        ]);
        $count++;
    }

    $pdo->commit();
    echo "¡Completado! $count invitados insertados exitosamente en la base de datos.\n\n";

    $stmt = $pdo->query("SELECT id, dni, name, passes, rsvp_status FROM guests ORDER BY id ASC LIMIT 5");
    echo "Primeros 5 registros:\n";
    while ($row = $stmt->fetch()) {
        echo "- ID {$row['id']}: {$row['name']} | DNI: {$row['dni']} | Pases: {$row['passes']} | Estado: {$row['rsvp_status']}\n";
    }

    $last = $pdo->query("SELECT id, dni, name, passes, rsvp_status FROM guests ORDER BY id DESC LIMIT 3")->fetchAll();
    echo "\nÚltimos 3 registros:\n";
    foreach ($last as $row) {
        echo "- ID {$row['id']}: {$row['name']} | DNI: {$row['dni']} | Pases: {$row['passes']} | Estado: {$row['rsvp_status']}\n";
    }

    $total = $pdo->query("SELECT COUNT(*) FROM guests")->fetchColumn();
    echo "\nTotal final en BD: $total registros.\n";
} catch (Exception $e) {
    $pdo->rollBack();
    die("Error en BD: " . $e->getMessage() . "\n");
}
