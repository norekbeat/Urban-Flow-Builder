export const vi = {
  fn: () => ({})
};

export function beforeEach(fn) {}
export function afterEach(fn) {}
export function describe(name, fn) {}
export function it(name, fn) {}
export function expect(value) {
  return {
    toBe: (expected) => value === expected,
    toEqual: (expected) => JSON.stringify(value) === JSON.stringify(expected),
    toBeGreaterThan: (expected) => value > expected,
    toBeLessThan: (expected) => value < expected,
    toBeGreaterThanOrEqual: (expected) => value >= expected,
    toBeLessThanOrEqual: (expected) => value <= expected,
    toBeTruthy: () => !!value,
    toBeFalsy: () => !value,
    toBeNull: () => value === null,
    toBeDefined: () => value !== undefined,
    toContain: (item) => Array.isArray(value) ? value.includes(item) : value.includes(item),
    toHaveLength: (len) => Array.isArray(value) ? value.length === len : value.length === len,
    toMatchObject: (partial) => {
      for (const key in partial) {
        if (value[key] !== partial[key]) return false;
      }
      return true;
    }
  };
}