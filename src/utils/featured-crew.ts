export type FeaturedCrewMember = {
  id: number;
  name: string;
  roles: string;
};

type CrewEntry = {
  id: number;
  name: string;
  job: string;
};

const featuredJobs = [
  ["Director", "Diretor"],
  ["Screenplay", "Roteiro"],
  ["Writer", "Escritor"],
  ["Story", "História"],
  ["Novel", "Romance"],
  ["Characters", "Personagens"],
] as const;

const maxFeaturedCrew = 6;

export function selectFeaturedCrew(crew: Array<CrewEntry>): Array<FeaturedCrewMember> {
  const people = new Map<number, { name: string; ranks: Set<number> }>();

  for (const { id, name, job } of crew) {
    const rank = featuredJobs.findIndex(([featuredJob]) => featuredJob === job);
    if (rank === -1) {
      continue;
    }
    const person = people.get(id) ?? { name, ranks: new Set<number>() };
    person.ranks.add(rank);
    people.set(id, person);
  }

  return [...people.entries()]
    .map(([id, { name, ranks }]) => ({ id, name, ranks: [...ranks].sort((a, b) => a - b) }))
    .sort((a, b) => a.ranks[0] - b.ranks[0])
    .slice(0, maxFeaturedCrew)
    .map(({ id, name, ranks }) => ({
      id,
      name,
      roles: ranks.map((rank) => featuredJobs[rank][1]).join(", "),
    }));
}
