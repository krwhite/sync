<?php
/**
 * PHPUnit Bootstrap for BP-Sync Theme Tests
 *
 * This file sets up the test environment for the bp-sync theme.
 * It loads WordPress test framework and the theme's functions.
 */

// Define test environment
define('BP_SYNC_TESTS_DIR', __DIR__);
define('BP_SYNC_THEME_DIR', dirname(__DIR__));

// Mock WordPress globals and functions needed for testing
global $wpdb, $table_prefix;

// Create a mock wpdb object for testing
if (!class_exists('wpdb')) {
    class wpdb {
        public $posts = 'wp_posts';
        public $term_relationships = 'wp_term_relationships';
        public $term_taxonomy = 'wp_term_taxonomy';
        public $terms = 'wp_terms';
        public $prefix = 'wp_';
    }
}

$wpdb = new wpdb();
$table_prefix = 'wp_';

// Mock WordPress functions used in the theme
if (!function_exists('get_search_query')) {
    function get_search_query() {
        return isset($_GET['s']) ? $_GET['s'] : '';
    }
}

if (!function_exists('is_search')) {
    function is_search() {
        global $_is_search;
        return isset($_is_search) ? $_is_search : false;
    }
}

// Helper function to set search context for tests
function set_search_context($is_search = true, $search_query = '') {
    global $_is_search;
    $_is_search = $is_search;
    if ($search_query) {
        $_GET['s'] = $search_query;
    }
}

// Helper function to reset search context
function reset_search_context() {
    global $_is_search;
    $_is_search = false;
    unset($_GET['s']);
}

// Load the theme functions that we're testing
// We'll extract just the functions we need to avoid loading the entire WordPress environment
require_once BP_SYNC_THEME_DIR . '/functions.php';

echo "Bootstrap loaded successfully.\n";
