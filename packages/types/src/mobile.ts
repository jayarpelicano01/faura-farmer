import { z } from 'zod';
import {
  ACCOUNT_TYPES,
  BUDGET_BUCKETS,
  CATEGORY_TYPES,
  DEBT_CASH_DIRECTIONS,
  DEBT_DIRECTIONS,
  DEBT_STATUSES,
  FREQUENCIES,
  TRANSACTION_TYPES,
} from './models';
import { ACCOUNT_CURRENCIES, type DisplayCurrency } from './currency';

const uuid = z.string().uuid();
const decimalString = z.string().regex(/^\d+(?:\.\d{1,2})?$/, 'Amount must be a decimal string');
const positiveDecimalString = decimalString.refine(
  (value) => Number(value) > 0,
  'Amount must be positive',
);
const signedDecimalString = z
  .string()
  .regex(/^-?\d+(?:\.\d{1,2})?$/, 'Amount must be a decimal string')
  .refine((value) => Number(value) !== 0, 'Amount must not be zero');
const dateString = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be YYYY-MM-DD');
const cursor = z.string().regex(/^\d+$/, 'Cursor must be an unsigned integer');

export const mobileAccountSchema = z.object({
  id: uuid,
  label: z.string().trim().min(1).max(120),
  type: z.enum(ACCOUNT_TYPES),
  institution: z.string().trim().max(120).nullable(),
  currency: z.enum(ACCOUNT_CURRENCIES),
  startingBalance: decimalString,
  color: z.string().trim().max(40).nullable(),
  icon: z.string().trim().max(40).nullable(),
  isArchived: z.boolean(),
  updatedAt: z.string().datetime(),
});

export const mobileCategorySchema = z.object({
  id: uuid,
  name: z.string().trim().min(1).max(120),
  type: z.enum(CATEGORY_TYPES),
  // Release N compatibility: old clients send null while new clients omit it.
  // The sync boundary rejects a non-null value before persistence.
  parentId: uuid.nullable().optional(),
  icon: z.string().trim().max(40).nullable(),
  color: z.string().trim().max(40).nullable(),
  bucket: z.enum(BUDGET_BUCKETS).nullable(),
  updatedAt: z.string().datetime(),
});

export const mobileTransactionSchema = z
  .object({
    id: uuid,
    accountId: uuid,
    categoryId: uuid.nullable(),
    bucket: z.enum(BUDGET_BUCKETS).nullable(),
    amount: positiveDecimalString,
    type: z.enum(TRANSACTION_TYPES),
    destinationAccountId: uuid.nullable(),
    recurringRuleId: uuid.nullable().optional(),
    date: dateString,
    note: z.string().max(500).nullable(),
    updatedAt: z.string().datetime(),
  })
  .superRefine((record, context) => {
    if (record.type === 'transfer') {
      if (!record.destinationAccountId || record.destinationAccountId === record.accountId) {
        context.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Transfer needs a different destination account',
        });
      }
      if (record.categoryId || record.bucket) {
        context.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Transfers cannot have a category or budget bucket',
        });
      }
    }
  });

export const mobileBudgetSchema = z.object({
  id: uuid,
  categoryId: uuid,
  monthlyLimit: positiveDecimalString,
  updatedAt: z.string().datetime(),
});

export const mobileMonthlyBudgetSchema = z.object({
  id: uuid,
  amount: positiveDecimalString,
  updatedAt: z.string().datetime(),
});

export const mobileRecurringRuleSchema = z.object({
  id: uuid,
  accountId: uuid,
  userId: uuid,
  categoryId: uuid.nullable(),
  label: z.string().trim().max(120).nullable(),
  amount: positiveDecimalString,
  type: z.enum(['income', 'expense']),
  frequency: z.enum(FREQUENCIES),
  nextDueDate: dateString,
  isActive: z.boolean(),
  updatedAt: z.string().datetime(),
});

export const mobilePersonSchema = z.object({
  id: uuid,
  displayName: z.string().trim().min(1).max(120),
  contact: z.string().trim().max(160).nullable(),
  note: z.string().trim().max(500).nullable(),
  updatedAt: z.string().datetime(),
});

export const mobileDebtSchema = z.object({
  id: uuid,
  personId: uuid,
  direction: z.enum(DEBT_DIRECTIONS),
  originalPrincipal: positiveDecimalString,
  currency: z.enum(ACCOUNT_CURRENCIES),
  status: z.enum(DEBT_STATUSES),
  openedAt: dateString,
  dueDate: dateString.nullable(),
  note: z.string().trim().max(500).nullable(),
  // Older installed clients omit this. The server preserves existing state when absent.
  isHidden: z.boolean().optional(),
  updatedAt: z.string().datetime(),
});

export const mobileDebtAdjustmentSchema = z.object({
  id: uuid,
  debtId: uuid,
  amount: signedDecimalString,
  reason: z.string().trim().min(1).max(240),
  date: dateString,
  updatedAt: z.string().datetime(),
});

export const mobileDebtPaymentSchema = z.object({
  id: uuid,
  debtId: uuid,
  amount: positiveDecimalString,
  date: dateString,
  note: z.string().trim().max(500).nullable(),
  updatedAt: z.string().datetime(),
});

export const mobileDebtCashEventSchema = z.object({
  id: uuid,
  debtId: uuid,
  paymentId: uuid.nullable(),
  accountId: uuid,
  amount: positiveDecimalString,
  direction: z.enum(DEBT_CASH_DIRECTIONS),
  date: dateString,
  updatedAt: z.string().datetime(),
});

