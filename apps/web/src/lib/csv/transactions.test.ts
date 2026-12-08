import { describe, expect, it } from 'vitest';
import { CSV_COLUMNS, parseTransactionCsv } from './transactions';

const transactionId = '11111111-1111-4111-8111-111111111111';
const accountId = '22222222-2222-4222-8222-222222222222';

function csvRow(values: Partial<Record<(typeof CSV_COLUMNS)[number], string>>) {
  return CSV_COLUMNS.map((column) => values[column] ?? '').join(',');
}

describe('transaction CSV parsing', () => {
  it('parses an ordinary canonical row', () => {
    const csv = [
      CSV_COLUMNS.join(','),
      csvRow({
        transaction_id: transactionId,
        account_id: accountId,
        amount: '45.5',
        type: 'expense',
        date: '2026-08-31',
        note: 'Groceries',
      }),
    ].join('\n');
    const [row] = parseTransactionCsv(csv);
    expect(row?.errors).toEqual([]);
    expect(row?.amount).toBe('45.50');
  });

  it('rejects incomplete transfers and duplicate IDs', () => {
    const csv = [
      CSV_COLUMNS.join(','),
      csvRow({
        transaction_id: transactionId,
        account_id: accountId,
        amount: '1',
        type: 'income',
        date: '2026-08-01',
      }),
      csvRow({
        transaction_id: transactionId,
        account_id: accountId,
        amount: '1',
        type: 'transfer',
        date: '2026-08-02',
      }),
    ].join('\n');
    const rows = parseTransactionCsv(csv);
    expect(rows[1]?.errors.join(' ')).toMatch(/Duplicate transaction_id/);
    expect(rows[1]?.errors.join(' ')).toMatch(/destination account/i);
  });

  it('rejects a calendar date that does not exist', () => {
    const csv = [
      CSV_COLUMNS.join(','),
      csvRow({
        transaction_id: transactionId,
        account_id: accountId,
        amount: '120',
        type: 'expense',
        date: '2026-02-30',
      }),
    ].join('\n');
    const [row] = parseTransactionCsv(csv);
    expect(row?.errors.join(' ')).toMatch(/YYYY-MM-DD/i);
  });
});
