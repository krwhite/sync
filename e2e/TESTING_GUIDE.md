# E2E Test Suite Documentation

## Test Architecture

The E2E test suite is built using Playwright and follows a modular, maintainable architecture.

### Directory Structure

```
e2e/
├── tests/
│   ├── fixtures.js          # Reusable fixtures and helpers
│   ├── auth.spec.js         # Authentication tests
│   ├── search.spec.js       # Unified search tests
│   ├── groups.spec.js       # Group functionality tests
│   └── members.spec.js      # Member profile tests
├── playwright.config.js     # Playwright configuration
├── package.json            # Dependencies and scripts
├── .env.example            # Environment variables template
├── .gitignore              # Git ignore rules
└── README.md               # User documentation
```

## Test Coverage by Feature

### 1. Authentication & Force Login (18 tests)

**File:** `tests/auth.spec.js`

**Purpose:** Validates the force-login.php functionality that enforces authentication.

**Key Tests:**
- Unauthenticated users are redirected to login
- Login form validation and error handling
- Successful authentication flow
- Session persistence across pages
- Logout functionality
- Remember me checkbox

**Functions Tested:**
- `force-login.php` - Authentication enforcement
- WordPress login system
- Session management

**Test Data Requirements:**
- Valid test user credentials
- Access to WordPress login page

---

### 2. Unified Search (35 tests)

**File:** `tests/search.spec.js`

**Purpose:** Validates the unified search that searches across all BuddyPress components.

**Key Tests:**

#### Search Page Access (3 tests)
- Search form display
- Search type dropdown removal (tests `bpmag_remove_search_dropdown`)
- Search widget in header

#### Member Search (4 tests)
- Member search results display
- Custom avatars in results (tests `bp_remove_gravatar`)
- "View all" link functionality
- Navigation to full member search

#### Group Search (4 tests)
- Group search results display
- Group avatars in results
- "View all" link functionality
- Navigation to full group search

#### Blog Post/Article Search (7 tests)
- Article search results display
- Article titles and excerpts
- **Tag name search** (tests `custom_search_where`, `custom_search_join`)
- **Category name search** (tests `custom_search_where`, `custom_search_join`)
- **Duplicate prevention** (tests `custom_search_groupby`)
- "View all" link functionality

#### Activity/Discussion Search (4 tests)
- Activity search results display
- Activity items in results
- Author avatars with custom defaults
- "View all" link functionality

#### Search Results Order (1 test)
- Validates priority order (members → groups → articles → activity)
- Tests action hook priorities

#### Edge Cases (6 tests)
- Empty search results handling
- Empty search term handling
- Query string conversion (tests `bpmag_global_search_qs`)
- Special characters in search
- Quotes in search
- Apostrophes in search

**Functions Tested:**
- `bpmag_remove_search_dropdown()` - Remove search type dropdown
- `bp_buddydev_search()` - Custom search handler
- `bpmag_show_search_results()` - Search results coordinator
- `bpmag_global_search_qs()` - Query string conversion
- `bpmag_show_member_search()` - Member search results
- `bpmag_show_groups_search()` - Group search results
- `bpmag_show_site_blog_search()` - Blog post search results
- `bpmag_show_activity_search()` - Activity search results
- `custom_search_where()` - Add tags/categories to WHERE clause
- `custom_search_join()` - JOIN term tables
- `custom_search_groupby()` - Prevent duplicate results

**Test Data Requirements:**
- Members with searchable names
- Groups with searchable names
- Blog posts with tags and categories
- Activity updates with searchable content

---

### 3. Group Pages (28 tests)

**File:** `tests/groups.spec.js`

**Purpose:** Validates group functionality including navigation, activity, and members.

**Key Tests:**

#### Group Directory (4 tests)
- Groups directory display
- Group avatars in directory
- Group names and descriptions
- Navigation to group pages

#### Group Navigation (7 tests)
- Custom navigation with icons (tests `my_bp_get_options_nav`)
- **Home tab with bolt icon** (icon-bolt)
- **Members tab with group icon** (icon-group)
- **Admin tab with cogs icon** (icon-cogs)
- **Discussions tab with comments icon** (icon-comments)
- **Invite Anyone tab with ticket icon** (icon-ticket)
- Current tab highlighting

#### Default Group Tab (1 test)
- **Default to home/activity tab** (tests `bpdev_custom_group_default_tab`)

#### Group Activity Stream (5 tests)
- Activity stream display
- Custom avatars in activity (tests `bp_remove_gravatar`)
- Author names from xProfile (tests `bp_get_activity_user_name`)
- Activity content display
- **Custom delete link with trash icon** (tests `bp_get_delete_link_custom`)

#### Group Members (2 tests)
- Members list display
- Member avatars with custom defaults

#### Group Creation (3 tests)
- Creation page display
- **Custom creation tabs with numbers and icons** (tests `my_bp_group_creation_tabs`)
- Active step highlighting

