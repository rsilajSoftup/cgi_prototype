export function createClaimReference() {
  const year = new Date().getFullYear();
  const serial = String(Math.floor(10000 + Math.random() * 90000));
  return `HC-${year}-${serial}`;
}

export function formatSubmittedOn(date = new Date()) {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}
