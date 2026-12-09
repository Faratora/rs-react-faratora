import { useParams } from 'react-router';

export function CharacterDetailPage() {
  const { id } = useParams();
  return <aside>Character #{id}</aside>;
}
