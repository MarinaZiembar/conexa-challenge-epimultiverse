export type EpisodeComparison<T> = {
  onlyA: T[];
  shared: T[];
  onlyB: T[];
};

const byNumber = (a: number, b: number) => a - b;

export function compareEpisodes(
  episodesA: number[],
  episodesB: number[],
): EpisodeComparison<number> {
  const setA = new Set(episodesA);
  const setB = new Set(episodesB);

  return {
    onlyA: [...setA].filter((id) => !setB.has(id)).sort(byNumber),
    shared: [...setA].filter((id) => setB.has(id)).sort(byNumber),
    onlyB: [...setB].filter((id) => !setA.has(id)).sort(byNumber),
  };
}

export function unionIds(episodesA: number[], episodesB: number[]): number[] {
  return [...new Set([...episodesA, ...episodesB])].sort(byNumber);
}
