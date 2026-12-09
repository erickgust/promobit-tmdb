export function toggleGenre(selected: Array<number>, id: number): Array<number> {
  if (selected.includes(id)) {
    return selected.filter((item) => item !== id);
  }

  return [...selected, id].sort((a, b) => a - b);
}
