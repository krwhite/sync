<?php
/**
 * Unit Tests for custom_search_join() function
 *
 * Tests the JOIN clause customization for WordPress search queries
 * to include term relationships, term taxonomy, and terms tables.
 *
 * @package BP_Sync_Theme
 * @subpackage Tests
 */

use PHPUnit\Framework\TestCase;

class CustomSearchJoinTest extends TestCase {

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
     * Test that JOIN clause is not modified when not in search context
     */
    public function test_join_not_modified_when_not_searching() {
        set_search_context(false);
        
        $original_join = "LEFT JOIN wp_postmeta ON wp_posts.ID = wp_postmeta.post_id";
        $result = custom_search_join($original_join);
        
        $this->assertEquals($original_join, $result,
            'JOIN clause should not be modified when not in search context');
    }

    /**
     * Test that JOIN clause is modified when in search context
     */
    public function test_join_modified_when_searching() {
        set_search_context(true, 'test query');
        
        $original_join = "";
        $result = custom_search_join($original_join);
        
        $this->assertStringContainsString('LEFT JOIN', $result,
            'JOIN clause should contain LEFT JOIN for term_relationships');
        $this->assertStringContainsString('INNER JOIN', $result,
            'JOIN clause should contain INNER JOINs for term_taxonomy and terms');
    }

    /**
     * Test that term_relationships table is joined correctly
     */
    public function test_joins_term_relationships_table() {
        set_search_context(true, 'test');
        
        $original_join = "";
        $result = custom_search_join($original_join);
        
        $this->assertStringContainsString(
            "LEFT JOIN {$this->wpdb->term_relationships} tr",
            $result,
            'Should LEFT JOIN term_relationships table with alias "tr"'
        );
        $this->assertStringContainsString(
            "ON {$this->wpdb->posts}.ID = tr.object_id",
            $result,
            'Should join term_relationships on post ID to object_id'
        );
    }

    /**
     * Test that term_taxonomy table is joined correctly
     */
    public function test_joins_term_taxonomy_table() {
        set_search_context(true, 'test');
        
        $original_join = "";
        $result = custom_search_join($original_join);
        
        $this->assertStringContainsString(
            "INNER JOIN {$this->wpdb->term_taxonomy} tt",
            $result,
            'Should INNER JOIN term_taxonomy table with alias "tt"'
        );
        $this->assertStringContainsString(
            "ON tt.term_taxonomy_id=tr.term_taxonomy_id",
            $result,
            'Should join term_taxonomy on term_taxonomy_id'
        );
    }

    /**
     * Test that terms table is joined correctly
     */
    public function test_joins_terms_table() {
        set_search_context(true, 'test');
        
        $original_join = "";
        $result = custom_search_join($original_join);
        
        $this->assertStringContainsString(
            "INNER JOIN {$this->wpdb->terms} t",
            $result,
            'Should INNER JOIN terms table with alias "t"'
        );
        $this->assertStringContainsString(
            "ON t.term_id = tt.term_id",
            $result,
            'Should join terms on term_id'
        );
    }

    /**
     * Test that all three tables are joined in correct order
     */
    public function test_join_order_is_correct() {
        set_search_context(true, 'test');
        
        $original_join = "";
        $result = custom_search_join($original_join);
        
        // Check that term_relationships comes before term_taxonomy
        $tr_pos = strpos($result, $this->wpdb->term_relationships);
        $tt_pos = strpos($result, $this->wpdb->term_taxonomy);
        $t_pos = strpos($result, $this->wpdb->terms);
        
        $this->assertLessThan($tt_pos, $tr_pos,
            'term_relationships should be joined before term_taxonomy');
        $this->assertLessThan($t_pos, $tt_pos,
            'term_taxonomy should be joined before terms');
    }

    /**
     * Test that original JOIN clause is preserved
     */
    public function test_original_join_preserved() {
        set_search_context(true, 'test');
        
        $original_join = "LEFT JOIN wp_postmeta ON wp_posts.ID = wp_postmeta.post_id";
        $result = custom_search_join($original_join);
        
        $this->assertStringStartsWith($original_join, $result,
            'Original JOIN clause should be preserved at the start');
        $this->assertStringContainsString($this->wpdb->term_relationships, $result,
            'New JOINs should be appended after original JOIN');
    }

