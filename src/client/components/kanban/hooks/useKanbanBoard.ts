import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { applicationKeys } from '@/lib/queryKeys.ts';
import { fetchUserApplications } from '@/api/application.ts';
import { useBoardStore } from '@/store/boardStore.ts';
import { useAuth } from '@/hooks/useAuth.ts';

/** Loads the board from the server and populates the Zustand store on each fetch. */
export function useKanbanBoard() {
  const setCards = useBoardStore(s => s.setCards);
  const { isAuthenticated } = useAuth();

  const { data, isLoading, isError } = useQuery({
    queryKey: applicationKeys.list(),
    queryFn: fetchUserApplications,
    staleTime: 1000 * 30,
    enabled: isAuthenticated,
  });

  useEffect(() => {
    if (data) setCards(data);
  }, [data, setCards]);

  return { isLoading: isAuthenticated && isLoading, isError };
}
