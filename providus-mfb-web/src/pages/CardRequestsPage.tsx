import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { ClipboardList, PlusCircle, Search, RefreshCw } from 'lucide-react';
import { api } from '../api/client';

const PAGE_SIZE = 20;

export const CardRequestsPage: React.FC = () => {
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');

  const { data, isLoading, isFetching, refetch } = useQuery({
    queryKey: ['cardRequests', search, page],
    queryFn: () => api.getCardRequests({ search, page, pageSize: PAGE_SIZE }),
  });

  const total = data?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const applySearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    setSearch(searchInput.trim());
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border pb-6">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-foreground flex items-center gap-2">
            <ClipboardList className="w-6 h-6 text-primary" />
            <span>Card Requests</span>
          </h1>
          <p className="text-xs text-muted-foreground mt-1">
            Every prepaid card request submitted to Providus FIP, by request number. Open a request to see the cards issued for it.
          </p>
        </div>
        <Link
          to="/cards/issue"
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-primary-foreground text-xs font-bold shadow-md shadow-primary/20 hover:opacity-90 self-start"
        >
          <PlusCircle className="w-4 h-4" />
          <span>New Card Request</span>
        </Link>
      </div>

      <form onSubmit={applySearch} className="flex items-center gap-2">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-3.5 h-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search by request number"
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-border bg-background text-xs font-mono focus:outline-none focus:ring-1 focus:ring-primary"
          />
        </div>
        <button type="submit" className="px-4 py-2 rounded-xl bg-primary text-primary-foreground text-xs font-bold">
          Search
        </button>
        <button
          type="button"
          onClick={() => refetch()}
          className="p-2 rounded-xl border border-border text-muted-foreground hover:text-foreground"
          title="Refresh"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isFetching ? 'animate-spin' : ''}`} />
        </button>
      </form>

      <div className="neo-card overflow-x-auto">
        <table className="w-full text-left text-xs min-w-[700px]">
          <thead className="bg-muted/90 border-b border-border text-muted-foreground font-semibold uppercase tracking-wider whitespace-nowrap">
            <tr>
              <th className="py-3.5 px-4">Request No</th>
              <th className="py-3.5 px-4">Type</th>
              <th className="py-3.5 px-4">Status</th>
              <th className="py-3.5 px-4">Cards Synced</th>
              <th className="py-3.5 px-4">Created</th>
              <th className="py-3.5 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr><td colSpan={6} className="py-8 text-center text-muted-foreground">Loading card requests...</td></tr>
            ) : data && data.items.length > 0 ? (
              data.items.map((r) => (
                <tr key={r.cardRequestId} className="border-t border-border/50 hover:bg-muted/30">
                  <td className="py-3 px-4 font-mono font-bold text-primary">{r.requestNo}</td>
                  <td className="py-3 px-4">{r.instantQty ? `Instant x${r.instantQty}` : 'Personalized'}</td>
                  <td className="py-3 px-4">{r.status}</td>
                  <td className="py-3 px-4 font-mono">{r.linkedCardCount}</td>
                  <td className="py-3 px-4 text-muted-foreground">{new Date(r.createdAt).toLocaleString()}</td>
                  <td className="py-3 px-4 text-right">
                    <Link
                      to={`/cards?requestNo=${encodeURIComponent(r.requestNo)}`}
                      className="text-primary font-semibold hover:underline"
                    >
                      View cards
                    </Link>
                  </td>
                </tr>
              ))
            ) : (
              <tr><td colSpan={6} className="py-8 text-center text-muted-foreground">No card requests found.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span>Page {page} of {totalPages} ({total} total)</span>
        <div className="flex gap-2">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page <= 1}
            className="px-3 py-1.5 rounded-lg border border-border disabled:opacity-40"
          >
            Previous
          </button>
          <button
            onClick={() => setPage((p) => p + 1)}
            disabled={page >= totalPages}
            className="px-3 py-1.5 rounded-lg border border-border disabled:opacity-40"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
};
