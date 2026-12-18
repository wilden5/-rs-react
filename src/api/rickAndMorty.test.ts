import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fetchCharacter, fetchCharacters } from './rickAndMorty.ts';

describe('rickAndMorty API', () => {
  const mockFetch = vi.fn();

  beforeEach(() => {
    vi.stubGlobal('fetch', mockFetch);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.clearAllMocks();
  });

  it('should fetch characters with page and search params', async () => {
    const fakeResponse = {
      info: { count: 1, pages: 1, next: null, prev: null },
      results: [{ id: 1, name: 'Rick Sanchez' }],
    };

    mockFetch.mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => fakeResponse,
    });

    const controller = new AbortController();
    const result = await fetchCharacters(2, 'rick', controller.signal);

    expect(mockFetch).toHaveBeenCalledWith(expect.stringContaining('page=2'), {
      signal: controller.signal,
    });
    expect(mockFetch).toHaveBeenCalledWith(expect.stringContaining('name=rick'), {
      signal: controller.signal,
    });
    expect(result).toEqual(fakeResponse);
  });

  it('should return empty list on 404 without throwing', async () => {
    mockFetch.mockResolvedValue({
      ok: false,
      status: 404,
      json: async () => ({ error: 'Nothing' }),
    });

    const controller = new AbortController();
    const result = await fetchCharacters(1, 'unknown', controller.signal);

    expect(result).toEqual({
      info: { count: 0, pages: 0, next: null, prev: null },
      results: [],
    });
  });

  it('should throw an Error on 500 status', async () => {
    mockFetch.mockResolvedValue({
      ok: false,
      status: 500,
    });

    const controller = new AbortController();

    await expect(fetchCharacters(1, '', controller.signal)).rejects.toThrow();
  });

  it('fetches single character details by id', async () => {
    const fakeCharacter = { id: 1, name: 'Rick Sanchez', gender: 'Male' };

    mockFetch.mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => fakeCharacter,
    });

    const controller = new AbortController();
    const result = await fetchCharacter(1, controller.signal);

    expect(mockFetch).toHaveBeenCalledWith(expect.stringContaining('/api/character/1'), {
      signal: controller.signal,
    });
    expect(result).toEqual(fakeCharacter);
  });
});
