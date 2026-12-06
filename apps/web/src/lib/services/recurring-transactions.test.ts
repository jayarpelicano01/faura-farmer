import { describe, expect, it } from 'vitest';
import { createRecurringRuleSchema } from '@faura-farmer/types';
import { advanceRecurringDate, dateKey } from './recurring-transactions';

describe('recurring rule types', () => {
  it('accepts income and expense rules but excludes transfers', () => {
    const base = {
      accountId: '11111111-1111-4111-8111-111111111111',
      amount: 1250,
      frequency: 'monthly',
      nextDueDate: '2026-08-31',
    };
    expect(createRecurringRuleSchema.safeParse({ ...base, type: 'income' }).success).toBe(true);
    expect(createRecurringRuleSchema.safeParse({ ...base, type: 'expense' }).success).toBe(true);
    expect(createRecurringRuleSchema.safeParse({ ...base, type: 'transfer' }).success).toBe(false);
  });
});

describe('recurring date advancement', () => {
  it('advances exactly one interval, clamping month-end dates', () => {
    const due = new Date('2026-01-31T00:00:00.000Z');
    expect(dateKey(advanceRecurringDate(due, 'monthly'))).toBe('2026-02-28');
    expect(dateKey(advanceRecurringDate(due, 'weekly'))).toBe('2026-02-07');
    expect(dateKey(advanceRecurringDate(due, 'yearly'))).toBe('2027-01-31');
  });
});
