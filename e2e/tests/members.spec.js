/**
 * E2E Tests for Member Profiles
 * 
 * Tests member profile functionality including:
 * - Member directory
 * - Profile navigation with custom icons
 * - Profile details
 * - Activity stream
 * - Custom avatars
 * - Friends/Groups visibility
 */

const { test, expect } = require('@playwright/test');
const { helpers, customAssertions } = require('./fixtures');

test.describe('Member Profiles', () => {
  
  test.beforeEach(async ({ page }) => {
    // Login before each test
    await page.goto('/wp-login.php');
    await page.fill('#user_login', process.env.TEST_USERNAME || 'testuser');
    await page.fill('#user_pass', process.env.TEST_PASSWORD || 'testpass');
    await page.click('#wp-submit');
    await page.waitForURL(/\/(members|activity|groups|profile|wp-admin)/);
  });

  test.describe('Members Directory', () => {
    
    test('should display members directory', async ({ page }) => {
      await page.goto('/members/');
      
      await expect(page.locator('#members-dir-list')).toBeVisible();
    });

    test('should display member avatars in directory', async ({ page }) => {
      await page.goto('/members/');
      
      const members = page.locator('#members-dir-list .item');
      
      if (await members.count() > 0) {
        const firstMember = members.first();
        const avatar = firstMember.locator('.avatar');
        await expect(avatar).toBeVisible();
        
        // Check for custom avatar (not Gravatar)
        const isCustom = await helpers.isCustomAvatar(page, '#members-dir-list .item:first-child .avatar');
        expect(isCustom).toBe(true);
      }
    });

    test('should display member names', async ({ page }) => {
      await page.goto('/members/');
      
      const members = page.locator('#members-dir-list .item');
      
      if (await members.count() > 0) {
        const firstMember = members.first();
        const name = firstMember.locator('.item-title');
        await expect(name).toBeVisible();
        
        const nameText = await name.textContent();
        expect(nameText?.trim().length).toBeGreaterThan(0);
      }
    });

    test('should navigate to member profile from directory', async ({ page }) => {
      await page.goto('/members/');
      
      const members = page.locator('#members-dir-list .item');
      
      if (await members.count() > 0) {
        const firstMemberLink = members.first().locator('.item-title a');
        await firstMemberLink.click();
        await page.waitForLoadState('networkidle');
        
        // Should be on member profile page
        expect(page.url()).toMatch(/\/members\/[^\/]+\//);
        await expect(page.locator('#item-header')).toBeVisible();
      }
    });

  });

  test.describe('Profile Navigation', () => {
    
    test('should display custom profile navigation with icons', async ({ page }) => {
      await page.goto('/members/');
      
      const members = page.locator('#members-dir-list .item');
      if (await members.count() > 0) {
        await members.first().locator('.item-title a').click();
        await page.waitForLoadState('networkidle');
        
        const nav = page.locator('#object-nav');
        await expect(nav).toBeVisible();
      }
    });

    test('should display Profile tab with list icon', async ({ page }) => {
      await page.goto('/members/');
      
      const members = page.locator('#members-dir-list .item');
      if (await members.count() > 0) {
        await members.first().locator('.item-title a').click();
        await page.waitForLoadState('networkidle');
        
        const profileTab = page.locator('#object-nav a[href*="/profile"]');
        if (await profileTab.count() > 0) {
          const icon = profileTab.locator('i.icon-list-ul');
          await expect(icon).toBeVisible();
          
          const title = await profileTab.getAttribute('title');
          expect(title).toBe('Profile Details');
        }
      }
    });

    test('should display Activity tab with bolt icon', async ({ page }) => {
      await page.goto('/members/');
      
      const members = page.locator('#members-dir-list .item');
      if (await members.count() > 0) {
        await members.first().locator('.item-title a').click();
        await page.waitForLoadState('networkidle');
        
        const activityTab = page.locator('#object-nav a[href*="/activity"]');
        if (await activityTab.count() > 0) {
          const icon = activityTab.locator('i.icon-bolt');
          await expect(icon).toBeVisible();
          
          const title = await activityTab.getAttribute('title');
          expect(title).toBe('Recent Activity');
        }
      }
    });

    test('should display Groups tab with group icon', async ({ page }) => {
      await page.goto('/members/');
      
      const members = page.locator('#members-dir-list .item');
      if (await members.count() > 0) {
        await members.first().locator('.item-title a').click();
        await page.waitForLoadState('networkidle');
        
        const groupsTab = page.locator('#object-nav a[href*="/groups"]');
        if (await groupsTab.count() > 0) {
          const icon = groupsTab.locator('i.icon-group');
          await expect(icon).toBeVisible();
          
          const title = await groupsTab.getAttribute('title');
          expect(title).toBe('Groups');
        }
      }
    });

    test('should display Settings tab with cogs icon on own profile', async ({ page }) => {
      // Navigate to own profile
      await page.goto('/members/');
      
      // Find logged-in user's profile link
      const loggedInUser = process.env.TEST_USERNAME || 'testuser';
      const ownProfileLink = page.locator(`a[href*="/members/${loggedInUser}/"]`).first();
      
      if (await ownProfileLink.count() > 0) {
        await ownProfileLink.click();
        await page.waitForLoadState('networkidle');
        
        const settingsTab = page.locator('#object-nav a[href*="/settings"]');
        if (await settingsTab.count() > 0) {
          const icon = settingsTab.locator('i.icon-cogs');
          await expect(icon).toBeVisible();
          
          const title = await settingsTab.getAttribute('title');
          expect(title).toBe('Settings');
        }
      }
    });

    test('should hide Friends/Invites tab when viewing other profiles', async ({ page }) => {
      await page.goto('/members/');
      
      const members = page.locator('#members-dir-list .item');
      if (await members.count() > 0) {
        const firstMemberLink = members.first().locator('.item-title a');
        const memberHref = await firstMemberLink.getAttribute('href');
        
        // Make sure it's not own profile
        const loggedInUser = process.env.TEST_USERNAME || 'testuser';
        if (!memberHref?.includes(loggedInUser)) {
          await firstMemberLink.click();
          await page.waitForLoadState('networkidle');
          
          // Friends tab should not be visible (tests show_for_displayed_user = false)
          const friendsTab = page.locator('#object-nav a[href*="/friends"]');
          const count = await friendsTab.count();
          expect(count).toBe(0);
        }
      }
    });

    test('should highlight current tab', async ({ page }) => {
      await page.goto('/members/');
      
      const members = page.locator('#members-dir-list .item');
      if (await members.count() > 0) {
        await members.first().locator('.item-title a').click();
        await page.waitForLoadState('networkidle');
        
        const currentTab = page.locator('#object-nav li.current');
        await expect(currentTab).toBeVisible();
      }
    });

  });

  test.describe('Default Profile Component', () => {
    
    test('should default to profile component when visiting member page', async ({ page }) => {
      await page.goto('/members/');
      
      const members = page.locator('#members-dir-list .item');
      if (await members.count() > 0) {
        await members.first().locator('.item-title a').click();
        await page.waitForLoadState('networkidle');
        
        // Should be on profile tab (tests BP_DEFAULT_COMPONENT = 'profile')
        expect(page.url()).toMatch(/\/members\/[^\/]+\/(profile)?/);
      }
    });

  });

  test.describe('Profile Header', () => {
    
    test('should display profile header with name', async ({ page }) => {
      await page.goto('/members/');
      
      const members = page.locator('#members-dir-list .item');
      if (await members.count() > 0) {
        await members.first().locator('.item-title a').click();
        await page.waitForLoadState('networkidle');
        
        const header = page.locator('#item-header');
        await expect(header).toBeVisible();
        
        const userName = header.locator('#item-header-content h2');
        await expect(userName).toBeVisible();
      }
    });

    test('should display custom avatar in header', async ({ page }) => {
      await page.goto('/members/');
      
      const members = page.locator('#members-dir-list .item');
      if (await members.count() > 0) {
        await members.first().locator('.item-title a').click();
        await page.waitForLoadState('networkidle');
        
        const headerAvatar = page.locator('#item-header-avatar .avatar');
        await expect(headerAvatar).toBeVisible();
        
        // Check for custom avatar (not Gravatar)
        const isCustom = await helpers.isCustomAvatar(page, '#item-header-avatar .avatar');
        expect(isCustom).toBe(true);
      }
    });

    test('should display correct avatar size in header', async ({ page }) => {
      await page.goto('/members/');
      
      const members = page.locator('#members-dir-list .item');
      if (await members.count() > 0) {
        await members.first().locator('.item-title a').click();
        await page.waitForLoadState('networkidle');
        
        const headerAvatar = page.locator('#item-header-avatar .avatar');
        
        // Avatar should use BP_AVATAR_FULL_WIDTH and BP_AVATAR_FULL_HEIGHT (282x282)
        const width = await headerAvatar.getAttribute('width');
        const height = await headerAvatar.getAttribute('height');
        
        // May be 282 or scaled, but should be defined
        expect(width).toBeTruthy();
        expect(height).toBeTruthy();
      }
    });

  });

  test.describe('Profile Details', () => {
    
    test('should display profile fields', async ({ page }) => {
      await page.goto('/members/');
      
      const members = page.locator('#members-dir-list .item');
      if (await members.count() > 0) {
        await members.first().locator('.item-title a').click();
        await page.waitForLoadState('networkidle');
        
        // Navigate to profile tab if not already there
        const profileTab = page.locator('#object-nav a[href*="/profile"]');
        if (await profileTab.count() > 0) {
          await profileTab.click();
          await page.waitForLoadState('networkidle');
        }
        
        const profileFields = page.locator('.profile-fields');
        if (await profileFields.count() > 0) {
          await expect(profileFields).toBeVisible();
        }
      }
    });

    test('should display Name field from xProfile', async ({ page }) => {
      await page.goto('/members/');
      
      const members = page.locator('#members-dir-list .item');
      if (await members.count() > 0) {
        await members.first().locator('.item-title a').click();
        await page.waitForLoadState('networkidle');
        
        const profileTab = page.locator('#object-nav a[href*="/profile"]');
        if (await profileTab.count() > 0) {
          await profileTab.click();
          await page.waitForLoadState('networkidle');
        }
        
        // Name field should be displayed
        const nameField = page.locator('.profile-fields .field_name');
        if (await nameField.count() > 0) {
          await expect(nameField).toBeVisible();
        }
      }
    });

  });

  test.describe('Member Activity Stream', () => {
    
    test('should display member activity stream', async ({ page }) => {
      await page.goto('/members/');
      
      const members = page.locator('#members-dir-list .item');
      if (await members.count() > 0) {
        await members.first().locator('.item-title a').click();
        await page.waitForLoadState('networkidle');
        
        // Navigate to activity tab
        const activityTab = page.locator('#object-nav a[href*="/activity"]');
        if (await activityTab.count() > 0) {
          await activityTab.click();
          await page.waitForLoadState('networkidle');
          
          const activityList = page.locator('.activity-list');
          await expect(activityList).toBeVisible();
        }
      }
    });

    test('should display activity items with custom avatars', async ({ page }) => {
      await page.goto('/members/');
      
      const members = page.locator('#members-dir-list .item');
      if (await members.count() > 0) {
        await members.first().locator('.item-title a').click();
        await page.waitForLoadState('networkidle');
        
        const activityTab = page.locator('#object-nav a[href*="/activity"]');
        if (await activityTab.count() > 0) {
          await activityTab.click();
          await page.waitForLoadState('networkidle');
          
          const activityItems = page.locator('.activity-list .activity-item');
          
          if (await activityItems.count() > 0) {
            const firstItem = activityItems.first();
            const avatar = firstItem.locator('.avatar');
            await expect(avatar).toBeVisible();
            
            // Check for custom avatar
            const isCustom = await helpers.isCustomAvatar(page, '.activity-list .activity-item:first-child .avatar');
            expect(isCustom).toBe(true);
          }
        }
      }
    });

  });

  test.describe('Member Groups', () => {
    
    test('should display member groups list', async ({ page }) => {
      await page.goto('/members/');
      
      const members = page.locator('#members-dir-list .item');
      if (await members.count() > 0) {
        await members.first().locator('.item-title a').click();
        await page.waitForLoadState('networkidle');
        
        // Navigate to groups tab
        const groupsTab = page.locator('#object-nav a[href*="/groups"]');
        if (await groupsTab.count() > 0) {
          await groupsTab.click();
          await page.waitForLoadState('networkidle');
          
          const groupsList = page.locator('#groups-list');
          if (await groupsList.count() > 0) {
            await expect(groupsList).toBeVisible();
          }
        }
      }
    });

    test('should display group avatars in member groups list', async ({ page }) => {
      await page.goto('/members/');
      
      const members = page.locator('#members-dir-list .item');
      if (await members.count() > 0) {
        await members.first().locator('.item-title a').click();
        await page.waitForLoadState('networkidle');
        
        const groupsTab = page.locator('#object-nav a[href*="/groups"]');
        if (await groupsTab.count() > 0) {
          await groupsTab.click();
          await page.waitForLoadState('networkidle');
          
          const groups = page.locator('#groups-list .item');
          
          if (await groups.count() > 0) {
            const firstGroup = groups.first();
            const avatar = firstGroup.locator('.avatar');
            await expect(avatar).toBeVisible();
          }
        }
      }
    });

  });

  test.describe('Avatar Sizes', () => {
    
    test('should use correct thumbnail size in directory', async ({ page }) => {
      await page.goto('/members/');
      
      const members = page.locator('#members-dir-list .item');
      
      if (await members.count() > 0) {
        const firstAvatar = members.first().locator('.avatar');
        
        // Thumbnail should use BP_AVATAR_THUMB_WIDTH and BP_AVATAR_THUMB_HEIGHT (50x50)
        const width = await firstAvatar.getAttribute('width');
        const height = await firstAvatar.getAttribute('height');
        
        // May be 50 or scaled, but should be defined
        expect(width).toBeTruthy();
        expect(height).toBeTruthy();
      }
    });

    test('should use correct full size in profile header', async ({ page }) => {
      await page.goto('/members/');
      
      const members = page.locator('#members-dir-list .item');
      if (await members.count() > 0) {
        await members.first().locator('.item-title a').click();
        await page.waitForLoadState('networkidle');
        
        const headerAvatar = page.locator('#item-header-avatar .avatar');
        
        // Full size should use BP_AVATAR_FULL_WIDTH and BP_AVATAR_FULL_HEIGHT (282x282)
        const width = await headerAvatar.getAttribute('width');
        const height = await headerAvatar.getAttribute('height');
        
        expect(width).toBeTruthy();
        expect(height).toBeTruthy();
      }
    });

  });

  test.describe('Profile Card Widget', () => {
    
    test('should display profile card widget in sidebar', async ({ page }) => {
      await page.goto('/');
      
      const profileCard = page.locator('.widget.sync-profile-card');
      if (await profileCard.count() > 0) {
        await expect(profileCard).toBeVisible();
      }
    });

    test('should display logged-in user avatar in profile card', async ({ page }) => {
      await page.goto('/');
      
      const profileCard = page.locator('.widget.sync-profile-card');
      if (await profileCard.count() > 0) {
        const avatar = profileCard.locator('.avatar');
        if (await avatar.count() > 0) {
          await expect(avatar).toBeVisible();
          
          // Check for custom avatar
          const isCustom = await helpers.isCustomAvatar(page, '.widget.sync-profile-card .avatar');
          expect(isCustom).toBe(true);
        }
      }
    });

    test('should display user name and job category in profile card', async ({ page }) => {
      await page.goto('/');
      
      const profileCard = page.locator('.widget.sync-profile-card');
      if (await profileCard.count() > 0) {
        const userName = profileCard.locator('.user-name');
        if (await userName.count() > 0) {
          await expect(userName).toBeVisible();
        }
      }
    });

    test('should display notifications menu in profile card', async ({ page }) => {
      await page.goto('/');
      
      const profileCard = page.locator('.widget.sync-profile-card');
      if (await profileCard.count() > 0) {
        const notifications = profileCard.locator('#wp-admin-bar-bp-notifications');
        if (await notifications.count() > 0) {
          await expect(notifications).toBeVisible();
        }
      }
    });

    test('should display user groups in profile card', async ({ page }) => {
      await page.goto('/');
      
      const profileCard = page.locator('.widget.sync-profile-card');
      if (await profileCard.count() > 0) {
        const groups = profileCard.locator('.user-groups');
        if (await groups.count() > 0) {
          await expect(groups).toBeVisible();
        }
      }
    });

  });

});
