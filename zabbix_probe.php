<?php
/*
 * zabbix_probe.php
 * Safe probe script to help debug API JSON-RPC input without editing core files.
 * Usage:
 *  - Copy this file to /usr/share/zabbix/ui/tmp_debug/zabbix_probe.php on the Zabbix server (or any web-accessible path under the Zabbix UI root).
 *  - Ensure the tmp_debug directory exists and is writable by the webserver (chmod 0777 tmp_debug for debugging).
 *  - Send your JSON-RPC request to the same endpoint you've been using (api_jsonrpc.php). To use this probe, POST the same body directly to this script.
 *  - The script writes a var_export() dump to /usr/share/zabbix/ui/tmp_debug/zabbix_probe_output.var
 *
 * This script intentionally avoids including or modifying core validator files. It will attempt to include the Zabbix `func.inc.php`
 * from the UI if present to call `zbx_toArray()` and mimic how the core wraps calls.
 */

// target debug directory
$tmp_dir = '/usr/share/zabbix/ui/tmp_debug';
if (!is_dir($tmp_dir)) {
    @mkdir($tmp_dir, 0777, true);
}

// read raw input
$raw = file_get_contents('php://input');
$decoded = json_decode($raw, true);

// prepare dump
$dump = [
    'time' => date('c'),
    'php_sapi' => php_sapi_name(),
    'raw_input' => $raw,
    'json_decoded' => $decoded,
    'zbx_toArray_called' => false,
    'zbx_toArray_result' => null,
    'errors' => []
];

// try to locate and include the UI func.inc.php so we can call zbx_toArray()
$possible_paths = [
    '/usr/share/zabbix/ui/include/func.inc.php',
    __DIR__ . '/include/func.inc.php',
    __DIR__ . '/../include/func.inc.php',
];

$included = false;
foreach ($possible_paths as $p) {
    if (@file_exists($p)) {
        try {
            include_once $p;
            $included = true;
            break;
        } catch (Throwable $e) {
            $dump['errors'][] = 'include_error: ' . $e->getMessage();
        }
    }
}

if ($included && function_exists('zbx_toArray')) {
    try {
        $result = zbx_toArray($decoded);
        $dump['zbx_toArray_called'] = true;
        $dump['zbx_toArray_result'] = $result;
    } catch (Throwable $e) {
        $dump['errors'][] = 'zbx_toArray_exception: ' . $e->getMessage();
    }
}

// If zbx_toArray not available, try to mimic its behavior: wrap associative arrays into array($value)
if (!$dump['zbx_toArray_called']) {
    if (is_array($decoded) && self_is_assoc($decoded)) {
        $dump['zbx_toArray_result'] = [$decoded];
    } else {
        $dump['zbx_toArray_result'] = $decoded;
    }
}

// write dump
$ofile = $tmp_dir . '/zabbix_probe_output.var';
$w = @file_put_contents($ofile, var_export($dump, true) . "\n", FILE_APPEND | LOCK_EX);
if ($w === false) {
    header($_SERVER['SERVER_PROTOCOL'] . ' 500 Internal Server Error');
    echo "ERROR: cannot write debug file to $ofile\n";
    exit(1);
}

// return minimal JSON to caller so curl doesn't hang
header('Content-Type: application/json');
echo json_encode(['status' => 'ok', 'dump_file' => $ofile]);

// helper: is associative
function self_is_assoc(array $arr) {
    if ([] === $arr) return false;
    return array_keys($arr) !== range(0, count($arr) - 1);
}
