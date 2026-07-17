import { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from './useAuth';

export interface Organization {
  id: string;
  name: string;
  owner_id: string;
  plan: 'trial' | 'basic' | 'pro';
  trial_ends_at: string;
  is_active: boolean;
  created_at: string;
}

interface OrgContextType {
  org: Organization | null;
  loading: boolean;
  isTrialExpired: boolean;
  daysLeftInTrial: number;
  refetch: () => Promise<void>;
}

const OrgContext = createContext<OrgContextType | null>(null);

export function OrgProvider({ children }: { children: React.ReactNode }) {
  const { session } = useAuth();
  const [org, setOrg] = useState<Organization | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchOrg = async () => {
    if (!session?.user) {
      setOrg(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    const { data } = await supabase
      .from('organizations')
      .select('*')
      .eq('owner_id', session.user.id)
      .maybeSingle();

    setOrg(data ?? null);
    setLoading(false);
  };

  useEffect(() => {
    fetchOrg();
  }, [session]);

  const trialEnds = org ? new Date(org.trial_ends_at) : null;
  const now = new Date();
  const isTrialExpired = org?.plan === 'trial' && trialEnds ? trialEnds < now : false;
  const daysLeftInTrial = trialEnds
    ? Math.max(0, Math.ceil((trialEnds.getTime() - now.getTime()) / 86400000))
    : 0;

  return (
    <OrgContext.Provider value={{ org, loading, isTrialExpired, daysLeftInTrial, refetch: fetchOrg }}>
      {children}
    </OrgContext.Provider>
  );
}

export function useOrg() {
  const ctx = useContext(OrgContext);
  if (!ctx) throw new Error('useOrg must be used within OrgProvider');
  return ctx;
}
