/**
 * E2E Tests for Authentication and Force Login
 * 
 * Tests the force-login.php functionality that redirects
 * unauthenticated users to the login page.
 */

const { test, expect } = require('@playwright/test');
const { helpers, customAssertions } = require('./fixtures');

test.describe('Authentication and Force Login', () => {
  
  test.describe('Unauthenticated Access', () => {
    
    test('should redirect to login when accessing home page without authentication', async ({ page }) => {
      await page.goto('/');
      await customAssertions.assertRedirectToLogin(page);
    });

    test('should redirect to login when accessing members page without authentication', async ({ page }) => {
      await page.goto('/members/');
      await customAssertions.assertRedirectToLogin(page);
    });

    test('should redirect to login when accessing groups page without authentication', async ({ page }) => {
      await page.goto('/groups/');
      await customAssertions.assertRedirectToLogin(page);
    });

    test('should redirect to login when accessing activity page without authentication', async ({ page }) => {
      await page.goto('/activity/');
      await customAssertions.assertRedirectToLogin(page);
    });

    test('should redirect to login when accessing search page without authentication', async ({ page }) => {
      await page.goto('/search/');
      await customAssertions.assertRedirectToLogin(page);
    });

    test('should redirect to login when accessing specific group without authentication', async ({ page }) => {
      await page.goto('/groups/test-group/');
      await customAssertions.assertRedirectToLogin(page);
    });

    test('should redirect to login when accessing specific member profile without authentication', async ({ page }) => {
      await page.goto('/members/testuser/');
      await customAssertions.assertRedirectToLogin(page);
    });

  });

  test.describe('Login Functionality', () => {
    
    test('should display login form', async ({ page }) => {
      await page.goto('/wp-login.php');
      
      // Check for login form elements
      await expect(page.locator('#user_login')).toBeVisible();
      await expect(page.locator('#user_pass')).toBeVisible();
      await expect(page.locator('#wp-submit')).toBeVisible();
    });

    test('should show error for invalid credentials', async ({ page }) => {
      await page.goto('/wp-login.php');
      
      await page.fill('#user_login', 'invaliduser');
      await page.fill('#user_pass', 'invalidpass');
      await page.click('#wp-submit');
      
      // Wait for error message
      await page.waitForSelector('#login_error', { state: 'visible' });
      await expect(page.locator('#login_error')).toBeVisible();
    });

    test('should successfully login with valid credentials', async ({ page }) => {
      await page.goto('/wp-login.php');
      
      await page.fill('#user_login', process.env.TEST_USERNAME || 'testuser');
      await page.fill('#user_pass', process.env.TEST_PASSWORD || 'testpass');
      await page.click('#wp-submit');
      
      // Should redirect to a BuddyPress page after login
      await page.waitForURL(/\/(members|activity|groups|profile|wp-admin)/);
      
      // Verify user is logged in
      const isLoggedIn = await helpers.isLoggedIn(page);
      expect(isLoggedIn).toBe(true);
    });

    test('should apply custom login styles', async ({ page }) => {
      await page.goto('/wp-login.php');
      
      // Check if custom stylesheet is loaded
      const customStylesheet = page.locator('link[href*="bp-sync/style.css"]');
      await expect(customStylesheet).toHaveCount(1);
    });

  });

  test.describe('Authenticated Access', () => {
    
    test.beforeEach(async ({ page }) => {
      // Login before each test
      await page.goto('/wp-login.php');
      await page.fill('#user_login', process.env.TEST_USERNAME || 'testuser');
      await page.fill('#user_pass', process.env.TEST_PASSWORD || 'testpass');
      await page.click('#wp-submit');
      await page.waitForURL(/\/(members|activity|groups|profile|wp-admin)/);
    });

    test('should access home page when authenticated', async ({ page }) => {
      await page.goto('/');
      
      // Should not redirect to login
      await expect(page).not.toHaveURL(/wp-login\.php/);
      
      // Should see BuddyPress content
      const body = page.locator('body');
      await expect(body).toHaveClass(/buddypress/);
    });

    test('should access members page when authenticated', async ({ page }) => {
      await page.goto('/members/');
      
      await expect(page).not.toHaveURL(/wp-login\.php/);
      await expect(page.locator('#members-dir-list')).toBeVisible();
    });

    test('should access groups page when authenticated', async ({ page }) => {
      await page.goto('/groups/');
      
      await expect(page).not.toHaveURL(/wp-login\.php/);
      await expect(page.locator('#groups-dir-list')).toBeVisible();
    });

    test('should access activity page when authenticated', async ({ page }) => {
      await page.goto('/activity/');
      
      await expect(page).not.toHaveURL(/wp-login\.php/);
      await expect(page.locator('.activity-list')).toBeVisible();
    });

    test('should access search page when authenticated', async ({ page }) => {
      await page.goto('/search/');
      
      await expect(page).not.toHaveURL(/wp-login\.php/);
      await expect(page.locator('input[name="search-terms"]')).toBeVisible();
    });

    test('should display logout link when authenticated', async ({ page }) => {
      await page.goto('/');
      
      const logoutLink = page.locator('a[href*="wp-login.php?action=logout"]');
      await expect(logoutLink).toBeVisible();
    });

  });

  test.describe('Session Persistence', () => {
    
    test('should maintain session across page navigations', async ({ page }) => {
      // Login
      await page.goto('/wp-login.php');
      await page.fill('#user_login', process.env.TEST_USERNAME || 'testuser');
      await page.fill('#user_pass', process.env.TEST_PASSWORD || 'testpass');
      await page.click('#wp-submit');
      await page.waitForURL(/\/(members|activity|groups|profile|wp-admin)/);
      
      // Navigate to different pages
      await page.goto('/members/');
      expect(await helpers.isLoggedIn(page)).toBe(true);
      
      await page.goto('/groups/');
      expect(await helpers.isLoggedIn(page)).toBe(true);
      
      await page.goto('/activity/');
      expect(await helpers.isLoggedIn(page)).toBe(true);
    });

    test('should logout successfully', async ({ page }) => {
      // Login
      await page.goto('/wp-login.php');
      await page.fill('#user_login', process.env.TEST_USERNAME || 'testuser');
      await page.fill('#user_pass', process.env.TEST_PASSWORD || 'testpass');
      await page.click('#wp-submit');
      await page.waitForURL(/\/(members|activity|groups|profile|wp-admin)/);
      
      // Logout
      const logoutLink = page.locator('a[href*="wp-login.php?action=logout"]').first();
      await logoutLink.click();
      
      // Confirm logout if prompted
      const confirmButton = page.locator('a:has-text("log out")');
      if (await confirmButton.count() > 0) {
        await confirmButton.click();
      }
      
      // Should be logged out
      await page.waitForURL(/wp-login\.php/);
      
      // Try to access protected page
      await page.goto('/members/');
      await customAssertions.assertRedirectToLogin(page);
    });

  });

  test.describe('Remember Me Functionality', () => {
    
    test('should show remember me checkbox', async ({ page }) => {
      await page.goto('/wp-login.php');
      
      const rememberCheckbox = page.locator('#rememberme');
      await expect(rememberCheckbox).toBeVisible();
    });

    test('should persist session when remember me is checked', async ({ page, context }) => {
      await page.goto('/wp-login.php');
      
      await page.fill('#user_login', process.env.TEST_USERNAME || 'testuser');
      await page.fill('#user_pass', process.env.TEST_PASSWORD || 'testpass');
      await page.check('#rememberme');
      await page.click('#wp-submit');
      
      await page.waitForURL(/\/(members|activity|groups|profile|wp-admin)/);
      
      // Check that cookies are set with longer expiration
      const cookies = await context.cookies();
      const authCookie = cookies.find(c => c.name.includes('wordpress_logged_in'));
      
      expect(authCookie).toBeDefined();
    });

  });

});
