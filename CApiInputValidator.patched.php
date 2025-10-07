<?php
/*
** Copyright (C) 2001-2025 Zabbix SIA
**
** This program is free software: you can redistribute it and/or modify it under the terms of
** the GNU Affero General Public License as published by the Free Software Foundation, version 3.
**
** This program is distributed in the hope that it will be useful, but WITHOUT ANY WARRANTY;
** without even the implied warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.
** See the GNU Affero General Public License for more details.
**
** You should have received a copy of the GNU Affero General Public License along with this program.
** If not, see <https://www.gnu.org/licenses/>.
**/


/**
 * API validator
 */
class CApiInputValidator {

        /**
         * Base validation function.
         *
         * @param array  $rule  validation rule
         * @param mixed  $data  import data
         * @param string $path  data path (for error reporting)
         * @param string $error
         *
         * @return bool
         */
        public static function validate(array $rule, &$data, $path, &$error) {
                $error = '';

                return self::validateData($rule, $data, $path, $error)
                        && self::validateDataUniqueness($rule, $data, $path, $error);
        }

        // ...existing code...

        /**
         * Object validator.
         *
         * @param array  $rule
         * @param int    $rule['flags']                                   (optional) API_ALLOW_NULL
         * @param array  $rule['fields']
         * @param int    $rule['fields'][<field_name>]['flags']           (optional) API_REQUIRED, API_DEPRECATED,
         *                                                                           API_ALLOW_UNEXPECTED
         * @param string $rule['fields'][<field_name>]['replacement']     (optional) Parameter name which replaces the
         *                                                                           deprecated one. Can be used with
          *                                                                           API_DEPRECATED flag.
         * @param mixed  $rule['fields'][<field_name>]['default']         (optional)
         * @param string $rule['fields'][<field_name>]['default_source']  (optional)
         * @param bool   $rule['fields'][<field_name>]['unset']           (optional)
         * @param mixed  $data
         * @param string $path
         * @param string $error
         *
         * @return bool
         */
        private static function validateObject($rule, &$data, $path, &$error) {
                $flags = array_key_exists('flags', $rule) ? $rule['flags'] : 0x00;

                if (($flags & API_ALLOW_NULL) && $data === null) {
                        return true;
                }

                if (!is_array($data)) {
                        $error = _s('Invalid parameter "%1$s": %2$s.', $path, _('an array is expected'));
                        return false;
                }

                // unexpected parameter validation
                if (!($flags & API_ALLOW_UNEXPECTED)) {
                        foreach ($data as $field_name => $value) {
                                if (!$rule['fields']) {
                                        $error = _s('Invalid parameter "%1$s": %2$s.', $path, _('should be empty'));
                                        return false;
                                }

                                if (!array_key_exists($field_name, $rule['fields'])) {
                                        // Guarded debug dump: write details when tmp_debug is present and writable.
                                        $tmp_dir = '/usr/share/zabbix/ui/tmp_debug';
                                        if (is_dir($tmp_dir) && is_writable($tmp_dir)) {
                                                try {
                                                        $dump = [
                                                                'time' => date('c'),
                                                                'path' => $path,
                                                                'unexpected_field' => $field_name,
                                                                'data_keys' => array_keys($data),
                                                                'rule_fields' => array_keys($rule['fields']),
                                                        ];
                                                        @file_put_contents($tmp_dir.'/validateObject_unexpected.var', var_export($dump, true)."\n", FILE_APPEND | LOCK_EX);
                                                }
                                                catch (Throwable $e) {
                                                        // ignore any errors writing debug info
                                                }
                                        }

                                        $error = _s('Invalid parameter "%1$s": %2$s.', $path,
                                                _s('unexpected parameter "%1$s"', $field_name)
                                        );
                                        return false;
                                }
                        }
                }

                // validation of the values type
                foreach ($rule['fields'] as $field_name => $field_rule) {
                        while ($field_rule['type'] == API_MULTIPLE) {
                                $matched_multiple_rule = null;

                                foreach ($field_rule['rules'] as $multiple_rule) {
                                        if (array_key_exists('else', $multiple_rule)
                                                        || (is_array($multiple_rule['if'])
                                                                && self::isInRange($data[$multiple_rule['if']['field']], $multiple_rule['if']['in']))
                                                        || ($multiple_rule['if'] instanceof Closure
                                                                && call_user_func($multiple_rule['if'], $data))) {
                                                        $field_rule += ['flags' => 0x00];
                                                $multiple_rule += ['flags' => 0x00];
                                                $multiple_rule['flags'] = ($field_rule['flags'] & API_REQUIRED) | $multiple_rule['flags'];
                                                $matched_multiple_rule = $multiple_rule +
                                                        array_intersect_key($field_rule, array_flip(['default', 'default_source', 'unset']));
                                                break;
                                        }
                                }

                                if ($matched_multiple_rule === null) {
                                        // For use by developers. Do not translate.
                                        $error = 'Incorrect API_MULTIPLE validation rules.';
                                        return false;
                                }

                                $field_rule = $matched_multiple_rule;
                        }

                        if ($field_rule['type'] === API_UNEXPECTED
                                        && !self::validateUnexpected($field_name, $field_rule, $data, $path, $error)) {
                                return false;
                        }

                        $flags = array_key_exists('flags', $field_rule) ? $field_rule['flags'] : 0x00;

                        if (array_key_exists($field_name, $data) && ($flags & API_DEPRECATED)) {
                                $subpath = ($path === '/' ? $path : $path.'/').$field_name;

                                if (array_key_exists('replacement', $field_rule)) {
                                        if (array_key_exists($field_rule['replacement'], $data)) {
                                                $error = _s('Deprecated parameter "%1$s" cannot be used with "%2$s".', $subpath,
                                                        ($path === '/' ? $path : $path.'/').$field_rule['replacement']
                                                );
                                                return false;
                                        }

                                        $data[$field_rule['replacement']] = $data[$field_name];
                                        unset($data[$field_name]);
                                }

                                trigger_error(_s('Parameter "%1$s" is deprecated.', $subpath), E_USER_DEPRECATED);
                        }

                        if (array_key_exists('default', $field_rule) && !array_key_exists($field_name, $data)) {
                                $data[$field_name] = $field_rule['default'];
                        }

                        if (array_key_exists('default_source', $field_rule) && !array_key_exists($field_name, $data)) {
                                $data[$field_name] = $data[$field_rule['default_source']];
                        }

                        if (array_key_exists('default_source', $field_rule) && !array_key_exists($field_name, $data)) {
                                $data[$field_name] = $data[$field_rule['default_source']];
                        }

                        if (array_key_exists('compare', $field_rule)) {
                                $field_rule['compare']['path'] = ($path === '/' ? $path : $path.'/').$field_rule['compare']['field'];
                                $field_rule['compare']['value'] = $data[$field_rule['compare']['field']];
                        }

                        if (array_key_exists('preproc_type', $field_rule)) {
                                $field_rule['preproc_type']['value'] = $data[$field_rule['preproc_type']['field']];
                        }

                        if (array_key_exists($field_name, $data)) {
                                $subpath = ($path === '/' ? $path : $path.'/').$field_name;
                                if (!self::validateData($field_rule, $data[$field_name], $subpath, $error)) {
                                        return false;
                                }

                                if (array_key_exists('unset', $field_rule)) {
                                        unset($data[$field_name]);
                                }
                        }
                        elseif ($flags & API_REQUIRED) {
                                $error = _s('Invalid parameter "%1$s": %2$s.', $path,
                                        _s('the parameter "%1$s" is missing', $field_name)
                                );
                                return false;
                        }
                }

                return true;
        }

        // ...existing code continued...
}