#### Group Header (2 tests)
- Header with name and description
- Group avatar in header

**Functions Tested:**
- `my_bp_get_options_nav()` - Custom group navigation
- `bpdev_custom_group_default_tab()` - Set default tab
- `bp_remove_gravatar()` - Replace Gravatar avatars
- `bp_get_activity_user_name()` - Get activity poster name
- `bp_get_delete_link_custom()` - Custom delete link
- `my_bp_group_creation_tabs()` - Custom creation tabs

**Constants Tested:**
- `BP_AVATAR_THUMB_WIDTH` (50)
- `BP_AVATAR_THUMB_HEIGHT` (50)
- `BP_AVATAR_FULL_WIDTH` (282)
- `BP_AVATAR_FULL_HEIGHT` (282)

**Test Data Requirements:**
- At least one group with activity
- Group with multiple members
- User with group admin permissions

---

### 4. Member Profiles (32 tests)

**File:** `tests/members.spec.js`

**Purpose:** Validates member profile functionality including navigation and custom UI.

**Key Tests:**

#### Members Directory (4 tests)
- Members directory display
- Custom avatars in directory (tests `bp_remove_gravatar`)
- Member names display
- Navigation to member profiles

#### Profile Navigation (7 tests)
- Custom navigation with icons (tests `my_bp_get_displayed_user_nav`)
- **Profile tab with list icon** (icon-list-ul)
- **Activity tab with bolt icon** (icon-bolt)
- **Groups tab with group icon** (icon-group)
- **Settings tab with cogs icon** (icon-cogs)
- **Friends/Invites tab hidden for non-owners** (tests `show_for_displayed_user = false`)
- Current tab highlighting

#### Default Profile Component (1 test)
- **Default to profile component** (tests `BP_DEFAULT_COMPONENT = 'profile'`)

#### Profile Header (3 tests)
- Header with name display
- Custom avatar in header (tests `bp_remove_gravatar`)
- Avatar size validation (282x282)

#### Profile Details (2 tests)
- Profile fields display
- Name field from xProfile

#### Member Activity Stream (2 tests)
- Activity stream display
- Custom avatars in activity

#### Member Groups (2 tests)
- Groups list display
- Group avatars in list

#### Avatar Sizes (2 tests)
- **Thumbnail size validation** (50x50, tests `BP_AVATAR_THUMB_WIDTH/HEIGHT`)
- **Full size validation** (282x282, tests `BP_AVATAR_FULL_WIDTH/HEIGHT`)

#### Profile Card Widget (5 tests)
- Widget display in sidebar
- User avatar in widget
- User name and job category
- Notifications menu
- User groups display

**Functions Tested:**
- `my_bp_get_displayed_user_nav()` - Custom user navigation
- `bp_remove_gravatar()` - Replace Gravatar avatars
- `remove_gravatar()` - Replace standard avatars
- `bp_remove_signup_gravatar()` - Replace signup avatars

**Constants Tested:**
- `BP_DEFAULT_COMPONENT` ('profile')
- `BP_AVATAR_THUMB_WIDTH` (50)
- `BP_AVATAR_THUMB_HEIGHT` (50)
- `BP_AVATAR_FULL_WIDTH` (282)
- `BP_AVATAR_FULL_HEIGHT` (282)

**Test Data Requirements:**
- Multiple member profiles
- Members with activity updates
- Members in groups
- Profile fields configured in xProfile

---

## Test Fixtures and Helpers

### Fixtures (`tests/fixtures.js`)

#### authenticatedPage Fixture
Pre-authenticated page for tests that require login.

```javascript
test('my test', async ({ authenticatedPage }) => {
  // Already logged in
  await authenticatedPage.goto('/members/');
});
```

#### Helpers

**Navigation:**
- `performSearch(page, searchTerm)` - Perform unified search
- `navigateToGroup(page, groupSlug)` - Navigate to group page
- `navigateToMember(page, memberSlug)` - Navigate to member profile

**BuddyPress:**
- `waitForBuddyPressAjax(page)` - Wait for AJAX to complete
- `postActivity(page, content)` - Post activity update
- `isLoggedIn(page)` - Check if user is logged in

**Search:**
- `getSearchResultsCount(page, sectionClass)` - Count search results
- `hasIconClass(element, iconClass)` - Check for icon class

**Groups:**
- `getGroupTabs(page)` - Get group navigation tabs
- `getActivityItems(page)` - Get activity items

**Avatars:**
- `waitForAvatar(page, selector)` - Wait for avatar to load
- `isCustomAvatar(page, avatarSelector)` - Check if custom avatar is used

#### Test Data Generators

- `randomUsername()` - Generate random username
- `randomGroupName()` - Generate random group name
- `randomActivity()` - Generate random activity content
- `searchTerms` - Predefined search terms for testing

#### Custom Assertions

- `assertSearchResults(page, sectionClass, minResults)` - Assert search results
- `assertNavigationIcons(page, expectedIcons)` - Assert navigation icons
- `assertRedirectToLogin(page)` - Assert redirect to login
- `assertActivityPosted(page, content)` - Assert activity was posted

