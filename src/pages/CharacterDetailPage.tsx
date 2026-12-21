import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { type CharacterDetails, fetchCharacter } from '../api/rickAndMorty.ts';

export default function CharacterDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [character, setCharacter] = useState<CharacterDetails | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const controller = new AbortController();

    Promise.resolve()
      .then(() => {
        setLoading(true);
        setError('');
        return fetchCharacter(Number(id), controller.signal);
      })
      .then((data) => {
        setCharacter(data);
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === 'AbortError') {
          return;
        }
        setError(err instanceof Error ? err.message : 'Something went wrong');
        setLoading(false);
      });

    return () => {
      controller.abort();
    };
  }, [id]);

  return (
    <div>
      <button type="button" onClick={() => navigate({ pathname: '/', search: location.search })}>
        Close
      </button>
      {loading && <p>Loading...</p>}
      {error && <p role="alert">{error}</p>}

      {!loading && !error && character && (
        <div>
          <img src={character.image} alt={character.name} width={150} height={150} />
          <h2>{character.name}</h2>
          <p>Status: {character.status}</p>
          <p>Species: {character.species}</p>
          <p>Gender: {character.gender}</p>
          <p>Origin: {character.origin.name}</p>
          <p>Location: {character.location.name}</p>
        </div>
      )}
    </div>
  );
}
