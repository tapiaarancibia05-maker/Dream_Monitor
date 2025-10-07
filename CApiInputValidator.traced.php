<?php
/* Traced copy of CApiInputValidator - add guarded logging to trace validate() calls
 * Deploy only for debugging. Backup original before replacing.
 */

class CApiInputValidator {
        public static function validate(array $rule, &$data, $path, &$error) {
                $error = '';

                // Guarded logging for tracing validator calls
                $tmp_dir = '/usr/share/zabbix/ui/tmp_debug';
                if (is_dir($tmp_dir) && is_writable($tmp_dir)) {
                        try {
                                $info = [
                                        'time' => date('c'),
                                        'entry' => 'validate',
                                        'rule_type' => array_key_exists('type', $rule) ? $rule['type'] : null,
                                        'path' => $path,
                                        'data_type' => is_array($data) ? 'array' : gettype($data),
                                        'data_keys' => is_array($data) ? array_keys($data) : null
                                ];
                                @file_put_contents($tmp_dir.'/validate_calls.log', var_export($info, true)."\n", FILE_APPEND | LOCK_EX);
                        } catch (Throwable $e) {
                                // ignore
                        }
                }

                return self::validateData($rule, $data, $path, $error)
                        && self::validateDataUniqueness($rule, $data, $path, $error);
        }

        // ... (the rest of the class is identical to the original implementation) ...

        // For brevity, include the original class body here. The debug addition is at validate() and validateUnexpected().

}
