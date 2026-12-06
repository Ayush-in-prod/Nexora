import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const formatCurrency = (value) => `₹${Number(value || 0).toLocaleString('en-IN')}`;

const WalletWidget = () => {
  const { user, refreshUser } = useAuth();
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    const loadWallet = async () => {
      if (!user) return;
      setIsRefreshing(true);
      await refreshUser?.();
      setIsRefreshing(false);
    };

    loadWallet();
  }, []);

  if (!user) return null;

  return (
    <Link
      to="/payments"
      className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-2 text-xs font-semibold text-emerald-100 transition hover:border-emerald-300/60 hover:bg-emerald-400/20"
      title="Wallet balance"
    >
      <span className="h-2 w-2 rounded-full bg-emerald-300" />
      <span>{isRefreshing ? 'Wallet' : formatCurrency(user.walletBalance)}</span>
    </Link>
  );
};

export default WalletWidget;
