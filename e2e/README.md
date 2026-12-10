# Sync E2E Test Suite

Comprehensive end-to-end tests for the Sync BuddyPress application using Playwright.

## Overview

This test suite validates the complete user experience of the Sync application, including:

- **Authentication & Force Login** - Login flow, session management, and access control
- **Unified Search** - Search across members, groups, articles, activity, forums, and bbPress topics
- **Group Pages** - Group navigation, activity streams, members, and custom UI elements
- **Member Profiles** - Profile navigation, details, activity, and custom avatars

## Test Coverage

### Authentication Tests (`auth.spec.js`)
- ✅ Unauthenticated access redirects to login
- ✅ Login form validation and error handling
- ✅ Successful login with valid credentials
- ✅ Custom login styles applied
- ✅ Authenticated access to protected pages
- ✅ Session persistence across navigation
- ✅ Logout functionality
- ✅ Remember me functionality

**Total: 18 tests**

### Unified Search Tests (`search.spec.js`)
- ✅ Search page access and form display
- ✅ Member search with avatars and results
- ✅ Group search with avatars and results
- ✅ Blog post/article search
- ✅ Tag and category search (tests `custom_search_where`, `custom_search_join`, `custom_search_groupby`)
- ✅ Duplicate prevention in search results
- ✅ Activity/discussion search
- ✅ Search results priority order
- ✅ Empty search results handling
- ✅ Special characters in search terms

**Total: 35 tests**

### Group Page Tests (`groups.spec.js`)
- ✅ Group directory display
- ✅ Custom group navigation with icons (Home, Members, Admin, Discussions, Invite)
- ✅ Default group tab (home/activity)
- ✅ Group activity stream with custom avatars
- ✅ Activity author names from xProfile
- ✅ Custom delete links with trash icons
- ✅ Group members list
- ✅ Group creation with custom tabs
- ✅ Group header display

**Total: 28 tests**

### Member Profile Tests (`members.spec.js`)
- ✅ Members directory display
- ✅ Custom profile navigation with icons (Profile, Activity, Groups, Settings)
- ✅ Friends/Invites tab visibility control
- ✅ Default profile component
- ✅ Profile header with custom avatars
- ✅ Avatar size validation (50x50 thumbnails, 282x282 full)
- ✅ Profile details and xProfile fields
- ✅ Member activity stream
- ✅ Member groups list
- ✅ Profile card widget

**Total: 32 tests**

## Prerequisites

- Node.js 16+ and npm
- Access to a running Sync instance
- Test user credentials

## Installation

```bash
cd e2e
npm install
npx playwright install
```

## Configuration

### Environment Variables

Create a `.env` file in the `e2e` directory:

```bash
# Base URL of your Sync instance
BASE_URL=http://localhost:8080

# Test user credentials
TEST_USERNAME=testuser
TEST_PASSWORD=testpass
```

### Playwright Configuration

The `playwright.config.js` file includes:

- **Multiple browsers**: Chromium, Firefox, WebKit
- **Mobile testing**: Mobile Chrome and Mobile Safari
- **Retry logic**: 2 retries on CI
- **Screenshots**: Captured on failure
- **Videos**: Retained on failure
- **Traces**: Captured on first retry

## Running Tests

### Run All Tests

```bash
npm test
```

### Run Tests in Headed Mode (see browser)

```bash
npm run test:headed
```

### Run Tests in Debug Mode

```bash
npm run test:debug
```

### Run Tests in UI Mode (interactive)

```bash
npm run test:ui
```

### Run Tests for Specific Browser

```bash
npm run test:chromium
npm run test:firefox
npm run test:webkit
```

### Run Mobile Tests Only

```bash
npm run test:mobile
```

### Run Specific Test File

```bash
npx playwright test tests/auth.spec.js
npx playwright test tests/search.spec.js
npx playwright test tests/groups.spec.js
npx playwright test tests/members.spec.js
```

### Run Tests Matching Pattern

```bash
npx playwright test --grep "should display"
npx playwright test --grep "avatar"
npx playwright test --grep "search"
```

## Test Reports

### View HTML Report

After running tests:

```bash
npm run report
```

This opens an interactive HTML report with:
- Test results and status
- Screenshots of failures
- Videos of failed tests
- Traces for debugging

### JSON Report

Test results are also saved to `test-results/results.json` for CI integration.

## Test Structure

### Fixtures (`tests/fixtures.js`)

Reusable test fixtures and helpers:

- **authenticatedPage** - Pre-authenticated page fixture
- **helpers** - Common operations (search, navigation, AJAX waiting)
- **testData** - Test data generators
- **customAssertions** - Custom assertion functions

### Test Organization

Each test file follows this structure:

```javascript
test.describe('Feature Name', () => {
  test.beforeEach(async ({ page }) => {
    // Setup (login, navigation, etc.)
  });

  test.describe('Sub-feature', () => {
    test('should do something', async ({ page }) => {
      // Test implementation
    });
  });
});
```

