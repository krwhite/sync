/**
 * E2E Tests for Unified Search
 * 
 * Tests the unified search functionality that searches across:
 * - Members
 * - Groups
 * - Blog Posts/Articles (including tags and categories)
 * - Activity/Discussions
 * - Forums
 * - bbPress Topics
 */

const { test, expect } = require('@playwright/test');
const { helpers, customAssertions, testData } = require('./fixtures');

test.describe('Unified Search', () => {
  
  test.beforeEach(async ({ page }) => {
    // Login before each test
    await page.goto('/wp-login.php');
    await page.fill('#user_login', process.env.TEST_USERNAME || 'testuser');
    await page.fill('#user_pass', process.env.TEST_PASSWORD || 'testpass');
    await page.click('#wp-submit');
    await page.waitForURL(/\/(members|activity|groups|profile|wp-admin)/);
  });

  test.describe('Search Page Access', () => {
    
    test('should display search page', async ({ page }) => {
      await page.goto('/search/');
      
      // Check for search form
      await expect(page.locator('input[name="search-terms"]')).toBeVisible();
      await expect(page.locator('input[type="submit"]')).toBeVisible();
    });

    test('should not show search type dropdown', async ({ page }) => {
      await page.goto('/search/');
      
      // The bpmag_remove_search_dropdown function should remove the dropdown
      const searchTypeSelect = page.locator('select[name="search-which"]');
      await expect(searchTypeSelect).not.toBeVisible();
    });

    test('should display search widget in header', async ({ page }) => {
      await page.goto('/');
      
      // Check for unified search widget
      const searchWidget = page.locator('.widget.sync-unified-search');
      if (await searchWidget.count() > 0) {
        await expect(searchWidget).toBeVisible();
      }
    });

  });

  test.describe('Member Search', () => {
    
    test('should search for members', async ({ page }) => {
      await helpers.performSearch(page, testData.searchTerms.member);
      
      // Check for members search results section
      const membersSection = page.locator('.members-search-result');
      await expect(membersSection).toBeVisible();
      
      // Check for section title
      await expect(membersSection.locator('h2')).toContainText('Members');
    });

    test('should display member avatars in search results', async ({ page }) => {
      await helpers.performSearch(page, testData.searchTerms.member);
      
      const membersSection = page.locator('.members-search-result');
      const avatars = membersSection.locator('.avatar');
      
      if (await avatars.count() > 0) {
        await expect(avatars.first()).toBeVisible();
        
        // Check that custom avatars are used (not Gravatar)
        const isCustom = await helpers.isCustomAvatar(page, '.members-search-result .avatar');
        expect(isCustom).toBe(true);
      }
    });

    test('should display "View all" link for member results', async ({ page }) => {
      await helpers.performSearch(page, testData.searchTerms.member);
      
      const membersSection = page.locator('.members-search-result');
      const viewAllLink = membersSection.locator('a[href*="/members/?s="]');
      
      if (await membersSection.count() > 0) {
        await expect(viewAllLink).toBeVisible();
        await expect(viewAllLink).toContainText(/View all.*Members/i);
      }
    });

    test('should navigate to full member search results', async ({ page }) => {
      await helpers.performSearch(page, testData.searchTerms.member);
      
      const membersSection = page.locator('.members-search-result');
      const viewAllLink = membersSection.locator('a[href*="/members/?s="]');
      
      if (await viewAllLink.count() > 0) {
        await viewAllLink.click();
        await page.waitForLoadState('networkidle');
        
        // Should be on members directory with search results
        await expect(page).toHaveURL(/\/members\/\?s=/);
        await expect(page.locator('#members-dir-list')).toBeVisible();
      }
    });

  });

  test.describe('Group Search', () => {
    
    test('should search for groups', async ({ page }) => {
      await helpers.performSearch(page, testData.searchTerms.group);
      
      const groupsSection = page.locator('.groups-search-result');
      await expect(groupsSection).toBeVisible();
      await expect(groupsSection.locator('h2')).toContainText('Groups');
    });

    test('should display group avatars in search results', async ({ page }) => {
      await helpers.performSearch(page, testData.searchTerms.group);
      
      const groupsSection = page.locator('.groups-search-result');
      const avatars = groupsSection.locator('.avatar');
      
      if (await avatars.count() > 0) {
        await expect(avatars.first()).toBeVisible();
      }
    });

    test('should display "View all" link for group results', async ({ page }) => {
      await helpers.performSearch(page, testData.searchTerms.group);
      
      const groupsSection = page.locator('.groups-search-result');
      const viewAllLink = groupsSection.locator('a[href*="/groups/?s="]');
      
      if (await groupsSection.count() > 0) {
        await expect(viewAllLink).toBeVisible();
        await expect(viewAllLink).toContainText(/View all.*groups/i);
      }
    });

    test('should navigate to full group search results', async ({ page }) => {
      await helpers.performSearch(page, testData.searchTerms.group);
      
      const groupsSection = page.locator('.groups-search-result');
      const viewAllLink = groupsSection.locator('a[href*="/groups/?s="]');
      
      if (await viewAllLink.count() > 0) {
        await viewAllLink.click();
        await page.waitForLoadState('networkidle');
        
        await expect(page).toHaveURL(/\/groups\/\?s=/);
        await expect(page.locator('#groups-dir-list')).toBeVisible();
      }
    });

  });

  test.describe('Blog Post/Article Search', () => {
    
    test('should search for articles', async ({ page }) => {
      await helpers.performSearch(page, testData.searchTerms.article);
      
      const blogSection = page.locator('.blog-search-result');
      await expect(blogSection).toBeVisible();
      await expect(blogSection.locator('h2')).toContainText('Articles');
    });

    test('should display article titles and excerpts', async ({ page }) => {
      await helpers.performSearch(page, testData.searchTerms.article);
      
      const blogSection = page.locator('.blog-search-result');
      const articles = blogSection.locator('article');
      
      if (await articles.count() > 0) {
        const firstArticle = articles.first();
        await expect(firstArticle.locator('.entry-title')).toBeVisible();
      }
    });

    test('should search articles by tag name', async ({ page }) => {
      await helpers.performSearch(page, testData.searchTerms.tag);
      
      const blogSection = page.locator('.blog-search-result');
      
      // Should find articles with matching tags
      // This tests the custom_search_where, custom_search_join, custom_search_groupby functions
      if (await blogSection.count() > 0) {
        await expect(blogSection).toBeVisible();
      }
    });

    test('should search articles by category name', async ({ page }) => {
      await helpers.performSearch(page, testData.searchTerms.category);
      
      const blogSection = page.locator('.blog-search-result');
      
      // Should find articles with matching categories
      if (await blogSection.count() > 0) {
        await expect(blogSection).toBeVisible();
      }
    });

    test('should not show duplicate articles when post has multiple tags', async ({ page }) => {
      // This tests the custom_search_groupby function
      await helpers.performSearch(page, testData.searchTerms.article);
      
      const blogSection = page.locator('.blog-search-result');
      const articles = blogSection.locator('article');
      
      if (await articles.count() > 0) {
        const articleTitles = [];
        const count = await articles.count();
        
        for (let i = 0; i < count; i++) {
          const title = await articles.nth(i).locator('.entry-title').textContent();
          articleTitles.push(title);
        }
        
        // Check for duplicates
        const uniqueTitles = new Set(articleTitles);
        expect(articleTitles.length).toBe(uniqueTitles.size);
      }
    });

    test('should display "View all" link for article results', async ({ page }) => {
      await helpers.performSearch(page, testData.searchTerms.article);
      
      const blogSection = page.locator('.blog-search-result');
      const viewAllLink = blogSection.locator('a[href*="/?s="]');
      
      if (await blogSection.count() > 0) {
        await expect(viewAllLink).toBeVisible();
        await expect(viewAllLink).toContainText(/View all.*articles/i);
      }
    });

  });

  test.describe('Activity/Discussion Search', () => {
    
    test('should search for activity updates', async ({ page }) => {
      await helpers.performSearch(page, testData.searchTerms.activity);
      
      const activitySection = page.locator('.activity-search-result');
      await expect(activitySection).toBeVisible();
      await expect(activitySection.locator('h2')).toContainText(/Discussions.*Activity/i);
    });

    test('should display activity items in search results', async ({ page }) => {
      await helpers.performSearch(page, testData.searchTerms.activity);
      
      const activitySection = page.locator('.activity-search-result');
      const activityItems = activitySection.locator('.activity-item');
      
      if (await activityItems.count() > 0) {
        await expect(activityItems.first()).toBeVisible();
      }
    });

    test('should display activity author avatars', async ({ page }) => {
      await helpers.performSearch(page, testData.searchTerms.activity);
      
      const activitySection = page.locator('.activity-search-result');
      const avatars = activitySection.locator('.avatar');
      
      if (await avatars.count() > 0) {
        await expect(avatars.first()).toBeVisible();
        
        // Check for custom avatars
        const isCustom = await helpers.isCustomAvatar(page, '.activity-search-result .avatar');
        expect(isCustom).toBe(true);
      }
    });

    test('should display "View all" link for activity results', async ({ page }) => {
      await helpers.performSearch(page, testData.searchTerms.activity);
      
      const activitySection = page.locator('.activity-search-result');
      const viewAllLink = activitySection.locator('a[href*="/activity/?s="]');
      
      if (await activitySection.count() > 0) {
        await expect(viewAllLink).toBeVisible();
        await expect(viewAllLink).toContainText(/View all.*updates/i);
      }
    });

  });

  test.describe('Search Results Order', () => {
    
    test('should display search results in correct priority order', async ({ page }) => {
      await helpers.performSearch(page, 'test');
      
      // Get all search result sections
      const sections = await page.locator('.search-result').all();
      
      if (sections.length > 1) {
        const sectionClasses = [];
        
        for (const section of sections) {
          const className = await section.getAttribute('class');
          sectionClasses.push(className);
        }
        
        // Expected order based on action priorities:
        // 1. Members (priority 10)
        // 2. Groups (priority 15)
        // 3. Articles (priority 20)
        // 4. Activity (priority 25)
        
        // Verify sections appear in expected order
        const membersIndex = sectionClasses.findIndex(c => c?.includes('members-search-result'));
        const groupsIndex = sectionClasses.findIndex(c => c?.includes('groups-search-result'));
        const blogIndex = sectionClasses.findIndex(c => c?.includes('blog-search-result'));
        const activityIndex = sectionClasses.findIndex(c => c?.includes('activity-search-result'));
        
        if (membersIndex >= 0 && groupsIndex >= 0) {
          expect(membersIndex).toBeLessThan(groupsIndex);
        }
        if (groupsIndex >= 0 && blogIndex >= 0) {
          expect(groupsIndex).toBeLessThan(blogIndex);
        }
        if (blogIndex >= 0 && activityIndex >= 0) {
          expect(blogIndex).toBeLessThan(activityIndex);
        }
      }
    });

  });

  test.describe('Empty Search Results', () => {
    
    test('should handle search with no results', async ({ page }) => {
      await helpers.performSearch(page, 'xyznonexistentterm123');
      
      // Page should still load without errors
      await expect(page.locator('input[name="search-terms"]')).toBeVisible();
      
      // Sections may be empty or not displayed
      const searchResults = page.locator('.search-result');
      const count = await searchResults.count();
      
      // Either no sections or sections with no items
      if (count > 0) {
        for (let i = 0; i < count; i++) {
          const section = searchResults.nth(i);
          const items = section.locator('.item, .activity-item, article');
          const itemCount = await items.count();
          expect(itemCount).toBe(0);
        }
      }
    });

    test('should handle empty search term', async ({ page }) => {
      await page.goto('/search/');
      await page.fill('input[name="search-terms"]', '');
      await page.click('input[type="submit"]');
      
      // Should still load without errors
      await page.waitForLoadState('networkidle');
      await expect(page.locator('input[name="search-terms"]')).toBeVisible();
    });

  });

  test.describe('Search Query String', () => {
    
    test('should convert search-terms to query string parameter', async ({ page }) => {
      // This tests the bpmag_global_search_qs function
      await helpers.performSearch(page, 'testquery');
      
      // Wait for AJAX to complete
      await helpers.waitForBuddyPressAjax(page);
      
      // Check that search term is preserved in form
      const searchInput = page.locator('input[name="search-terms"]');
      await expect(searchInput).toHaveValue('testquery');
    });

  });

  test.describe('Special Characters in Search', () => {
    
    test('should handle special characters in search term', async ({ page }) => {
      await helpers.performSearch(page, 'test & search');
      
      // Should not cause errors
      await expect(page.locator('input[name="search-terms"]')).toBeVisible();
    });

    test('should handle quotes in search term', async ({ page }) => {
      await helpers.performSearch(page, '"exact phrase"');
      
      await expect(page.locator('input[name="search-terms"]')).toBeVisible();
    });

    test('should handle apostrophes in search term', async ({ page }) => {
      await helpers.performSearch(page, "user's post");
      
      await expect(page.locator('input[name="search-terms"]')).toBeVisible();
    });

  });

});
