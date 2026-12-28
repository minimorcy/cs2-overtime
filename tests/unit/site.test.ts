import { expect, test } from 'vitest';
import { SITE_NAME } from '../../src/lib/site';

test('el nombre del sitio está definido', () => {
  expect(SITE_NAME).toBe('CS2 Overtime');
});
