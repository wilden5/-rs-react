export type Character = {
  id: number;
  name: string;
  image: string;
  status: string;
  species: string;
};

export type CharacterDetails = Character & {
  gender: string;
  origin: { name: string };
  location: { name: string };
  episode: string[];
};

export type CharacterListResponse = {
  info: { count: number; pages: number; next: string | null; prev: string | null };
  results: Character[];
};

export async function fetchCharacters(
  page: number,
  search: string,
  signal: AbortSignal,
): Promise<CharacterListResponse> {
  let response: Response;

  try {
    response = await fetch(
      `https://rickandmortyapi.com/api/character?page=${page}&name=${encodeURIComponent(search)}`,
      { signal },
    );
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw error;
    }
    throw new Error('Network error', { cause: error });
  }

  const data: CharacterListResponse = await response.json();

  if (!data.results || data.results.length === 0) {
    return { info: { count: 0, pages: 0, next: null, prev: null }, results: [] };
  }

  if (!response.ok) {
    throw new Error('Failed to fetch characters');
  }

  return data;
}

export async function fetchCharacter(id: number, signal: AbortSignal): Promise<CharacterDetails> {
  let response: Response;

  try {
    response = await fetch(`https://rickandmortyapi.com/api/character/${id}`, { signal });
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw error;
    }
    throw new Error('Network error', { cause: error });
  }

  const data: CharacterDetails = await response.json();

  if (!response.ok) {
    throw new Error('Failed to fetch character');
  }

  return data;
}
