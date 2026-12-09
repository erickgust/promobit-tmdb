const dateFormatter = new Intl.DateTimeFormat("pt-BR", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

export function formatDate(date: string) {
  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) {
    return "";
  }

  const parts = Object.fromEntries(
    dateFormatter.formatToParts(parsed).map((part) => [part.type, part.value]),
  );

  return `${parts.day} ${parts.month.replace(".", "")} ${parts.year}`;
}
