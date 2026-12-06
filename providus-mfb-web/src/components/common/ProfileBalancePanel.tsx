import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '../../api/client';

const formatNaira = (kobo: number) =>
  new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN' }).format(kobo / 100);

interface Props {
  profileId: string;
  title?: string;
}

/** Live balance(s) of a Providus FIP profile (GET /api/cards/options/profiles/{id}/balances). */
export const ProfileBalancePanel: React.FC<Props> = ({ profileId, title = 'Profile Balance' }) => {
  const { data, isFetching, error } = useQuery({
    queryKey: ['profileBalances', profileId],
    queryFn: () => api.getProfileBalances(profileId),
    enabled: Boolean(profileId),
  });

  return (
    <div className="p-3 rounded-xl bg-muted/40 border border-border space-y-1.5">
      <div className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">{title}</div>
      {isFetching && !data ? (
        <div className="text-[11px] text-muted-foreground">Loading balance from Providus FIP...</div>
      ) : error ? (
        <div className="text-[11px] text-rose-500">Unable to load profile balance: {(error as Error).message}</div>
      ) : data && data.length > 0 ? (
        data.map((b) => (
          <div key={`${b.accountNumber}-${b.currency}`} className="flex justify-between font-mono text-xs">
            <span className="text-muted-foreground">{b.accountNumber || 'Account'} ({b.currency})</span>
            <span className="font-bold text-emerald-400">
              {b.currency === 'NGN' ? formatNaira(b.amountInKobo) : `${b.amountInNaira.toFixed(2)} ${b.currency}`}
            </span>
          </div>
        ))
      ) : (
        <div className="text-[11px] text-muted-foreground">No balance accounts configured on this profile.</div>
      )}
    </div>
  );
};
