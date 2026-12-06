import { prisma } from '@faura-farmer/database';
import { auth } from '@/lib/auth';
import { createAccountSchema } from '@faura-farmer/types';
import { badRequest, created, ok, unauthorized } from '@/lib/http';
import { getAccountsWithBalance } from '@/lib/queries';
import { guardMutation, readJsonBody } from '@/lib/security';
import { recordCanonicalMobileUpsert } from '@/lib/mobile/sync';

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return unauthorized();

  const accounts = await getAccountsWithBalance(session.user.id);
  return ok(accounts);
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) return unauthorized();

  const securityFailure = await guardMutation(request, 'account-write', session.user.id);
  if (securityFailure) return securityFailure;

  const bodyResult = await readJsonBody(request);
  if ('response' in bodyResult) return bodyResult.response;
  const parsed = createAccountSchema.safeParse(bodyResult.data);
  if (!parsed.success) {
    return badRequest(parsed.error.issues[0]?.message ?? 'Invalid input');
  }

  const account = await prisma.account.create({
    data: {
      userId: session.user.id,
      label: parsed.data.label,
      type: parsed.data.type,
      institution: parsed.data.institution ?? null,
      currency: parsed.data.currency ?? 'PHP',
      startingBalance: parsed.data.startingBalance,
      color: parsed.data.color ?? null,
      icon: parsed.data.icon ?? null,
    },
  });

  await recordCanonicalMobileUpsert(session.user.id, 'account', account.id);

  return created({ ...account, balance: String(account.startingBalance) });
}
