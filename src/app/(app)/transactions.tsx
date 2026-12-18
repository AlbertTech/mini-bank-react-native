import { FlashList } from '@shopify/flash-list';
import { keepPreviousData, useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { accountsQuery } from '@/features/accounts/api/accounts-api';
import { transactionsQuery } from '@/features/transactions/api/transactions-api';
import { DayHeader } from '@/features/transactions/components/day-header';
import { TransactionRow } from '@/features/transactions/components/transaction-row';
import { toListItems } from '@/features/transactions/group-by-day';
import type { TransactionDirection } from '@/features/transactions/types';
import { useDebouncedValue } from '@/shared/hooks/use-debounced-value';
import { AppText } from '@/shared/ui/app-text';
import { Button } from '@/shared/ui/button';
import { Chip } from '@/shared/ui/chip';
import { ErrorState } from '@/shared/ui/error-state';
import { colors, radius, spacing } from '@/shared/theme';

const directionOptions: { label: string; value: TransactionDirection | undefined }[] = [
  { label: 'All', value: undefined },
  { label: 'Money in', value: 'credit' },
  { label: 'Money out', value: 'debit' },
];

export default function TransactionsScreen() {
  const [search, setSearch] = useState('');
  const [direction, setDirection] = useState<TransactionDirection>();
  const [accountId, setAccountId] = useState<string>();
  const [refreshing, setRefreshing] = useState(false);

  const debouncedSearch = useDebouncedValue(search.trim(), 300);
  const accounts = useQuery(accountsQuery);

  const transactions = useInfiniteQuery({
    ...transactionsQuery({ accountId, direction, search: debouncedSearch || undefined }),
    // Keep showing the old results while a new filter loads, instead of a blank list.
    placeholderData: keepPreviousData,
  });

  const rows = transactions.data?.pages.flatMap((page) => page.items) ?? [];
  const items = toListItems(rows);

  function loadMore() {
    if (
      transactions.hasNextPage &&
      !transactions.isFetchingNextPage &&
      !transactions.isFetchNextPageError
    ) {
      void transactions.fetchNextPage();
    }
  }

  async function onRefresh() {
    setRefreshing(true);
    await transactions.refetch();
    setRefreshing(false);
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.top}>
        <AppText variant="title">Activity</AppText>
        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Search transactions"
          placeholderTextColor={colors.textMuted}
          accessibilityLabel="Search transactions"
          autoCorrect={false}
          clearButtonMode="while-editing"
          style={styles.search}
        />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
          {directionOptions.map((option) => (
            <Chip
              key={option.label}
              label={option.label}
              selected={direction === option.value}
              onPress={() => setDirection(option.value)}
            />
          ))}
          <View style={styles.divider} />
          <Chip label="All accounts" selected={!accountId} onPress={() => setAccountId(undefined)} />
          {accounts.data?.map((account) => (
            <Chip
              key={account.id}
              label={account.name}
              selected={accountId === account.id}
              onPress={() => setAccountId(account.id)}
            />
          ))}
        </ScrollView>
      </View>

      {transactions.isPending ? (
        <ActivityIndicator style={styles.center} color={colors.primary} />
      ) : transactions.isError && rows.length === 0 ? (
        <View style={styles.padded}>
          <ErrorState
            message={transactions.error.message}
            onRetry={() => void transactions.refetch()}
          />
        </View>
      ) : (
        <FlashList
          data={items}
          keyExtractor={(item) => item.key}
          getItemType={(item) => item.type}
          renderItem={({ item }) =>
            item.type === 'header' ? (
              <DayHeader label={item.label} />
            ) : (
              <TransactionRow transaction={item.transaction} />
            )
          }
          onEndReached={loadMore}
          onEndReachedThreshold={0.5}
          refreshing={refreshing}
          onRefresh={onRefresh}
          ListEmptyComponent={
            <AppText variant="caption" style={styles.empty}>
              No transactions match your filters.
            </AppText>
          }
          ListFooterComponent={
            <View style={styles.footer}>
              {transactions.isFetchingNextPage ? (
                <ActivityIndicator color={colors.primary} />
              ) : transactions.isFetchNextPageError ? (
                <Button
                  title="Couldn't load more. Retry"
                  variant="secondary"
                  onPress={() => void transactions.fetchNextPage()}
                />
              ) : rows.length > 0 && !transactions.hasNextPage ? (
                <AppText variant="caption">No more transactions</AppText>
              ) : null}
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  top: { paddingHorizontal: spacing.xl, paddingTop: spacing.md, gap: spacing.md },
  search: {
    minHeight: 44,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.md,
    fontSize: 15,
    color: colors.text,
  },
  chips: { gap: spacing.sm, paddingBottom: spacing.sm },
  divider: { width: 1, backgroundColor: colors.border, marginHorizontal: spacing.xs },
  center: { marginTop: spacing.xxl },
  padded: { padding: spacing.xl },
  empty: { textAlign: 'center', padding: spacing.xxl },
  footer: { padding: spacing.xl, alignItems: 'center' },
});
