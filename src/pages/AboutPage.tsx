import { Link } from 'react-router';

export function AboutPage() {
  return (
    <section aria-label="About Mini-Shop">
      <h1>About Mini-Shop</h1>
      <p>
        Built by <strong>faratora</strong> for the{' '}
        <a href="https://rs.school" target="_blank" rel="noreferrer">
          RS School React Course
        </a>
        .
      </p>
      <p>
        Theme state is managed via React Context API, while products and cart state live in a
        persisted Zustand store with selective subscriptions.
      </p>
      <Link to="/">Back to products</Link>
    </section>
  );
}
