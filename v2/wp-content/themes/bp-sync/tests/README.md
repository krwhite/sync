# BP-Sync Theme Unit Tests

This directory contains PHPUnit tests for the bp-sync theme's search query customization functions.

## Overview

The tests cover three critical functions that customize WordPress search queries to include tag and category name matching:

- **`custom_search_where()`** - Modifies the WHERE clause to search tag/category names
- **`custom_search_join()`** - Adds JOINs for term relationships, taxonomy, and terms tables
- **`custom_search_groupby()`** - Groups results by post ID to prevent duplicates

## Test Files

- `CustomSearchWhereTest.php` - 11 tests for WHERE clause customization
- `CustomSearchJoinTest.php` - 13 tests for JOIN clause customization
- `CustomSearchGroupbyTest.php` - 18 tests for GROUP BY clause customization

**Total: 42 unit tests**

## Requirements

- PHP 7.2 or higher
- PHPUnit 8.x or 9.x
- Composer (recommended for installing PHPUnit)

## Installation

### Option 1: Install PHPUnit via Composer (Recommended)

```bash
# Navigate to the theme directory
cd v2/wp-content/themes/bp-sync

# Install PHPUnit
composer require --dev phpunit/phpunit ^9.0
```

### Option 2: Install PHPUnit Globally

```bash
# Download PHPUnit
wget -O phpunit.phar https://phar.phpunit.de/phpunit-9.phar
chmod +x phpunit.phar
sudo mv phpunit.phar /usr/local/bin/phpunit
```

## Running the Tests

### Run All Tests

```bash
# From the theme root directory
cd v2/wp-content/themes/bp-sync
phpunit --configuration tests/phpunit.xml
```

### Run Specific Test File

```bash
# Run only WHERE clause tests
phpunit tests/CustomSearchWhereTest.php

# Run only JOIN clause tests
phpunit tests/CustomSearchJoinTest.php

# Run only GROUP BY clause tests
phpunit tests/CustomSearchGroupbyTest.php
```

### Run with Verbose Output

```bash
phpunit --configuration tests/phpunit.xml --verbose
```

### Run with Code Coverage (requires Xdebug)

```bash
phpunit --configuration tests/phpunit.xml --coverage-html coverage/
```

## Test Structure

### Bootstrap (`bootstrap.php`)

The bootstrap file sets up the test environment by:
- Defining test constants
- Creating mock WordPress globals (`$wpdb`, `$table_prefix`)
- Mocking WordPress functions (`is_search()`, `get_search_query()`)
- Providing helper functions for test setup

### Helper Functions

- `set_search_context($is_search, $search_query)` - Set up search context for tests
- `reset_search_context()` - Clean up search context after tests

## Test Coverage

### CustomSearchWhereTest (11 tests)

✓ WHERE clause not modified when not searching  
✓ WHERE clause modified when searching  
✓ Search query included in WHERE clause  
✓ WHERE clause handles special characters  
✓ Original WHERE clause preserved  
✓ WHERE clause handles empty search query  
✓ Correct table alias used  
✓ wpdb posts table referenced correctly  
✓ Complex original WHERE clause preserved  
✓ Only published posts included in tag search  
✓ WHERE clause structure validated  

### CustomSearchJoinTest (13 tests)

✓ JOIN clause not modified when not searching  
✓ JOIN clause modified when searching  
✓ term_relationships table joined correctly  
✓ term_taxonomy table joined correctly  
✓ terms table joined correctly  
✓ JOIN order is correct  
✓ Original JOIN clause preserved  
✓ JOIN works with empty original clause  
✓ Correct table aliases used  
✓ Complex original JOIN clause preserved  
✓ wpdb table properties used correctly  
✓ Valid SQL structure  
✓ Correct JOIN types (LEFT/INNER)  

### CustomSearchGroupbyTest (18 tests)

✓ GROUP BY not modified when not searching  
✓ GROUP BY returns post ID when empty  
✓ GROUP BY returns post ID when whitespace only  
✓ GROUP BY not modified if contains post ID  
✓ GROUP BY not modified if post ID in clause  
✓ Post ID appended to existing GROUP BY  
✓ Correct comma separator used  
✓ Multiple columns handled correctly  
✓ wpdb posts table referenced correctly  
✓ GROUP BY empty when not searching  
✓ Original preserved when not searching  
✓ Post ID variations detected  
✓ Trailing whitespace handled  
✓ Empty string logic validated  
✓ Prevents duplicates from term joins  
✓ Complex clauses handled  
✓ No duplicate post ID added  
✓ Post ID at end/middle detected  

## What These Functions Do

### Search Flow

When a user searches on the Sync platform:

1. **`custom_search_join()`** adds JOINs to connect posts with their tags/categories:
   ```sql
   LEFT JOIN wp_term_relationships tr ON wp_posts.ID = tr.object_id
   INNER JOIN wp_term_taxonomy tt ON tt.term_taxonomy_id = tr.term_taxonomy_id
   INNER JOIN wp_terms t ON t.term_id = tt.term_id
   ```

2. **`custom_search_where()`** extends the search to include tag/category names:
   ```sql
   OR (t.name LIKE '%search_term%' AND wp_posts.post_status = 'publish')
   ```

3. **`custom_search_groupby()`** prevents duplicate results:
   ```sql
   GROUP BY wp_posts.ID
   ```

This allows users to find posts by searching for tag or category names, not just post content.

## Troubleshooting

### "Class 'PHPUnit\Framework\TestCase' not found"

Install PHPUnit via Composer or ensure it's in your PHP include path.

### "Cannot redeclare function"

The functions are already loaded by WordPress. The bootstrap file handles this by loading only what's needed.

### Tests fail with "Call to undefined function"

Ensure the bootstrap file is being loaded. Check that `phpunit.xml` points to the correct bootstrap path.

## Continuous Integration

To integrate these tests into a CI/CD pipeline:

```yaml
# Example GitHub Actions workflow
- name: Run PHPUnit Tests
  run: |
    cd v2/wp-content/themes/bp-sync
    composer install
    phpunit --configuration tests/phpunit.xml
```

## Contributing

When modifying the search functions:

1. Run the existing tests to ensure no regressions
2. Add new tests for any new functionality
3. Ensure all tests pass before committing
4. Aim for 100% code coverage of the search functions

## License

These tests are part of the BP-Sync theme and follow the same license.
