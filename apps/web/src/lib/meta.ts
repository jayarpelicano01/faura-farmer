import type { Account, BudgetBucket, Category, TransactionType } from '@faura-farmer/types';

export const BUCKET_META: Record<
  BudgetBucket,
  { label: string; description: string; color: string }
> = {
  needs: { label: 'Needs', description: 'Housing, food, bills', color: '#0d9488' },
  wants: { label: 'Wants', description: 'Dining out, travel, fun', color: '#f59e0b' },
  savings: { label: 'Savings', description: 'Emergency fund, goals', color: '#6366f1' },
};

export const BUCKET_BADGE_COLOR: Record<BudgetBucket, string> = {
  needs: '#a5b4fc',
  wants: '#3730a3',
  savings: '#c7d2fe',
};

export type SelectAccount = Pick<Account, 'id' | 'label' | 'currency'>;

export const TYPE_BADGE_VARIANT: Record<TransactionType, 'income' | 'expense' | 'muted'> = {
  income: 'income',
  expense: 'expense',
  transfer: 'muted',
};

export function categoriesByType(categories: Category[], type: TransactionType): Category[] {
  if (type === 'income') return categories.filter((c) => c.type === 'income');
  return categories.filter((c) => c.type === 'expense');
}
