/**
 * Test data generators for E2E tests
 */

export interface MockLog {
    id: string;
    slug: string;
    title: string;
    subtitle: string | null;
    excerpt: string | null;
    content: string;
    tags: string[];
    price_krw: number;
    status: 'draft' | 'published';
    published_at: string | null;
    created_at: string;
    updated_at: string;
}

export interface MockPayment {
    orderId: string;
    orderName: string;
    amount: number;
    customerEmail: string;
    customerName: string;
    customerKey: string;
}

/**
 * Generate a unique ID for testing
 */
export function generateUniqueId(prefix: string = 'test'): string {
    return `${prefix}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Generate mock log data
 */
export function createMockLog(overrides?: Partial<MockLog>): MockLog {
    const now = new Date().toISOString();
    const slug = generateUniqueId('log');

    return {
        id: generateUniqueId(),
        slug,
        title: 'Test Log Entry',
        subtitle: 'Test Subtitle',
        excerpt: 'This is a test log excerpt for E2E testing.',
        content: '# Test Content\n\nThis is test content for the log.',
        tags: ['test', 'e2e', 'automation'],
        price_krw: 1000,
        status: 'published',
        published_at: now,
        created_at: now,
        updated_at: now,
        ...overrides,
    };
}

/**
 * Generate mock payment data
 */
export function createMockPayment(overrides?: Partial<MockPayment>): MockPayment {
    return {
        orderId: generateUniqueId('order'),
        orderName: 'Test Product',
        amount: 10000,
        customerEmail: 'test@example.com',
        customerName: 'Test User',
        customerKey: generateUniqueId('customer'),
        ...overrides,
    };
}

/**
 * Create multiple mock logs
 */
export function createMockLogs(count: number): MockLog[] {
    return Array.from({ length: count }, (_, index) =>
        createMockLog({
            title: `Test Log ${index + 1}`,
            slug: `test-log-${index + 1}-${Date.now()}`,
            price_krw: (index + 1) * 1000,
        })
    );
}
