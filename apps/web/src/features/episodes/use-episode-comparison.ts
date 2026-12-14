import { useMemo } from 'react';
import { compareEpisodes, unionIds, type EpisodeComparison } from './domain';
import type { Episode } from './episodes.types';
import { useEpisodes } from './use-episodes';
import { useCharacter1, useCharacter2 } from '@/store/selection.store';

export type ComparisonStatus = 'idle' | 'loading' | 'offline' | 'error' | 'success';

export type EpisodeComparisonResult = EpisodeComparison<Episode> & {
  allA: Episode[];
  allB: Episode[];
  bothSelected: boolean;
  status: ComparisonStatus;
  refetch: () => void;
};

type StatusInput = {
  hasCharacter: boolean;
  hasIds: boolean;
  isError: boolean;
  isPending: boolean;
  isPaused: boolean;
};

export function getComparisonStatus({
  hasCharacter,
  hasIds,
  isError,
  isPending,
  isPaused,
}: StatusInput): ComparisonStatus {
  if (!hasCharacter) {
    return 'idle';
  }
  if (!hasIds) {
    return 'success';
  }
  if (isError) {
    return 'error';
  }
  if (isPending) {
    return isPaused ? 'offline' : 'loading';
  }
  return 'success';
}

const NO_EPISODES: number[] = [];

function pick(ids: number[], byId: Map<number, Episode>) {
  return ids.map((id) => byId.get(id)).filter((episode) => episode !== undefined);
}

export function useEpisodeComparison(): EpisodeComparisonResult {
  const character1 = useCharacter1();
  const character2 = useCharacter2();
  const episodesA = character1?.episodeIds ?? NO_EPISODES;
  const episodesB = character2?.episodeIds ?? NO_EPISODES;
  const bothSelected = character1 !== null && character2 !== null;

  const ids = useMemo(() => compareEpisodes(episodesA, episodesB), [episodesA, episodesB]);
  const allIds = useMemo(() => unionIds(episodesA, episodesB), [episodesA, episodesB]);
  const { data, isError, isPending, isPaused, refetch } = useEpisodes(allIds);

  const lists = useMemo(() => {
    const byId = new Map((data ?? []).map((episode) => [episode.id, episode]));
    return {
      allA: pick(unionIds(episodesA, []), byId),
      allB: pick(unionIds(episodesB, []), byId),
      onlyA: pick(ids.onlyA, byId),
      shared: pick(ids.shared, byId),
      onlyB: pick(ids.onlyB, byId),
    };
  }, [data, ids, episodesA, episodesB]);

  const status = getComparisonStatus({
    hasCharacter: character1 !== null || character2 !== null,
    hasIds: allIds.length > 0,
    isError,
    isPending,
    isPaused,
  });

  return { ...lists, bothSelected, status, refetch: () => void refetch() };
}
