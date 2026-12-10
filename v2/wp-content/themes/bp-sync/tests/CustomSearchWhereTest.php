<?php
/**
 * Unit Tests for custom_search_where() function
 *
 * Tests the WHERE clause customization for WordPress search queries
 * to include tag and category name matching.
 *
 * @package BP_Sync_Theme
 * @subpackage Tests
 */

use PHPUnit\Framework\TestCase;

class CustomSearchWhereTest extends TestCase {

    protected $wpdb;
    protected $original_get;

    /**
     * Set up test environment before each test
     */
    protected function setUp(): void {
        parent::setUp();
        global $wpdb;
        $this->wpdb = $wpdb;
        
        // Store original $_GET state
        $this->original_get = $_GET;
        
        // Reset search context
        reset_search_context();
    }

    /**
     * Clean up after each test
     */
    protected function tearDown(): void {
        // Restore original $_GET state
        $_GET = $this->original_get;
        reset_search_context();
        parent::tearDown();
    }

    /**
     * Test that WHERE clause is not modified when not in search context
     */
    public function test_where_not_modified_when_not_searching() {
        set_search_context(false);
        
        $original_where = "WHERE wp_posts.post_status = 'publish'";
        $result = custom_search_where($original_where);
        
        $this->assertEquals($original_where, $result, 
            'WHERE clause should not be modified when not in search context');
    }

    /**
     * Test that WHERE clause is modified when in search context
     */
    public function test_where_modified_when_searching() {
        set_search_context(true, 'test query');
        
        $original_where = "WHERE wp_posts.post_status = 'publish'";
        $result = custom_search_where($original_where);
        
        $this->assertStringContainsString('OR (t.name LIKE', $result,
            'WHERE clause should contain OR condition for tag/category search');
        $this->assertStringContainsString("'%test query%'", $result,
            'WHERE clause should contain the search query');
        $this->assertStringContainsString("AND {$this->wpdb->posts}.post_status = 'publish'", $result,
            'WHERE clause should include post_status check');
    }

    /**
     * Test that the search query is properly escaped in WHERE clause
     */
    public function test_search_query_included_in_where() {
        $search_term = 'wordpress';
        set_search_context(true, $search_term);
        
        $original_where = "WHERE 1=1";
        $result = custom_search_where($original_where);
        
        $this->assertStringContainsString("%{$search_term}%", $result,
            'WHERE clause should include the search term with wildcards');
    }

    /**
     * Test WHERE clause with special characters in search query
     */
    public function test_where_with_special_characters() {
        set_search_context(true, "test's query");
        
        $original_where = "WHERE 1=1";
        $result = custom_search_where($original_where);
        
        $this->assertStringContainsString('OR (t.name LIKE', $result,
            'WHERE clause should be added even with special characters');
    }

    /**
     * Test that original WHERE clause is preserved
     */
    public function test_original_where_preserved() {
        set_search_context(true, 'test');
        
        $original_where = "WHERE wp_posts.post_type = 'post' AND wp_posts.post_status = 'publish'";
        $result = custom_search_where($original_where);
        
        $this->assertStringStartsWith($original_where, $result,
            'Original WHERE clause should be preserved at the start');
        $this->assertStringContainsString('OR (t.name LIKE', $result,
            'Additional OR condition should be appended');
    }

    /**
     * Test WHERE clause with empty search query
     */
    public function test_where_with_empty_search_query() {
        set_search_context(true, '');
        
        $original_where = "WHERE 1=1";
        $result = custom_search_where($original_where);
        
        $this->assertStringContainsString("t.name LIKE '%%'", $result,
            'WHERE clause should handle empty search query gracefully');
    }

    /**
     * Test that table alias 't' is used for terms table
     */
    public function test_uses_correct_table_alias() {
        set_search_context(true, 'test');
        
        $original_where = "WHERE 1=1";
        $result = custom_search_where($original_where);
        
        $this->assertStringContainsString('t.name', $result,
            'WHERE clause should use "t" alias for terms table');
    }

    /**
     * Test that wpdb posts table is referenced correctly
     */
    public function test_uses_wpdb_posts_table() {
        set_search_context(true, 'test');
        
        $original_where = "WHERE 1=1";
        $result = custom_search_where($original_where);
        
        $this->assertStringContainsString("{$this->wpdb->posts}.post_status", $result,
            'WHERE clause should reference wpdb posts table correctly');
    }

    /**
     * Test WHERE clause structure with complex original WHERE
     */
    public function test_where_with_complex_original_clause() {
        set_search_context(true, 'search term');
        
        $original_where = "WHERE (wp_posts.post_type = 'post' OR wp_posts.post_type = 'page') " .
                         "AND wp_posts.post_status = 'publish' " .
                         "AND wp_posts.post_date < NOW()";
        $result = custom_search_where($original_where);
        
        $this->assertStringStartsWith($original_where, $result,
            'Complex original WHERE clause should be fully preserved');
        $this->assertStringContainsString('OR (t.name LIKE', $result,
            'Tag/category search should be appended to complex WHERE');
    }

    /**
     * Test that only published posts are included in tag/category search
     */
    public function test_only_published_posts_in_tag_search() {
        set_search_context(true, 'test');
        
        $original_where = "WHERE 1=1";
        $result = custom_search_where($original_where);
        
        $this->assertMatchesRegularExpression(
            "/OR \(t\.name LIKE.*AND.*post_status = 'publish'\)/",
            $result,
            'Tag/category search should only include published posts'
        );
    }
}
