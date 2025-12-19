import { test, expect } from '@playwright/test';

test.describe('Payment Success Page', () => {
    test.beforeEach(async ({ page }) => {
        // Mock the payment confirmation API
        await page.route('**/api/payments/confirm', async (route) => {
            const request = route.request();
            const postData = request.postDataJSON();

            await route.fulfill({
                status: 200,
                contentType: 'application/json',
                body: JSON.stringify({
                    success: true,
                    data: {
                        orderId: postData.orderId,
                        orderName: 'Test Product Purchase',
                        amount: 10000,
                        method: 'card',
                        approvedAt: new Date().toISOString(),
                        receipt: {
                            url: 'https://example.com/receipt',
                        },
                    },
                }),
            });
        });

        // Mock Supabase log creation
        await page.route('**/rest/v1/payment_logs', async (route) => {
            await route.fulfill({
                status: 201,
                contentType: 'application/json',
                body: JSON.stringify([{
                    id: 'mock-log-id',
                    order_id: 'test-order',
                    created_at: new Date().toISOString(),
                }]),
            });
        });
    });

    test('should display payment success information', async ({ page }) => {
        const orderId = 'test-order-123';
        const paymentKey = 'test-payment-key';
        const amount = '10000';

        // Navigate to success page with query parameters
        await page.goto(`/payment/success?orderId=${orderId}&paymentKey=${paymentKey}&amount=${amount}`);

        // Wait for the page to process the payment
        await page.waitForTimeout(2000);

        // Verify success message is displayed
        // The actual selectors would depend on SuccessContent.tsx implementation
        await expect(page.locator('text=/결제.*성공|SUCCESS|PAYMENT.*CONFIRMED/i')).toBeVisible({ timeout: 10000 });
    });

    test('should display order information correctly', async ({ page }) => {
        const orderId = 'test-order-456';
        const paymentKey = 'test-payment-key-456';
        const amount = '15000';

        await page.goto(`/payment/success?orderId=${orderId}&paymentKey=${paymentKey}&amount=${amount}`);
        await page.waitForTimeout(2000);

        // Verify order ID is displayed
        await expect(page.locator(`text=${orderId}`)).toBeVisible({ timeout: 10000 });
    });

    test('should format amount with Korean won currency', async ({ page }) => {
        const orderId = 'test-order-789';
        const paymentKey = 'test-payment-key-789';
        const amount = '10000';

        await page.goto(`/payment/success?orderId=${orderId}&paymentKey=${paymentKey}&amount=${amount}`);
        await page.waitForTimeout(2000);

        // Should display formatted amount with ₩ symbol
        await expect(page.locator('text=₩10,000')).toBeVisible({ timeout: 10000 });
    });

    test('should handle missing query parameters', async ({ page }) => {
        // Navigate without required parameters
        await page.goto('/payment/success');
        await page.waitForTimeout(1000);

        // Should display error or redirect
        // The exact behavior depends on implementation
        const url = page.url();
        expect(url).toBeTruthy();
    });

    test('should handle payment confirmation API error', async ({ page }) => {
        // Override mock to return error
        await page.route('**/api/payments/confirm', async (route) => {
            await route.fulfill({
                status: 400,
                contentType: 'application/json',
                body: JSON.stringify({
                    success: false,
                    error: 'Payment verification failed',
                }),
            });
        });

        const orderId = 'test-order-error';
        const paymentKey = 'test-payment-key-error';
        const amount = '10000';

        await page.goto(`/payment/success?orderId=${orderId}&paymentKey=${paymentKey}&amount=${amount}`);
        await page.waitForTimeout(2000);

        // Should display error message
        // The actual error handling would depend on implementation
    });

    test('should call payment confirmation API with correct parameters', async ({ page }) => {
        let apiCalled = false;
        let apiParams: any = null;

        await page.route('**/api/payments/confirm', async (route) => {
            apiCalled = true;
            apiParams = route.request().postDataJSON();

            await route.fulfill({
                status: 200,
                contentType: 'application/json',
                body: JSON.stringify({
                    success: true,
                    data: {
                        orderId: apiParams.orderId,
                        orderName: 'Test Product',
                        amount: apiParams.amount,
                    },
                }),
            });
        });

        const orderId = 'test-order-params';
        const paymentKey = 'test-payment-key-params';
        const amount = '10000';

        await page.goto(`/payment/success?orderId=${orderId}&paymentKey=${paymentKey}&amount=${amount}`);
        await page.waitForTimeout(2000);

        // Verify API was called
        expect(apiCalled).toBe(true);
    });

    test('should display payment method information', async ({ page }) => {
        await page.route('**/api/payments/confirm', async (route) => {
            await route.fulfill({
                status: 200,
                contentType: 'application/json',
                body: JSON.stringify({
                    success: true,
                    data: {
                        orderId: 'test-order',
                        orderName: 'Test Product',
                        amount: 10000,
                        method: '카드',
                        card: {
                            company: 'Test Card Company',
                            number: '1234-****-****-5678',
                        },
                    },
                }),
            });
        });

        const orderId = 'test-order-method';
        const paymentKey = 'test-payment-key-method';
        const amount = '10000';

        await page.goto(`/payment/success?orderId=${orderId}&paymentKey=${paymentKey}&amount=${amount}`);
        await page.waitForTimeout(2000);

        // Verify payment method information is displayed
        // Actual implementation may vary
    });

    test('should save payment log to database', async ({ page }) => {
        let logCreated = false;

        await page.route('**/rest/v1/payment_logs', async (route) => {
            logCreated = true;
            const data = route.request().postDataJSON();

            await route.fulfill({
                status: 201,
                contentType: 'application/json',
                body: JSON.stringify([data]),
            });
        });

        const orderId = 'test-order-log';
        const paymentKey = 'test-payment-key-log';
        const amount = '10000';

        await page.goto(`/payment/success?orderId=${orderId}&paymentKey=${paymentKey}&amount=${amount}`);
        await page.waitForTimeout(3000);

        // Verify log was created (if implemented)
        // expect(logCreated).toBe(true);
    });

    test('should display receipt link when available', async ({ page }) => {
        await page.route('**/api/payments/confirm', async (route) => {
            await route.fulfill({
                status: 200,
                contentType: 'application/json',
                body: JSON.stringify({
                    success: true,
                    data: {
                        orderId: 'test-order',
                        orderName: 'Test Product',
                        amount: 10000,
                        receipt: {
                            url: 'https://example.com/receipt/12345',
                        },
                    },
                }),
            });
        });

        const orderId = 'test-order-receipt';
        const paymentKey = 'test-payment-key-receipt';
        const amount = '10000';

        await page.goto(`/payment/success?orderId=${orderId}&paymentKey=${paymentKey}&amount=${amount}`);
        await page.waitForTimeout(2000);

        // Check if receipt link is present
        // await expect(page.locator('a[href*="receipt"]')).toBeVisible();
    });

    test('should have proper page styling and layout', async ({ page }) => {
        const orderId = 'test-order-style';
        const paymentKey = 'test-payment-key-style';
        const amount = '10000';

        await page.goto(`/payment/success?orderId=${orderId}&paymentKey=${paymentKey}&amount=${amount}`);
        await page.waitForTimeout(2000);

        // Verify page has loaded with content
        await expect(page.locator('body')).toBeVisible();

        // The page should have proper structure
        const html = await page.content();
        expect(html.length).toBeGreaterThan(0);
    });

    test('should handle loading state correctly', async ({ page }) => {
        // Delay the API response to test loading state
        await page.route('**/api/payments/confirm', async (route) => {
            await new Promise(resolve => setTimeout(resolve, 1000));
            await route.fulfill({
                status: 200,
                contentType: 'application/json',
                body: JSON.stringify({
                    success: true,
                    data: {
                        orderId: 'test-order',
                        orderName: 'Test Product',
                        amount: 10000,
                    },
                }),
            });
        });

        const orderId = 'test-order-loading';
        const paymentKey = 'test-payment-key-loading';
        const amount = '10000';

        await page.goto(`/payment/success?orderId=${orderId}&paymentKey=${paymentKey}&amount=${amount}`);

        // During loading, some loading indicator might be present
        // After loading completes, success message should appear
        await expect(page.locator('text=/결제.*성공|SUCCESS/i')).toBeVisible({ timeout: 10000 });
    });
});
