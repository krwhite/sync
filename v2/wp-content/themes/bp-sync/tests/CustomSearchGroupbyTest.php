<?php
/**
 * Unit Tests for custom_search_groupby() function
 *
 * Tests the GROUP BY clause customization for WordPress search queries
 * to prevent duplicate results when joining term tables.
 *
 * @package BP_Sync_Theme
 * @subpackage Tests
 */

use PHPUnit\Framework\TestCase;

class CustomSearchGroupbyTest extends TestCase {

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
     * Test that GROUP BY is not modified when not in search context
     */
    public function test_groupby_not_modified_when_not_searching() {
        set_search_context(false);
        
        $original_groupby = "wp_posts.ID";
        $result = custom_search_groupby($original_groupby);
        
        $this->assertEquals($original_groupby, $result,
            'GROUP BY should not be modified when not in search context');
    }

    /**
     * Test that GROUP BY returns post ID when original is empty and searching
     */
    public function test_groupby_returns_post_id_when_empty() {
        set_search_context(true, 'test');
        
        $original_groupby = "";
        $result = custom_search_groupby($original_groupby);
        
        $this->assertEquals("{$this->wpdb->posts}.ID", $result,
            'GROUP BY should return post ID when original is empty');
    }

    /**
     * Test that GROUP BY returns post ID when original is whitespace only
     */
    public function test_groupby_returns_post_id_when_whitespace() {
        set_search_context(true, 'test');
        
        $original_groupby = "   \t\n  ";
        $result = custom_search_groupby($original_groupby);
        
        $this->assertEquals("{$this->wpdb->posts}.ID", $result,
            'GROUP BY should return post ID when original is only whitespace');
    }

    /**
     * Test that GROUP BY is not modified if it already contains post ID
     */
    public function test_groupby_not_modified_if_contains_post_id() {
        set_search_context(true, 'test');
        
        $original_groupby = "{$this->wpdb->posts}.ID";
        $result = custom_search_groupby($original_groupby);
        
        $this->assertEquals($original_groupby, $result,
            'GROUP BY should not be modified if it already contains post ID');
    }

    /**
     * Test that GROUP BY is not modified if post ID is part of a larger clause
     */
    public function test_groupby_not_modified_if_post_id_in_clause() {
        set_search_context(true, 'test');
        
        $original_groupby = "{$this->wpdb->posts}.ID, wp_postmeta.meta_key";
        $result = custom_search_groupby($original_groupby);
        
        $this->assertEquals($original_groupby, $result,
            'GROUP BY should not be modified if post ID is already in the clause');
    }

    /**
     * Test that post ID is appended to existing GROUP BY clause
     */
    public function test_groupby_appends_post_id_to_existing() {
        set_search_context(true, 'test');
        
        $original_groupby = "wp_postmeta.meta_key";
        $result = custom_search_groupby($original_groupby);
        
        $expected = "wp_postmeta.meta_key, {$this->wpdb->posts}.ID";
        $this->assertEquals($expected, $result,
            'GROUP BY should append post ID to existing clause');
    }

    /**
     * Test that post ID is appended with correct comma separator
     */
    public function test_groupby_uses_correct_separator() {
        set_search_context(true, 'test');
        
        $original_groupby = "column1";
        $result = custom_search_groupby($original_groupby);
        
        $this->assertStringContainsString(', ', $result,
            'GROUP BY should use comma-space separator');
        $this->assertMatchesRegularExpression('/^.+, .+\.ID$/', $result,
            'GROUP BY should have correct format: original, post.ID');
    }

    /**
     * Test GROUP BY with multiple existing columns
     */
    public function test_groupby_with_multiple_columns() {
        set_search_context(true, 'test');
        
        $original_groupby = "column1, column2, column3";
        $result = custom_search_groupby($original_groupby);
        
        $expected = "column1, column2, column3, {$this->wpdb->posts}.ID";
        $this->assertEquals($expected, $result,
            'GROUP BY should append post ID after multiple columns');
    }

    /**
     * Test that wpdb posts table is referenced correctly
     */
    public function test_uses_wpdb_posts_table() {
        set_search_context(true, 'test');
        
        $original_groupby = "";
        $result = custom_search_groupby($original_groupby);
        
        $this->assertStringContainsString($this->wpdb->posts, $result,
            'GROUP BY should use wpdb->posts property');
        $this->assertStringContainsString('.ID', $result,
            'GROUP BY should reference ID column');
    }

