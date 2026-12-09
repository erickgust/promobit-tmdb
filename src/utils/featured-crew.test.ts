import { describe, expect, it } from "vitest";
import { selectFeaturedCrew } from "./featured-crew";

describe("selectFeaturedCrew", () => {
  it("orders by the most important role", () => {
    const crew = [
      { id: 1, name: "Chuck Palahniuk", job: "Novel" },
      { id: 2, name: "Art Linson", job: "Producer" },
      { id: 3, name: "James Haygood", job: "Editor" },
      { id: 4, name: "David Fincher", job: "Director" },
      { id: 5, name: "Jim Uhls", job: "Screenplay" },
    ];

    expect(selectFeaturedCrew(crew)).toEqual([
      { id: 4, name: "David Fincher", roles: "Diretor" },
      { id: 5, name: "Jim Uhls", roles: "Roteiro" },
      { id: 1, name: "Chuck Palahniuk", roles: "Romance" },
    ]);
  });

  it("lists one entry per person with roles in priority order", () => {
    const crew = [
      { id: 9, name: "Christopher Nolan", job: "Producer" },
      { id: 9, name: "Christopher Nolan", job: "Screenplay" },
      { id: 9, name: "Christopher Nolan", job: "Director" },
    ];

    expect(selectFeaturedCrew(crew)).toEqual([
      { id: 9, name: "Christopher Nolan", roles: "Diretor, Roteiro" },
    ]);
  });

  it("collapses a job listed twice for one person", () => {
    const crew = [
      { id: 9, name: "N", job: "Writer" },
      { id: 9, name: "N", job: "Writer" },
    ];

    expect(selectFeaturedCrew(crew)).toEqual([{ id: 9, name: "N", roles: "Escritor" }]);
  });

  it("translates all six roles", () => {
    const crew = ["Characters", "Novel", "Story", "Writer", "Screenplay", "Director"].map(
      (job, index) => ({ id: index, name: `P${index}`, job }),
    );

    expect(selectFeaturedCrew(crew).map((member) => member.roles)).toEqual([
      "Diretor",
      "Roteiro",
      "Escritor",
      "História",
      "Romance",
      "Personagens",
    ]);
  });

  it("returns at most 6 people in input order", () => {
    const crew = Array.from({ length: 8 }, (_, index) => ({
      id: index,
      name: `P${index}`,
      job: "Writer",
    }));

    const result = selectFeaturedCrew(crew);

    expect(result).toHaveLength(6);
    expect(result.map((member) => member.id)).toEqual([0, 1, 2, 3, 4, 5]);
  });

  it("keeps TMDB order on ties", () => {
    const crew = [
      { id: 7, name: "A", job: "Screenplay" },
      { id: 3, name: "B", job: "Screenplay" },
    ];

    expect(selectFeaturedCrew(crew).map((member) => member.id)).toEqual([7, 3]);
  });

  it("returns nothing when no featured job exists", () => {
    expect(selectFeaturedCrew([{ id: 1, name: "X", job: "Producer" }])).toEqual([]);
    expect(selectFeaturedCrew([])).toEqual([]);
  });
});
