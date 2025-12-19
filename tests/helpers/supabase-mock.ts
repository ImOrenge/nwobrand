import { Page, Route } from '@playwright/test';
import { MockLog } from './test-data';

/**
 * Setup Supabase API mocking for tests
 */
export class SupabaseMock {
    private logs: MockLog[] = [];

    constructor(private page: Page) { }

    /**
     * Set mock logs data
     */
    setLogs(logs: MockLog[]) {
        this.logs = logs;
    }

    /**
     * Setup API route interception
     */
    async setupMocking() {
        // Intercept Supabase REST API calls
        await this.page.route('**/rest/v1/logs*', async (route: Route) => {
            const url = new URL(route.request().url());
            const method = route.request().method();

            if (method === 'GET') {
                // Return mock logs for GET requests
                const filters = url.searchParams.get('status');
                let filteredLogs = this.logs;

                if (filters === 'eq.published') {
                    filteredLogs = this.logs.filter(log => log.status === 'published');
                }

                await route.fulfill({
                    status: 200,
                    contentType: 'application/json',
                    body: JSON.stringify(filteredLogs),
                });
            } else if (method === 'POST') {
                // Handle POST requests (create)
                const body = route.request().postDataJSON();
                const newLog: MockLog = {
                    ...body,
                    id: `mock-${Date.now()}`,
                    created_at: new Date().toISOString(),
                    updated_at: new Date().toISOString(),
                };
                this.logs.push(newLog);

                await route.fulfill({
                    status: 201,
                    contentType: 'application/json',
                    body: JSON.stringify([newLog]),
                });
            } else {
                // Pass through other methods
                await route.continue();
            }
        });

        // Intercept payment-related API calls
        await this.page.route('**/api/payments/**', async (route: Route) => {
            const url = new URL(route.request().url());

            if (url.pathname.includes('/confirm')) {
                // Mock payment confirmation
                await route.fulfill({
                    status: 200,
                    contentType: 'application/json',
                    body: JSON.stringify({
                        success: true,
                        data: {
                            orderId: 'mock-order-id',
                            orderName: 'Mock Order',
                            amount: 10000,
                            status: 'DONE',
                        },
                    }),
                });
            } else {
                await route.continue();
            }
        });
    }

    /**
     * Setup error scenarios
     */
    async setupErrorScenario(errorType: 'network' | 'server' | 'notfound') {
        await this.page.route('**/rest/v1/logs*', async (route: Route) => {
            if (errorType === 'network') {
                await route.abort('failed');
            } else if (errorType === 'server') {
                await route.fulfill({
                    status: 500,
                    contentType: 'application/json',
                    body: JSON.stringify({
                        message: 'Internal Server Error',
                        code: 'INTERNAL_ERROR',
                    }),
                });
            } else if (errorType === 'notfound') {
                await route.fulfill({
                    status: 404,
                    contentType: 'application/json',
                    body: JSON.stringify([]),
                });
            }
        });
    }

    /**
     * Clear all mocks
     */
    async clearMocks() {
        await this.page.unroute('**/rest/v1/logs*');
        await this.page.unroute('**/api/payments/**');
        this.logs = [];
    }
}