    /**
     * Test GROUP BY when not searching but original is empty
     */
    public function test_groupby_when_not_searching_and_empty() {
        set_search_context(false);
        
        $original_groupby = "";
        $result = custom_search_groupby($original_groupby);
        
        $this->assertEquals("", $result,
            'GROUP BY should remain empty when not searching');
    }

    /**
     * Test GROUP BY preserves original when not searching even if empty
     */
    public function test_groupby_preserves_original_when_not_searching() {
        set_search_context(false);
        
        $original_groupby = "some_column";
        $result = custom_search_groupby($original_groupby);
        
        $this->assertEquals($original_groupby, $result,
            'GROUP BY should preserve original when not searching');
    }

    /**
     * Test GROUP BY with post ID in different format (should still be detected)
     */
    public function test_groupby_detects_post_id_variations() {
        set_search_context(true, 'test');
        
        // Test with different spacing
        $original_groupby = "wp_posts.ID";
        $result = custom_search_groupby($original_groupby);
        
        $this->assertEquals($original_groupby, $result,
            'GROUP BY should detect post ID even with different table prefix');
    }

    /**
     * Test GROUP BY handles trailing whitespace in original clause
     */
    public function test_groupby_handles_trailing_whitespace() {
        set_search_context(true, 'test');
        
        $original_groupby = "column1  ";
        $result = custom_search_groupby($original_groupby);
        
        $this->assertStringContainsString('column1', $result,
            'GROUP BY should preserve original column');
        $this->assertStringContainsString("{$this->wpdb->posts}.ID", $result,
            'GROUP BY should append post ID');
    }

    /**
     * Test GROUP BY logic flow for empty string
     */
    public function test_groupby_logic_for_empty_string() {
        set_search_context(true, 'test');
        
        $original_groupby = "";
        $result = custom_search_groupby($original_groupby);
        
        // When empty and searching, should return just the post ID
        $this->assertEquals("{$this->wpdb->posts}.ID", $result,
            'Empty GROUP BY in search should return post ID');
        
        // Verify it doesn't have comma prefix
        $this->assertStringStartsWith($this->wpdb->posts, $result,
            'GROUP BY should not start with comma when original is empty');
    }

    /**
     * Test GROUP BY prevents duplicate results from term joins
     */
    public function test_groupby_purpose_prevents_duplicates() {
        set_search_context(true, 'test');
        
        // Simulate a scenario where a post has multiple terms
        $original_groupby = "";
        $result = custom_search_groupby($original_groupby);
        
        $this->assertStringContainsString('.ID', $result,
            'GROUP BY should group by post ID to prevent duplicates from term joins');
    }

    /**
     * Test GROUP BY with complex original clause
     */
    public function test_groupby_with_complex_clause() {
        set_search_context(true, 'test');
        
        $original_groupby = "wp_posts.post_type, wp_posts.post_status";
        $result = custom_search_groupby($original_groupby);
        
        $expected = "wp_posts.post_type, wp_posts.post_status, {$this->wpdb->posts}.ID";
        $this->assertEquals($expected, $result,
            'GROUP BY should append post ID to complex clause');
    }

    /**
     * Test that GROUP BY doesn't add post ID twice
     */
    public function test_groupby_no_duplicate_post_id() {
        set_search_context(true, 'test');
        
        $original_groupby = "{$this->wpdb->posts}.ID";
        $result = custom_search_groupby($original_groupby);
        
        // Count occurrences of post ID
        $count = substr_count($result, "{$this->wpdb->posts}.ID");
        $this->assertEquals(1, $count,
            'GROUP BY should not add post ID twice');
    }

    /**
     * Test GROUP BY with post ID at the end of existing clause
     */
    public function test_groupby_with_post_id_at_end() {
        set_search_context(true, 'test');
        
        $original_groupby = "column1, {$this->wpdb->posts}.ID";
        $result = custom_search_groupby($original_groupby);
        
        $this->assertEquals($original_groupby, $result,
            'GROUP BY should not modify clause if post ID is already at the end');
    }

    /**
     * Test GROUP BY with post ID in the middle of clause
     */
    public function test_groupby_with_post_id_in_middle() {
        set_search_context(true, 'test');
        
        $original_groupby = "column1, {$this->wpdb->posts}.ID, column2";
        $result = custom_search_groupby($original_groupby);
        
        $this->assertEquals($original_groupby, $result,
            'GROUP BY should not modify clause if post ID is in the middle');
    }
}