## Writing New Tests

### Basic Test Template

```javascript
const { test, expect } = require('@playwright/test');
const { helpers } = require('./fixtures');

test.describe('My Feature', () => {
  test.beforeEach(async ({ page }) => {
    // Login
    await page.goto('/wp-login.php');
    await page.fill('#user_login', process.env.TEST_USERNAME || 'testuser');
    await page.fill('#user_pass', process.env.TEST_PASSWORD || 'testpass');
    await page.click('#wp-submit');
    await page.waitForURL(/\/(members|activity|groups|profile)/);
  });

  test('should test something', async ({ page }) => {
    await page.goto('/some-page/');
    
    // Your test logic
    await expect(page.locator('.some-element')).toBeVisible();
  });
});
```

### Using Helpers

```javascript
// Perform search
await helpers.performSearch(page, 'search term');

// Navigate to group
await helpers.navigateToGroup(page, 'group-slug');

// Navigate to member
await helpers.navigateToMember(page, 'member-slug');

// Wait for BuddyPress AJAX
await helpers.waitForBuddyPressAjax(page);

// Check if logged in
const isLoggedIn = await helpers.isLoggedIn(page);

// Check for custom avatar
const isCustom = await helpers.isCustomAvatar(page, '.avatar');
```

### Using Custom Assertions

```javascript
// Assert search results
await customAssertions.assertSearchResults(page, 'members-search-result', 1);

// Assert navigation icons
await customAssertions.assertNavigationIcons(page, {
  'home': 'icon-bolt',
  'members': 'icon-group',
});

// Assert redirect to login
await customAssertions.assertRedirectToLogin(page);
```

## CI Integration

### GitHub Actions Example

```yaml
name: E2E Tests

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: 18
      
      - name: Install dependencies
        run: |
          cd e2e
          npm ci
          npx playwright install --with-deps
      
      - name: Run tests
        run: |
          cd e2e
          npm test
        env:
          BASE_URL: ${{ secrets.BASE_URL }}
          TEST_USERNAME: ${{ secrets.TEST_USERNAME }}
          TEST_PASSWORD: ${{ secrets.TEST_PASSWORD }}
      
      - name: Upload test results
        if: always()
        uses: actions/upload-artifact@v3
        with:
          name: playwright-report
          path: e2e/test-results/
```

## Debugging Tests

### Debug Mode

Run tests in debug mode to step through them:

```bash
npm run test:debug
```

This opens Playwright Inspector where you can:
- Step through tests
- Inspect page state
- View console logs
- Take screenshots

### Headed Mode

See the browser while tests run:

```bash
npm run test:headed
```

### Slow Motion

Run tests in slow motion:

```bash
npx playwright test --headed --slow-mo=1000
```

### Screenshots and Videos

Screenshots and videos are automatically captured on failure and saved to `test-results/`.

### Traces

Traces are captured on first retry and can be viewed with:

```bash
npx playwright show-trace test-results/trace.zip
```

## Best Practices

1. **Use data-testid attributes** for stable selectors
2. **Wait for network idle** after navigation
3. **Use custom fixtures** for common setup
4. **Group related tests** with `test.describe`
5. **Use meaningful test names** that describe behavior
6. **Clean up test data** in `afterEach` hooks
7. **Use environment variables** for configuration
8. **Check element visibility** before interaction
9. **Handle conditional elements** with count checks
10. **Use custom assertions** for complex validations

## Troubleshooting

### Tests Fail with "Element not found"

- Ensure the element exists on the page
- Check if the page has loaded completely
- Use `waitForSelector` or `waitForLoadState`
- Verify the selector is correct

### Tests Fail with Timeout

- Increase timeout in test or config
- Check if page is loading slowly
- Verify network requests complete
- Use `waitForLoadState('networkidle')`

### Authentication Issues

- Verify TEST_USERNAME and TEST_PASSWORD are correct
- Check if login page URL is correct
- Ensure cookies are being set
- Verify session persistence

### Flaky Tests

- Add explicit waits for dynamic content
- Wait for AJAX requests to complete
- Use `waitForSelector` with state: 'visible'
- Increase timeout for slow operations

## Test Data

### Required Test Data

For tests to run successfully, your Sync instance should have:

- At least one test user account
- At least one group with activity
- At least one blog post with tags/categories
- Some activity updates
- Some member profiles

### Creating Test Data

You can create test data manually or use WordPress/BuddyPress CLI:

```bash
# Create test user
wp user create testuser test@example.com --role=subscriber --user_pass=testpass

# Create test group
wp bp group create --name="Test Group" --slug=test-group

# Create test post
wp post create --post_title="Test Post" --post_content="Test content" --post_status=publish
```

## Contributing

When adding new tests:

1. Follow existing test structure
2. Use fixtures and helpers
3. Add meaningful descriptions
4. Test both success and error cases
5. Update this README with new test coverage

## License

Same as the Sync project.
