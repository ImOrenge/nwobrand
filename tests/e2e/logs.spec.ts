import { test, expect } from '@playwright/test';
import { SupabaseMock } from '../helpers/supabase-mock';
import { createMockLogs } from '../helpers/test-data';

test.describe('Logs Page', () => {
    let supabaseMock: SupabaseMock;

    test.beforeEach(async ({ page }) => {
        supabaseMock = new SupabaseMock(page);
    });

    test('should display logs list correctly', async ({ page }) => {
        // Setup mock data
        const mockLogs = createMockLogs(3);
        supabaseMock.setLogs(mockLogs);
        await supabaseMock.setupMocking();

        // Navigate to logs page
        await page.goto('/logs');

        // Wait for page to load
        await page.waitForSelector('h1:has-text("ACCESS CATALOG")');

        // Verify page title
        await expect(page.locator('h1')).toContainText('ACCESS CATALOG');

        // Verify logs are displayed
        for (const log of mockLogs) {
            // Check if log title is visible
            await expect(page.locator(`text=${log.title}`)).toBeVisible();

            // Check if price is displayed
            await expect(page.locator(`text=₩${log.price_krw.toLocaleString()}`)).toBeVisible();
        }
    });

    test('should display log tags correctly', async ({ page }) => {
        const mockLogs = createMockLogs(1);
        mockLogs[0].tags = ['cyberpunk', 'tech', 'security'];

        supabaseMock.setLogs(mockLogs);
        await supabaseMock.setupMocking();

        await page.goto('/logs');
        await page.waitForSelector('h1:has-text("ACCESS CATALOG")');

        // Verify tags are displayed (only first 3)
        for (let i = 0; i < 3; i++) {
            await expect(page.locator(`text=#${mockLogs[0].tags[i]}`)).toBeVisible();
        }
    });

    test('should display subtitle and excerpt when available', async ({ page }) => {
        const mockLogs = createMockLogs(1);
        mockLogs[0].subtitle = 'Test Subtitle Content';
        mockLogs[0].excerpt = 'This is a test excerpt for the log.';

        supabaseMock.setLogs(mockLogs);
        await supabaseMock.setupMocking();

        await page.goto('/logs');
        await page.waitForSelector('h1:has-text("ACCESS CATALOG")');

        await expect(page.locator(`text=${mockLogs[0].subtitle}`)).toBeVisible();
        await expect(page.locator(`text=${mockLogs[0].excerpt}`)).toBeVisible();
    });

    test('should display DOC_ID for each log', async ({ page }) => {
        const mockLogs = createMockLogs(2);
        supabaseMock.setLogs(mockLogs);
        await supabaseMock.setupMocking();

        await page.goto('/logs');
        await page.waitForSelector('h1:has-text("ACCESS CATALOG")');

        // Each log should have a DOC_ID displayed
        const docIds = page.locator('text=/DOC_ID:/');
        await expect(docIds).toHaveCount(2);
    });

    test('should show "NO_RECORDS_FOUND" when no logs exist', async ({ page }) => {
        supabaseMock.setLogs([]);
        await supabaseMock.setupMocking();

        await page.goto('/logs');
        await page.waitForSelector('h1:has-text("ACCESS CATALOG")');

        // Should display empty state message
        await expect(page.locator('text=NO_RECORDS_FOUND')).toBeVisible();
    });

    test('should navigate to log detail page when clicking log card', async ({ page }) => {
        const mockLogs = createMockLogs(1);
        supabaseMock.setLogs(mockLogs);
        await supabaseMock.setupMocking();

        await page.goto('/logs');
        await page.waitForSelector('h1:has-text("ACCESS CATALOG")');

        // Click on the log card
        const logCard = page.locator(`text=${mockLogs[0].title}`).first();
        await logCard.click();

        // Verify navigation to detail page
        await page.waitForURL(`**/logs/${mockLogs[0].slug}`);
        expect(page.url()).toContain(`/logs/${mockLogs[0].slug}`);
    });

    test('should display hover effects on log cards', async ({ page }) => {
        const mockLogs = createMockLogs(1);
        supabaseMock.setLogs(mockLogs);
        await supabaseMock.setupMocking();

        await page.goto('/logs');
        await page.waitForSelector('h1:has-text("ACCESS CATALOG")');

        // Find log card and hover over it
        const logCard = page.locator('a').filter({ hasText: mockLogs[0].title }).first();

        // The card should exist
        await expect(logCard).toBeVisible();

        // Hover to trigger effects
        await logCard.hover();

        // Card should still be visible after hover
        await expect(logCard).toBeVisible();
    });

    test('should handle error state correctly', async ({ page }) => {
        await supabaseMock.setupErrorScenario('server');

        await page.goto('/logs');

        // Should display error message
        await expect(page.locator('text=SYSTEM ERROR: CONNECTION_REFUSED')).toBeVisible();
    });

    test('should display correct grid layout', async ({ page }) => {
        const mockLogs = createMockLogs(6);
        supabaseMock.setLogs(mockLogs);
        await supabaseMock.setupMocking();

        await page.goto('/logs');
        await page.waitForSelector('h1:has-text("ACCESS CATALOG")');

        // Verify grid container exists
        const gridContainer = page.locator('.grid');
        await expect(gridContainer).toBeVisible();
    });

    test('should show "VIEW →" button on each card', async ({ page }) => {
        const mockLogs = createMockLogs(2);
        supabaseMock.setLogs(mockLogs);
        await supabaseMock.setupMocking();

        await page.goto('/logs');
        await page.waitForSelector('h1:has-text("ACCESS CATALOG")');

        // Each card should have a VIEW button
        const viewButtons = page.locator('text=VIEW →');
        await expect(viewButtons).toHaveCount(2);
    });

    test('should display Access Fee label', async ({ page }) => {
        const mockLogs = createMockLogs(1);
        supabaseMock.setLogs(mockLogs);
        await supabaseMock.setupMocking();

        await page.goto('/logs');
        await page.waitForSelector('h1:has-text("ACCESS CATALOG")');

        // Should display "Access Fee" label
        await expect(page.locator('text=Access Fee')).toBeVisible();
    });

    test.afterEach(async () => {
        await supabaseMock.clearMocks();
    });
});
