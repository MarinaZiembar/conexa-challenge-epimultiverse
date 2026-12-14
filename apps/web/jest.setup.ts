import '@testing-library/jest-dom';
import { toHaveNoViolations } from 'jest-axe';
import { server } from './test/msw/server';

beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

expect.extend(toHaveNoViolations);
