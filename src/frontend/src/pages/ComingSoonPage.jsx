import { Link, useParams } from 'react-router-dom';

export default function ComingSoonPage({ title, description }) {
  const { id } = useParams();

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'grid',
        placeItems: 'center',
        padding: '24px',
      }}
    >
      <div
        style={{
          maxWidth: '480px',
          width: '100%',
          background: 'var(--surface)',
          border: '1px solid var(--line)',
          borderRadius: '20px',
          padding: '36px',
          textAlign: 'center',
        }}
      >
        <div
          style={{
            fontSize: '11px',
            letterSpacing: '.2em',
            textTransform: 'uppercase',
            color: 'var(--muted)',
            marginBottom: '12px',
          }}
        >
          <span style={{ color: 'var(--accent)' }}>✱</span> React migration in progress
        </div>
        <h1
          style={{
            fontFamily: 'var(--serif)',
            fontStyle: 'italic',
            fontWeight: 600,
            fontSize: '2.1rem',
            lineHeight: 1.1,
            marginBottom: '12px',
          }}
        >
          {title}
        </h1>
        <p style={{ color: 'var(--muted)', fontSize: '14.5px', marginBottom: '24px' }}>
          {description}
          {id ? ` (Session ID: ${id})` : ''}
        </p>
        <Link
          to="/home"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            background: 'var(--ink)',
            color: 'var(--surface)',
            padding: '12px 22px',
            borderRadius: '12px',
            fontWeight: 700,
            fontSize: '12px',
            letterSpacing: '.1em',
            textTransform: 'uppercase',
          }}
        >
          ← Back to Home
        </Link>
      </div>
    </div>
  );
}
