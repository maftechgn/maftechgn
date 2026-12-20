const paths = [
  // bulle : partir du terrain
  "M6 8h52v36H30L14 58V44H6z",
  // losange plein : rester simple
  "M32 4l28 28-28 28L4 32z",
  // cercle coché : dire la vérité
  "M32 4a28 28 0 1 0 0 56 28 28 0 0 0 0-56zm-4 41L15 32l6-6 7 7 16-16 6 6z",
];

export function ValueIcon({ index }: { index: number }) {
  return (
    <svg width="64" height="64" viewBox="0 0 64 64" aria-hidden="true" fill="currentColor" style={{ marginBottom: 24 }}>
      <path d={paths[index % paths.length]} fillRule="evenodd" />
    </svg>
  );
}
