/**
 * Test fixtures and helpers for Sync E2E tests
 */

const { test: base, expect } = require('@playwright/test');

/**
 * Custom test fixture with authenticated user
 */
exports.test = base.extend({
  // Authenticated page fixture
  authenticatedPage: async ({ page }, use) => {
    // Login before each test
    await page.goto('/wp-login.php');
    await page.fill('#user_login', process.env.TEST_USERNAME || 'testuser');
    await page.fill('#user_pass', process.env.TEST_PASSWORD || 'testpass');
    await page.click('#wp-submit');
    
    // Wait for redirect after login
    await page.waitForURL(/\/(members|activity|groups|profile)/);
    
    await use(page);
  },
});

exports.expect = expect;

/**
 * Helper functions for common E2E operations
 */
exports.helpers = {
  /**
   * Wait for BuddyPress AJAX to complete
   */
  waitForBuddyPressAjax: async (page) => {
    await page.waitForFunction(() => {
      return typeof jQuery !== 'undefined' && jQuery.active === 0;
    });
  },

  /**
   * Perform a unified search
   */
  performSearch: async (page, searchTerm) => {
    await page.goto('/search/');
    await page.fill('input[name="search-terms"]', searchTerm);
    await page.click('input[type="submit"]');
    await page.waitForLoadState('networkidle');
  },

  /**
   * Navigate to a group page
   */
  navigateToGroup: async (page, groupSlug) => {
    await page.goto(`/groups/${groupSlug}/`);
    await page.waitForLoadState('networkidle');
  },

  /**
   * Navigate to a member profile
   */
  navigateToMember: async (page, memberSlug) => {
    await page.goto(`/members/${memberSlug}/`);
    await page.waitForLoadState('networkidle');
  },

  /**
   * Post an activity update
   */
  postActivity: async (page, content) => {
    await page.fill('#whats-new', content);
    await page.click('#aw-whats-new-submit');
    await page.waitForSelector('.activity-list .activity-item:first-child', {
      state: 'visible',
    });
  },

  /**
   * Check if user is logged in
   */
  isLoggedIn: async (page) => {
    const logoutLink = await page.locator('a[href*="wp-login.php?action=logout"]').count();
    return logoutLink > 0;
  },

  /**
   * Get search results count for a section
   */
  getSearchResultsCount: async (page, sectionClass) => {
    const section = page.locator(`.${sectionClass}`);
    if (await section.count() === 0) return 0;
    
    const items = section.locator('.item, .activity-item, article');
    return await items.count();
  },

  /**
   * Check if element has specific icon class
   */
  hasIconClass: async (element, iconClass) => {
    const icon = element.locator(`i.${iconClass}`);
    return await icon.count() > 0;
  },

  /**
   * Get group navigation tabs
   */
  getGroupTabs: async (page) => {
    const tabs = await page.locator('#object-nav li').all();
    const tabData = [];
    
    for (const tab of tabs) {
      const link = tab.locator('a');
      const text = await link.locator('span').textContent();
      const href = await link.getAttribute('href');
      const isActive = await tab.getAttribute('class');
      
      tabData.push({
        text: text?.trim(),
        href,
        isActive: isActive?.includes('current'),
      });
    }
    
    return tabData;
  },

  /**
   * Wait for avatar to load
   */
  waitForAvatar: async (page, selector) => {
    await page.waitForSelector(selector, { state: 'visible' });
    const avatar = page.locator(selector);
    await avatar.waitFor({ state: 'visible' });
    
    // Check if it's not a gravatar
    const src = await avatar.getAttribute('src');
    return src && !src.includes('gravatar.com');
  },

  /**
   * Get activity items
   */
  getActivityItems: async (page) => {
    const items = await page.locator('.activity-list .activity-item').all();
    const activityData = [];
    
    for (const item of items) {
      const content = await item.locator('.activity-content').textContent();
      const author = await item.locator('.activity-header a').first().textContent();
      const hasDeleteLink = await item.locator('a.delete-activity').count() > 0;
      
      activityData.push({
        content: content?.trim(),
        author: author?.trim(),
        hasDeleteLink,
      });
    }
    
    return activityData;
  },

  /**
   * Check if custom avatar is used (not Gravatar)
   */
  isCustomAvatar: async (page, avatarSelector) => {
    const avatar = page.locator(avatarSelector);
    const src = await avatar.getAttribute('src');
    
    if (!src) return false;
    
    // Should use custom default or uploaded avatar, not Gravatar
    return !src.includes('gravatar.com') && 
           (src.includes('bp_default_avatar.png') || src.includes('avatars/'));
  },
};

/**
 * Test data generators
 */
exports.testData = {
  /**
   * Generate random username
   */
  randomUsername: () => {
    return `testuser_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
  },

  /**
   * Generate random group name
   */
  randomGroupName: () => {
    return `Test Group ${Date.now()}`;
  },

  /**
   * Generate random activity content
   */
  randomActivity: () => {
    const activities = [
      'Just finished a great project!',
      'Looking forward to the team meeting.',
      'Check out this interesting article.',
      'Happy Friday everyone!',
      'Working on some exciting new features.',
    ];
    return activities[Math.floor(Math.random() * activities.length)];
  },

  /**
   * Generate search terms
   */
  searchTerms: {
    member: 'john',
    group: 'development',
    article: 'project',
    activity: 'meeting',
    tag: 'javascript',
    category: 'technology',
  },
};

/**
 * Custom assertions
 */
exports.customAssertions = {
  /**
   * Assert that search results are displayed
   */
  assertSearchResults: async (page, sectionClass, minResults = 1) => {
    const section = page.locator(`.${sectionClass}`);
    await expect(section).toBeVisible();
    
    const items = section.locator('.item, .activity-item, article');
    const count = await items.count();
    expect(count).toBeGreaterThanOrEqual(minResults);
  },

  /**
   * Assert that navigation has correct icons
   */
  assertNavigationIcons: async (page, expectedIcons) => {
    for (const [slug, iconClass] of Object.entries(expectedIcons)) {
      const navItem = page.locator(`#object-nav li a[href*="${slug}"]`);
      const icon = navItem.locator(`i.${iconClass}`);
      await expect(icon).toBeVisible();
    }
  },

  /**
   * Assert that user is redirected to login
   */
  assertRedirectToLogin: async (page) => {
    await expect(page).toHaveURL(/wp-login\.php/);
  },

  /**
   * Assert that activity was posted
   */
  assertActivityPosted: async (page, content) => {
    const firstActivity = page.locator('.activity-list .activity-item:first-child');
    await expect(firstActivity).toContainText(content);
  },
};
