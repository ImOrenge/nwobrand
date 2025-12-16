import { test, expect } from '@playwright/test';

test.describe('Fragment Body Persistence', () => {
    test('should persist fragment body content after save and reload', async ({ page }) => {
        // Navigate to admin logs page
        await page.goto('/admin/logs');

        // Wait for the page to load
        await page.waitForLoadState('networkidle');

        // Click "New Log" button
        await page.click('text=New Log');

        // Wait for the form to appear
        await page.waitForSelector('input[name="title"]');

        // Fill in basic fields
        await page.fill('input[name="title"]', 'Test Log with Fragments');
        await page.fill('input[name="slug"]', 'test-log-fragments');

        // Add a fragment
        await page.click('text=+ Add');
        await page.waitForSelector('text=Fragment 00');

        // Click on the fragment to select it
        await page.click('text=Fragment 00');

        // Fill in fragment title
        await page.fill('input[placeholder="Fragment 제목"]', 'Fragment 00 — Test Title');

        // Fill in fragment body content
        const testContent = 'This is test fragment body content that should be persisted to the database.';
        await page.fill('textarea[placeholder="이 Fragment의 본문만 입력해라."]', testContent);

        // Wait a bit for state to update
        await page.waitForTimeout(500);

        // Save as draft
        await page.click('button:has-text("Save Changes"), button:has-text("Create Draft")');

        // Wait for save to complete and navigation
        await page.waitForURL('**/admin/logs', { timeout: 10000 });

        // Find and click on the log we just created to edit it
        await page.click('text=Test Log with Fragments');

        // Wait for edit form to load
        await page.waitForSelector('input[name="title"]');

        // Verify title is loaded
        await expect(page.locator('input[name="title"]')).toHaveValue('Test Log with Fragments');

        // Click on the fragment to view its content
        await page.click('text=Fragment 00 — Test Title');

        // CRITICAL: Verify fragment body content is NOT empty
        const bodyTextarea = page.locator('textarea[placeholder="이 Fragment의 본문만 입력해라."]');
        await expect(bodyTextarea).toBeVisible();

        const bodyValue = await bodyTextarea.inputValue();
        console.log('Fragment body value after reload:', bodyValue);

        // This should NOT be empty - this is the bug we're testing
        expect(bodyValue).toBe(testContent);
        expect(bodyValue).not.toBe('');
    });
});
