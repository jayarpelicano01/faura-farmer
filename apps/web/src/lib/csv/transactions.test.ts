import { describe, expect, it } from 'vitest';
import { CSV_COLUMNS, parseTransactionCsv } from './transactions';

const transactionId = '11111111-1111-4111-8111-111111111111';
const accountId = '22222222-2222-4222-8222-222222222222';

function csvRow(values: Partial<Record<(typeof CSV_COLUMNS)[number], string>>) {
  return CSV_COLUMNS.map((column) => values[column] ?? '').join(',');
}

describe('transaction CSV parsing', () => {
  it('rejects a calendar date that does not exist', () => {
    const csv = [
      CSV_COLUMNS.join(','),
      csvRow({ transaction_id: transactionId, account_id: accountId, amount: '120', type: 'expense', date: '2026-02-30' }),
    ].join('\n');
    const [row] = parseTransactionCsv(csv);
    expect(row?.errors.join(' ')).toMatch(/YYYY-MM-DD/i);
  });
});