export const mobileEntitySchema = z.discriminatedUnion('entity', [
  z.object({ entity: z.literal('account'), record: mobileAccountSchema }),
  z.object({ entity: z.literal('category'), record: mobileCategorySchema }),
  z.object({ entity: z.literal('transaction'), record: mobileTransactionSchema }),
  z.object({ entity: z.literal('budget'), record: mobileBudgetSchema }),
  z.object({ entity: z.literal('monthly_budget'), record: mobileMonthlyBudgetSchema }),
  z.object({ entity: z.literal('recurring_rule'), record: mobileRecurringRuleSchema }),
  z.object({ entity: z.literal('person'), record: mobilePersonSchema }),
  z.object({ entity: z.literal('debt'), record: mobileDebtSchema }),
  z.object({ entity: z.literal('debt_adjustment'), record: mobileDebtAdjustmentSchema }),
  z.object({ entity: z.literal('debt_payment'), record: mobileDebtPaymentSchema }),
  z.object({ entity: z.literal('debt_cash_event'), record: mobileDebtCashEventSchema }),
]);

export const mobileSyncMutationSchema = z.discriminatedUnion('operation', [
  z.object({
    mutationId: uuid,
    entity: z.enum([
      'account',
      'category',
      'transaction',
      'budget',
      'monthly_budget',
      'recurring_rule',
      'person',
      'debt',
      'debt_adjustment',
      'debt_payment',
      'debt_cash_event',
    ]),
    recordId: uuid,
    operation: z.literal('upsert'),
    baseCursor: cursor.nullable(),
    record: z.union([
      mobileAccountSchema,
      mobileCategorySchema,
      mobileTransactionSchema,
      mobileBudgetSchema,
      mobileMonthlyBudgetSchema,
      mobileRecurringRuleSchema,
      mobilePersonSchema,
      mobileDebtSchema,
      mobileDebtAdjustmentSchema,
      mobileDebtPaymentSchema,
      mobileDebtCashEventSchema,
    ]),
  }),
  z.object({
    mutationId: uuid,
    entity: z.enum([
      'account',
      'category',
      'transaction',
      'budget',
      'monthly_budget',
      'recurring_rule',
      'person',
      'debt',
      'debt_adjustment',
      'debt_payment',
      'debt_cash_event',
    ]),
    recordId: uuid,
    operation: z.literal('delete'),
    baseCursor: cursor.nullable(),
  }),
  z.object({
    mutationId: uuid,
    entity: z.literal('recurring_rule'),
    recordId: uuid,
    operation: z.literal('approve'),
    baseCursor: cursor.nullable(),
    expectedDueDate: dateString,
    transactionId: uuid,
  }),
  z.object({
    mutationId: uuid,
    entity: z.literal('recurring_rule'),
    recordId: uuid,
    operation: z.literal('skip'),
    baseCursor: cursor.nullable(),
    expectedDueDate: dateString,
  }),
]);

export const mobileSyncPushSchema = z.object({
  baseCursor: cursor.nullable(),
  mutations: z.array(mobileSyncMutationSchema).min(1).max(100),
});

export const mobileSyncPullSchema = z.object({ cursor: cursor.default('0') });

export type MobileAccount = z.infer<typeof mobileAccountSchema>;
export type MobileCategory = z.infer<typeof mobileCategorySchema>;
export type MobileTransaction = z.infer<typeof mobileTransactionSchema>;
export type MobileBudget = z.infer<typeof mobileBudgetSchema>;
export type MobileMonthlyBudget = z.infer<typeof mobileMonthlyBudgetSchema>;
export type MobileRecurringRule = z.infer<typeof mobileRecurringRuleSchema>;
export type MobilePerson = z.infer<typeof mobilePersonSchema>;
export type MobileDebt = z.infer<typeof mobileDebtSchema>;
export type MobileDebtAdjustment = z.infer<typeof mobileDebtAdjustmentSchema>;
export type MobileDebtPayment = z.infer<typeof mobileDebtPaymentSchema>;
export type MobileDebtCashEvent = z.infer<typeof mobileDebtCashEventSchema>;
export type MobileSyncMutation = z.infer<typeof mobileSyncMutationSchema>;
export type MobileSyncPush = z.infer<typeof mobileSyncPushSchema>;

export type MobileAuthResponse = {
  accessToken: string;
  accessTokenExpiresAt: string;
  refreshToken: string;
  user: { id: string; email: string; name: string | null };
};

export type MobileProfile = {
  id: string;
  email: string;
  name: string | null;
  username: string | null;
  hasPassword: boolean;
  displayCurrency: DisplayCurrency;
  usdPerPhp: string | null;
  rateDate: string | null;
  rateRefreshedAt: string | null;
};

export type MobileSyncChange = {
  cursor: string;
  entity:
    | 'account'
    | 'category'
    | 'transaction'
    | 'budget'
    | 'monthly_budget'
    | 'recurring_rule'
    | 'person'
    | 'debt'
    | 'debt_adjustment'
    | 'debt_payment'
    | 'debt_cash_event';
  recordId: string;
  operation: 'upsert' | 'delete';
  record:
    | MobileAccount
    | MobileCategory
    | MobileTransaction
    | MobileBudget
    | MobileMonthlyBudget
    | MobileRecurringRule
    | MobilePerson
    | MobileDebt
    | MobileDebtAdjustment
    | MobileDebtPayment
    | MobileDebtCashEvent
    | null;
};

export type MobileApiError = { error: string; code: string };
