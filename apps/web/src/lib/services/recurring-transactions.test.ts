import { describe, expect, it } from 'vitest';
import { createRecurringRuleSchema } from '@faura-farmer/types';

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
