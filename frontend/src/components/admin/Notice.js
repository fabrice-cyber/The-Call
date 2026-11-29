'use client';

/** Success / error message shown at the top of an admin page */
export default function Notice({ error, message }) {
  if (error) return <p className="alert alert-error" role="alert">{error}</p>;
  if (message) return <p className="alert alert-success" role="status">{message}</p>;
  return null;
}