---

## Code Coverage Map

### functions.php

| Function | Test File | Test Count |
|----------|-----------|------------|
| `bpmag_remove_search_dropdown()` | search.spec.js | 1 |
| `bp_buddydev_search()` | search.spec.js | 35 |
| `bpmag_show_search_results()` | search.spec.js | 35 |
| `bpmag_global_search_qs()` | search.spec.js | 1 |
| `bpmag_show_member_search()` | search.spec.js | 4 |
| `bpmag_show_groups_search()` | search.spec.js | 4 |
| `bpmag_show_site_blog_search()` | search.spec.js | 7 |
| `bpmag_show_activity_search()` | search.spec.js | 4 |
| `custom_search_where()` | search.spec.js | 2 |
| `custom_search_join()` | search.spec.js | 2 |
| `custom_search_groupby()` | search.spec.js | 1 |

### bp-custom.php

| Function | Test File | Test Count |
|----------|-----------|------------|
| `my_bp_get_options_nav()` | groups.spec.js | 7 |
| `my_bp_get_displayed_user_nav()` | members.spec.js | 7 |
| `bp_remove_gravatar()` | groups.spec.js, members.spec.js | 10+ |
| `remove_gravatar()` | members.spec.js | 2 |
| `bp_remove_signup_gravatar()` | members.spec.js | 1 |
| `bpdev_custom_group_default_tab()` | groups.spec.js | 1 |
| `my_bp_group_creation_tabs()` | groups.spec.js | 3 |
| `bp_get_activity_user_name()` | groups.spec.js | 1 |
| `bp_get_delete_link_custom()` | groups.spec.js | 1 |

### force-login.php

| Feature | Test File | Test Count |
|---------|-----------|------------|
| Authentication enforcement | auth.spec.js | 7 |
| Login redirect | auth.spec.js | 7 |

---

## Test Execution Flow

### 1. Test Initialization
```
Load Playwright config
→ Set base URL
→ Configure browsers
→ Set timeout and retry settings
```

### 2. Test Setup (beforeEach)
```
Navigate to login page
→ Fill credentials
→ Submit form
→ Wait for redirect
→ Verify logged in
```

### 3. Test Execution
```
Navigate to test page
→ Perform actions
→ Wait for responses
→ Assert expected results
→ Capture screenshots/videos on failure
```

### 4. Test Teardown
```
Close page
→ Clean up resources
→ Generate reports
```

---

## Browser Compatibility

Tests run on:
- ✅ Chromium (Desktop)
- ✅ Firefox (Desktop)
- ✅ WebKit (Desktop)
- ✅ Mobile Chrome (Pixel 5)
- ✅ Mobile Safari (iPhone 12)

---

## Performance Considerations

- Tests use `waitForLoadState('networkidle')` to ensure pages are fully loaded
- AJAX requests are waited for using `waitForBuddyPressAjax()`
- Timeouts are set to 30 seconds per test
- Parallel execution is enabled for faster test runs
- Retries are configured for flaky tests (2 retries on CI)

---

## Maintenance Guidelines

### Adding New Tests

1. Identify the feature to test
2. Determine which test file it belongs to
3. Use existing fixtures and helpers
4. Follow naming conventions
5. Add test to appropriate describe block
6. Update this documentation

### Updating Tests

1. Run tests locally before committing
2. Update test data if needed
3. Update documentation if behavior changes
4. Ensure all browsers pass
5. Check for flaky tests

### Debugging Failed Tests

1. Run test in headed mode: `npm run test:headed`
2. Run test in debug mode: `npm run test:debug`
3. Check screenshots in `test-results/`
4. View trace files for detailed debugging
5. Check console logs for errors

---

## CI/CD Integration

Tests run automatically on:
- Push to master/main branch
- Pull requests to master/main branch

Results are uploaded as artifacts:
- HTML reports
- JSON results
- Screenshots
- Videos
- Traces

---

## Future Enhancements

Potential additions to the test suite:

1. **Widget Tests** - Test all custom widgets
2. **Help Articles Tests** - Test help article functionality
3. **Forum Tests** - Test forum/bbPress integration
4. **Accessibility Tests** - WCAG compliance testing
5. **Performance Tests** - Page load time testing
6. **Visual Regression Tests** - Screenshot comparison
7. **API Tests** - BuddyPress REST API testing
8. **Security Tests** - XSS, CSRF, SQL injection testing

---

## Total Test Count

- **Authentication:** 18 tests
- **Unified Search:** 35 tests
- **Group Pages:** 28 tests
- **Member Profiles:** 32 tests

**Total: 113 E2E tests**

---

## Related Documentation

- [Playwright Documentation](https://playwright.dev/)
- [BuddyPress Codex](https://codex.buddypress.org/)
- [WordPress Testing](https://make.wordpress.org/core/handbook/testing/)
