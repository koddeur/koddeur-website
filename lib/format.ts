export function formatDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");
  return `${year}/${month}/${day}`;
}

// Projects show only the year; the full date stays in the file (sorting, admin).
export function formatYear(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : String(date.getUTCFullYear());
}
