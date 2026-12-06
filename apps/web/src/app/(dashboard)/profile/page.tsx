import { auth } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { prisma } from '@faura-farmer/database';
import type { BackupEntityCounts } from '@faura-farmer/types';
import { ProfileForm } from '@/components/profile/profile-form';
import { BackupRestoreCard } from '@/components/profile/backup-restore-card';

export default async function ProfilePage() {
  const session = await auth();
  if (!session?.user?.id) redirect('/login');

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      id: true,
      email: true,
      name: true,
      username: true,
      avatarUrl: true,
      passwordHash: true,
      displayCurrency: true,
      usdPerPhp: true,
      rateDate: true,
      rateRefreshedAt: true,
      oauthIdentities: { select: { provider: true } },
      backupImportReceipts: {
        orderBy: { importedAt: 'desc' },
        take: 1,
        select: { importedAt: true, entityCounts: true, status: true },
      },
    },
  });
  if (!user) redirect('/login');

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-semibold text-foreground md:text-3xl">Profile</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Update your details and manage your sign-in methods.
        </p>
      </div>
      <ProfileForm
        user={{
          id: user.id,
          email: user.email,
          name: user.name,
          username: user.username,
          avatarUrl: user.avatarUrl,
          hasPassword: Boolean(user.passwordHash),
          connections: user.oauthIdentities.map((identity) => identity.provider),
          displayCurrency: user.displayCurrency === 'USD' ? 'USD' : 'PHP',
          usdPerPhp: user.usdPerPhp?.toString() ?? null,
          rateDate: user.rateDate?.toISOString().slice(0, 10) ?? null,
          rateRefreshedAt: user.rateRefreshedAt?.toISOString() ?? null,
        }}
      />
      <BackupRestoreCard
        initialReceipt={
          user.backupImportReceipts[0]
            ? {
                importedAt: user.backupImportReceipts[0].importedAt.toISOString(),
                entityCounts: user.backupImportReceipts[0]
                  .entityCounts as unknown as BackupEntityCounts,
                status: user.backupImportReceipts[0].status,
              }
            : null
        }
      />
    </div>
  );
}
