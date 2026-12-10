/**
 * E2E Tests for Group Pages
 * 
 * Tests group functionality including:
 * - Group navigation with custom icons
 * - Default group tab (home/activity)
 * - Group activity stream
 * - Group members
 * - Custom avatars
 * - Activity deletion
 */

const { test, expect } = require('@playwright/test');
const { helpers, customAssertions, testData } = require('./fixtures');

test.describe('Group Pages', () => {
  
  test.beforeEach(async ({ page }) => {
    // Login before each test
    await page.goto('/wp-login.php');
    await page.fill('#user_login', process.env.TEST_USERNAME || 'testuser');
    await page.fill('#user_pass', process.env.TEST_PASSWORD || 'testpass');
    await page.click('#wp-submit');
    await page.waitForURL(/\/(members|activity|groups|profile|wp-admin)/);
  });

  test.describe('Group Directory', () => {
    
    test('should display groups directory', async ({ page }) => {
      await page.goto('/groups/');
      
      await expect(page.locator('#groups-dir-list')).toBeVisible();
    });

    test('should display group avatars in directory', async ({ page }) => {
      await page.goto('/groups/');
      
      const groups = page.locator('#groups-dir-list .item');
      
      if (await groups.count() > 0) {
        const firstGroup = groups.first();
        const avatar = firstGroup.locator('.avatar');
        await expect(avatar).toBeVisible();
      }
    });

    test('should display group names and descriptions', async ({ page }) => {
      await page.goto('/groups/');
      
      const groups = page.locator('#groups-dir-list .item');
      
      if (await groups.count() > 0) {
        const firstGroup = groups.first();
        await expect(firstGroup.locator('.item-title')).toBeVisible();
        await expect(firstGroup.locator('.item-desc')).toBeVisible();
      }
    });

    test('should navigate to group page from directory', async ({ page }) => {
      await page.goto('/groups/');
      
      const groups = page.locator('#groups-dir-list .item');
      
      if (await groups.count() > 0) {
        const firstGroupLink = groups.first().locator('.item-title a');
        const groupHref = await firstGroupLink.getAttribute('href');
        
        await firstGroupLink.click();
        await page.waitForLoadState('networkidle');
        
        // Should be on group page
        expect(page.url()).toContain('/groups/');
        await expect(page.locator('#item-header')).toBeVisible();
      }
    });

  });

  test.describe('Group Navigation', () => {
    
    test('should display custom group navigation with icons', async ({ page }) => {
      // Navigate to a test group (adjust slug as needed)
      await page.goto('/groups/');
      
      const groups = page.locator('#groups-dir-list .item');
      if (await groups.count() > 0) {
        await groups.first().locator('.item-title a').click();
        await page.waitForLoadState('networkidle');
        
        // Check for navigation
        const nav = page.locator('#object-nav');
        await expect(nav).toBeVisible();
      }
    });

    test('should display Home tab with bolt icon', async ({ page }) => {
      await page.goto('/groups/');
      
      const groups = page.locator('#groups-dir-list .item');
      if (await groups.count() > 0) {
        await groups.first().locator('.item-title a').click();
        await page.waitForLoadState('networkidle');
        
        const homeTab = page.locator('#object-nav a[href*="/home"]');
        if (await homeTab.count() > 0) {
          const icon = homeTab.locator('i.icon-bolt');
          await expect(icon).toBeVisible();
          
          // Check title attribute
          const title = await homeTab.getAttribute('title');
          expect(title).toBe('Activity');
        }
      }
    });

    test('should display Members tab with group icon', async ({ page }) => {
      await page.goto('/groups/');
      
      const groups = page.locator('#groups-dir-list .item');
      if (await groups.count() > 0) {
        await groups.first().locator('.item-title a').click();
        await page.waitForLoadState('networkidle');
        
        const membersTab = page.locator('#object-nav a[href*="/members"]');
        if (await membersTab.count() > 0) {
          const icon = membersTab.locator('i.icon-group');
          await expect(icon).toBeVisible();
          
          const title = await membersTab.getAttribute('title');
          expect(title).toBe('Members');
        }
      }
    });

    test('should display Admin tab with cogs icon for group admins', async ({ page }) => {
      await page.goto('/groups/');
      
      const groups = page.locator('#groups-dir-list .item');
      if (await groups.count() > 0) {
        await groups.first().locator('.item-title a').click();
        await page.waitForLoadState('networkidle');
        
        const adminTab = page.locator('#object-nav a[href*="/admin"]');
        if (await adminTab.count() > 0) {
          const icon = adminTab.locator('i.icon-cogs');
          await expect(icon).toBeVisible();
          
          const title = await adminTab.getAttribute('title');
          expect(title).toBe('Group Settings');
        }
      }
    });

    test('should display Discussions tab with comments icon', async ({ page }) => {
      await page.goto('/groups/');
      
      const groups = page.locator('#groups-dir-list .item');
      if (await groups.count() > 0) {
        await groups.first().locator('.item-title a').click();
        await page.waitForLoadState('networkidle');
        
        const discussionsTab = page.locator('#object-nav a[href*="/discussions"]');
        if (await discussionsTab.count() > 0) {
          const icon = discussionsTab.locator('i.icon-comments');
          await expect(icon).toBeVisible();
          
          const title = await discussionsTab.getAttribute('title');
          expect(title).toBe('Discussions');
        }
      }
    });

    test('should display Invite Anyone tab with ticket icon', async ({ page }) => {
      await page.goto('/groups/');
      
      const groups = page.locator('#groups-dir-list .item');
      if (await groups.count() > 0) {
        await groups.first().locator('.item-title a').click();
        await page.waitForLoadState('networkidle');
        
        const inviteTab = page.locator('#object-nav a[href*="/invite-anyone"]');
        if (await inviteTab.count() > 0) {
          const icon = inviteTab.locator('i.icon-ticket');
          await expect(icon).toBeVisible();
          
          const title = await inviteTab.getAttribute('title');
          expect(title).toBe('Invite People');
        }
      }
    });

    test('should highlight current tab', async ({ page }) => {
      await page.goto('/groups/');
      
      const groups = page.locator('#groups-dir-list .item');
      if (await groups.count() > 0) {
        await groups.first().locator('.item-title a').click();
        await page.waitForLoadState('networkidle');
        
        // Default tab should be highlighted
        const currentTab = page.locator('#object-nav li.current');
        await expect(currentTab).toBeVisible();
      }
    });

  });

  test.describe('Default Group Tab', () => {
    
    test('should default to home/activity tab when visiting group', async ({ page }) => {
      await page.goto('/groups/');
      
      const groups = page.locator('#groups-dir-list .item');
      if (await groups.count() > 0) {
        const firstGroupLink = groups.first().locator('.item-title a');
        await firstGroupLink.click();
        await page.waitForLoadState('networkidle');
        
        // Should be on home tab (tests bpdev_custom_group_default_tab function)
        expect(page.url()).toMatch(/\/groups\/[^\/]+\/(home)?$/);
        
        // Home tab should be active
        const homeTab = page.locator('#object-nav li a[href*="/home"]').locator('..');
        if (await homeTab.count() > 0) {
          const className = await homeTab.getAttribute('class');
          expect(className).toContain('current');
        }
      }
    });

  });

  test.describe('Group Activity Stream', () => {
    
    test('should display group activity stream', async ({ page }) => {
      await page.goto('/groups/');
      
      const groups = page.locator('#groups-dir-list .item');
      if (await groups.count() > 0) {
        await groups.first().locator('.item-title a').click();
        await page.waitForLoadState('networkidle');
        
        const activityList = page.locator('.activity-list');
        await expect(activityList).toBeVisible();
      }
    });

    test('should display activity items with custom avatars', async ({ page }) => {
      await page.goto('/groups/');
      
      const groups = page.locator('#groups-dir-list .item');
      if (await groups.count() > 0) {
        await groups.first().locator('.item-title a').click();
        await page.waitForLoadState('networkidle');
        
        const activityItems = page.locator('.activity-list .activity-item');
        
        if (await activityItems.count() > 0) {
          const firstItem = activityItems.first();
          const avatar = firstItem.locator('.avatar');
          await expect(avatar).toBeVisible();
          
          // Check for custom avatar (not Gravatar)
          const isCustom = await helpers.isCustomAvatar(page, '.activity-list .activity-item:first-child .avatar');
          expect(isCustom).toBe(true);
        }
      }
    });

    test('should display activity author names from xProfile', async ({ page }) => {
      await page.goto('/groups/');
      
      const groups = page.locator('#groups-dir-list .item');
      if (await groups.count() > 0) {
        await groups.first().locator('.item-title a').click();
        await page.waitForLoadState('networkidle');
        
        const activityItems = page.locator('.activity-list .activity-item');
        
        if (await activityItems.count() > 0) {
          const firstItem = activityItems.first();
          const authorLink = firstItem.locator('.activity-header a').first();
          await expect(authorLink).toBeVisible();
          
          const authorName = await authorLink.textContent();
          expect(authorName?.trim().length).toBeGreaterThan(0);
        }
      }
    });

    test('should display activity content', async ({ page }) => {
      await page.goto('/groups/');
      
      const groups = page.locator('#groups-dir-list .item');
      if (await groups.count() > 0) {
        await groups.first().locator('.item-title a').click();
        await page.waitForLoadState('networkidle');
        
        const activityItems = page.locator('.activity-list .activity-item');
        
        if (await activityItems.count() > 0) {
          const firstItem = activityItems.first();
          const content = firstItem.locator('.activity-content');
          await expect(content).toBeVisible();
        }
      }
    });

    test('should display custom delete link with trash icon', async ({ page }) => {
      await page.goto('/groups/');
      
      const groups = page.locator('#groups-dir-list .item');
      if (await groups.count() > 0) {
        await groups.first().locator('.item-title a').click();
        await page.waitForLoadState('networkidle');
        
        const activityItems = page.locator('.activity-list .activity-item');
        
        if (await activityItems.count() > 0) {
          // Look for delete link (only visible for own posts or admins)
          const deleteLink = page.locator('a.delete-activity').first();
          
          if (await deleteLink.count() > 0) {
            await expect(deleteLink).toBeVisible();
            
            // Check for trash icon
            const icon = deleteLink.locator('i.icon-trash');
            await expect(icon).toBeVisible();
            
            // Check for nonce in URL
            const href = await deleteLink.getAttribute('href');
            expect(href).toContain('_wpnonce');
          }
        }
      }
    });

  });

  test.describe('Group Members', () => {
    
    test('should display group members list', async ({ page }) => {
      await page.goto('/groups/');
      
      const groups = page.locator('#groups-dir-list .item');
      if (await groups.count() > 0) {
        await groups.first().locator('.item-title a').click();
        await page.waitForLoadState('networkidle');
        
        // Navigate to members tab
        const membersTab = page.locator('#object-nav a[href*="/members"]');
        if (await membersTab.count() > 0) {
          await membersTab.click();
          await page.waitForLoadState('networkidle');
          
          const membersList = page.locator('#member-list');
          await expect(membersList).toBeVisible();
        }
      }
    });

    test('should display member avatars in group members list', async ({ page }) => {
      await page.goto('/groups/');
      
      const groups = page.locator('#groups-dir-list .item');
      if (await groups.count() > 0) {
        await groups.first().locator('.item-title a').click();
        await page.waitForLoadState('networkidle');
        
        const membersTab = page.locator('#object-nav a[href*="/members"]');
        if (await membersTab.count() > 0) {
          await membersTab.click();
          await page.waitForLoadState('networkidle');
          
          const members = page.locator('#member-list .item');
          
          if (await members.count() > 0) {
            const firstMember = members.first();
            const avatar = firstMember.locator('.avatar');
            await expect(avatar).toBeVisible();
            
            // Check for custom avatar
            const isCustom = await helpers.isCustomAvatar(page, '#member-list .item:first-child .avatar');
            expect(isCustom).toBe(true);
          }
        }
      }
    });

  });

  test.describe('Group Creation', () => {
    
    test('should display group creation page', async ({ page }) => {
      await page.goto('/groups/create/');
      
      // Check for group creation form
      const createForm = page.locator('#create-group-form');
      await expect(createForm).toBeVisible();
    });

    test('should display custom group creation tabs with numbers and icons', async ({ page }) => {
      await page.goto('/groups/create/');
      
      // Check for custom tabs (tests my_bp_group_creation_tabs function)
      const tabs = page.locator('#group-create-tabs li');
      
      if (await tabs.count() > 0) {
        const firstTab = tabs.first();
        
        // Should contain step number
        const text = await firstTab.textContent();
        expect(text).toMatch(/^\d+\./);
        
        // Should have divider with angle-right icon
        const divider = firstTab.locator('.divider i.icon-angle-right');
        if (await divider.count() > 0) {
          await expect(divider).toBeVisible();
        }
      }
    });

    test('should highlight active creation step', async ({ page }) => {
      await page.goto('/groups/create/');
      
      const tabs = page.locator('#group-create-tabs li');
      
      if (await tabs.count() > 0) {
        const activeTab = page.locator('#group-create-tabs li.active');
        await expect(activeTab).toBeVisible();
      }
    });

  });

  test.describe('Group Header', () => {
    
    test('should display group header with name and description', async ({ page }) => {
      await page.goto('/groups/');
      
      const groups = page.locator('#groups-dir-list .item');
      if (await groups.count() > 0) {
        await groups.first().locator('.item-title a').click();
        await page.waitForLoadState('networkidle');
        
        const header = page.locator('#item-header');
        await expect(header).toBeVisible();
        
        const groupName = header.locator('#item-header-content h2');
        await expect(groupName).toBeVisible();
      }
    });

    test('should display group avatar in header', async ({ page }) => {
      await page.goto('/groups/');
      
      const groups = page.locator('#groups-dir-list .item');
      if (await groups.count() > 0) {
        await groups.first().locator('.item-title a').click();
        await page.waitForLoadState('networkidle');
        
        const headerAvatar = page.locator('#item-header-avatar .avatar');
        await expect(headerAvatar).toBeVisible();
      }
    });

  });

});
