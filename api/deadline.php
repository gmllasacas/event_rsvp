<?php
/**
 * Public Deadline Status Endpoint
 */

require_once __DIR__ . '/db.php';

$cfg = getDeadlineConfig();
$isExpired = isRsvpDeadlineExpired();

jsonResponse([
    'success' => true,
    'deadlineIso' => $cfg['deadlineIso'],
    'deadlineText' => $cfg['deadlineText'],
    'isExpired' => $isExpired
], 200);
