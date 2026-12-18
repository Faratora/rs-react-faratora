import { Link } from 'react-router';

export function AboutPage() {
  return (
    <section aria-label="About project">
      <h1>About Character Catalog</h1>
      <p>
        Built by <strong>faratora</strong> as part of the{' '}
        <a href="https://rs.school" target="_blank" rel="noreferrer">
          RS School React Course
        </a>
        .
      </p>
      <p>
        Demonstrates client-side SPA routing, URL-synced pagination and search, and master-detail
        views using React Router and the Rick &amp; Morty API.
      </p>
      <Link to="/characters?page=1">Back to catalog</Link>
    </section>
  );
}