    /**
     * Test JOIN with empty original clause
     */
    public function test_join_with_empty_original() {
        set_search_context(true, 'test');
        
        $original_join = "";
        $result = custom_search_join($original_join);
        
        $this->assertNotEmpty($result,
            'JOIN clause should not be empty when in search context');
        $this->assertStringStartsWith('LEFT JOIN', $result,
            'JOIN clause should start with LEFT JOIN when original is empty');
    }

    /**
     * Test that correct table aliases are used
     */
    public function test_uses_correct_table_aliases() {
        set_search_context(true, 'test');
        
        $original_join = "";
        $result = custom_search_join($original_join);
        
        $this->assertStringContainsString(' tr ', $result,
            'Should use "tr" alias for term_relationships');
        $this->assertStringContainsString(' tt ', $result,
            'Should use "tt" alias for term_taxonomy');
        $this->assertStringContainsString(' t ', $result,
            'Should use "t" alias for terms');
    }

    /**
     * Test JOIN with complex original clause
     */
    public function test_join_with_complex_original_clause() {
        set_search_context(true, 'test');
        
        $original_join = "LEFT JOIN wp_postmeta pm1 ON wp_posts.ID = pm1.post_id " .
                        "LEFT JOIN wp_postmeta pm2 ON wp_posts.ID = pm2.post_id";
        $result = custom_search_join($original_join);
        
        $this->assertStringStartsWith($original_join, $result,
            'Complex original JOIN clause should be fully preserved');
        $this->assertStringContainsString($this->wpdb->term_relationships, $result,
            'Term tables should be joined after complex original JOIN');
    }

    /**
     * Test that wpdb table properties are used correctly
     */
    public function test_uses_wpdb_table_properties() {
        set_search_context(true, 'test');
        
        $original_join = "";
        $result = custom_search_join($original_join);
        
        $this->assertStringContainsString($this->wpdb->posts, $result,
            'Should use wpdb->posts property');
        $this->assertStringContainsString($this->wpdb->term_relationships, $result,
            'Should use wpdb->term_relationships property');
        $this->assertStringContainsString($this->wpdb->term_taxonomy, $result,
            'Should use wpdb->term_taxonomy property');
        $this->assertStringContainsString($this->wpdb->terms, $result,
            'Should use wpdb->terms property');
    }

    /**
     * Test JOIN structure for proper SQL syntax
     */
    public function test_join_has_valid_sql_structure() {
        set_search_context(true, 'test');
        
        $original_join = "";
        $result = custom_search_join($original_join);
        
        // Check for proper JOIN...ON structure
        $this->assertMatchesRegularExpression(
            '/LEFT JOIN .+ ON .+ INNER JOIN .+ ON .+ INNER JOIN .+ ON .+/',
            $result,
            'JOIN clause should have valid SQL structure with JOIN...ON patterns'
        );
    }

    /**
     * Test that LEFT JOIN is used for term_relationships (optional relationship)
     */
    public function test_uses_left_join_for_term_relationships() {
        set_search_context(true, 'test');
        
        $original_join = "";
        $result = custom_search_join($original_join);
        
        $this->assertMatchesRegularExpression(
            '/LEFT JOIN .+term_relationships/',
            $result,
            'Should use LEFT JOIN for term_relationships to include posts without terms'
        );
    }

    /**
     * Test that INNER JOINs are used for term_taxonomy and terms
     */
    public function test_uses_inner_joins_for_taxonomy_and_terms() {
        set_search_context(true, 'test');
        
        $original_join = "";
        $result = custom_search_join($original_join);
        
        $this->assertMatchesRegularExpression(
            '/INNER JOIN .+term_taxonomy/',
            $result,
            'Should use INNER JOIN for term_taxonomy'
        );
        $this->assertMatchesRegularExpression(
            '/INNER JOIN .+terms/',
            $result,
            'Should use INNER JOIN for terms'
        );
    }
}
