import { toCharacter } from './characters.adapter';
import type { ApiCharacter, ApiPage, CharacterStatus, CharactersPage } from './characters.types';
import { API_URL, getJson, HttpError } from '@/shared/lib/http';

export type CharactersQuery = {
  page: number;
  name?: string;
  status?: CharacterStatus;
};

const EMPTY_PAGE: CharactersPage = { characters: [], totalPages: 0, totalCount: 0 };

function buildUrl({ page, name, status }: CharactersQuery) {
  const params = new URLSearchParams({ page: String(page) });
  const trimmed = name?.trim();

  if (trimmed) {
    params.set('name', trimmed);
  }
  if (status) {
    params.set('status', status);
  }

  return `${API_URL}/character?${params.toString()}`;
}

async function getPage(query: CharactersQuery, signal?: AbortSignal): Promise<CharactersPage> {
  try {
    const data = await getJson<ApiPage<ApiCharacter>>(buildUrl(query), signal);

    return {
      characters: data.results.map(toCharacter),
      totalPages: data.info.pages,
      totalCount: data.info.count,
    };
  } catch (error) {
    if (error instanceof HttpError && error.status === 404) {
      return EMPTY_PAGE;
    }

    throw error;
  }
}

export const charactersApi = { getPage };
