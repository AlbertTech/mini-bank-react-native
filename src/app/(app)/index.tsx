import { useQuery } from '@tanstack/react-query';
import { Link } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { accountsQuery, cardsQuery, promosQuery } from '@/features/accounts/api/accounts-api';
import { profileQuery } from '@/features/auth/api/auth-api';
import { AccountRow } from '@/features/dashboard/components/account-row';
import { BalanceCard } from '@/features/dashboard/components/balance-card';
import { recentTransactionsQuery } from '@/features/transactions/api/transactions-api';
import { usePreferencesStore } from '@/features/preferences/preferences-store';
import { TransactionRow } from '@/features/transactions/components/transaction-row';
import { formatMoney, greetingFor, HIDDEN_AMOUNT } from '@/shared/format';
import { AppText } from '@/shared/ui/app-text';
import { Card } from '@/shared/ui/card';
import { ErrorState } from '@/shared/ui/error-state';
import { colors, spacing } from '@/shared/theme';

export default function DashboardScreen() {
  // Already in the cache from the preload, so these render immediately.
  const profile = useQuery(profileQuery);
  const accounts = useQuery(accountsQuery);
  const cards = useQuery(cardsQuery);
  const promos = useQuery(promosQuery);
  // Not part of the preload: it loads after the dashboard opens.
  const recent = useQuery(recentTransactionsQuery);

  const hidden = usePreferencesStore((state) => state.hideBalances);
  const toggleHidden = usePreferencesStore((state) => state.toggleHideBalances);
  const [refreshing, setRefreshing] = useState(false);

  async function onRefresh() {
    setRefreshing(true);
    await Promise.allSettled([
      profile.refetch(),
      accounts.refetch(),
      cards.refetch(),
      promos.refetch(),
      recent.refetch(),
    ]);
    setRefreshing(false);
  }

  const total = accounts.data?.reduce((sum, a) => sum + a.availableBalance, 0) ?? 0;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}>
        <View>
          <AppText variant="caption">{greetingFor(new Date())},</AppText>
          <AppText variant="title">{profile.data?.firstName ?? ' '}</AppText>
        </View>

        {accounts.isPending ? (
          <ActivityIndicator color={colors.primary} />
        ) : accounts.isError ? (
          <ErrorState message={accounts.error.message} onRetry={() => void accounts.refetch()} />
        ) : (
          <>
            <BalanceCard total={total} hidden={hidden} onToggleHidden={toggleHidden} />
            <Card>
              <AppText variant="heading">Accounts</AppText>
              {accounts.data.map((account) => (
                <AccountRow key={account.id} account={account} hidden={hidden} />
              ))}
            </Card>
          </>
        )}

        {recent.data && recent.data.length > 0 ? (
          <Card>
            <View style={styles.sectionHeader}>
              <AppText variant="heading">Recent activity</AppText>
              <Link href="/transactions">
                <AppText variant="label" color={colors.primary}>
                  See all
                </AppText>
              </Link>
            </View>
            {recent.data.map((transaction) => (
              <TransactionRow
                key={transaction.id}
                transaction={transaction}
                inset={false}
                hideAmount={hidden}
              />
            ))}
          </Card>
        ) : null}

        {/* Optional sections fail quietly: the rest of the dashboard still works. */}
        {cards.data?.map((card) => (
          <Card key={card.id} style={styles.section}>
            <AppText variant="heading">{card.name}</AppText>
            <AppText variant="caption">•••• {card.last4}</AppText>
            <AppText>
              Outstanding: {hidden ? HIDDEN_AMOUNT : formatMoney(card.outstandingBalance)}
            </AppText>
            <AppText variant="caption">Due {card.dueDate}</AppText>
          </Card>
        ))}

        {promos.data && promos.data.length > 0 ? (
          <Card style={styles.section}>
            <AppText variant="heading">For you</AppText>
            {promos.data.map((promo) => (
              <View key={promo.id} style={styles.promo}>
                <AppText variant="label">{promo.title}</AppText>
                <AppText variant="caption">{promo.description}</AppText>
              </View>
            ))}
          </Card>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.xl, gap: spacing.lg },
  section: { gap: spacing.xs },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  promo: { paddingTop: spacing.sm, gap: 2 },
});
