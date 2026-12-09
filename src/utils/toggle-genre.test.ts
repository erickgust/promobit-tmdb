import { describe, expect, it } from "vitest";
import { toggleGenre } from "./toggle-genre";

describe("toggleGenre", () => {
  it("adds a genre to an empty selection", () => {
    expect(toggleGenre([], 28)).toEqual([28]);
  });

  it("keeps the selection sorted when adding", () => {
    expect(toggleGenre([28], 12)).toEqual([12, 28]);
  });

  it("sorts numerically, not as strings", () => {
    expect(toggleGenre([9], 10)).toEqual([9, 10]);
  });

  it("removes a genre that is already selected", () => {
    expect(toggleGenre([12, 28], 28)).toEqual([12]);
  });

  it("does not mutate the input", () => {
    const input = [28];
    toggleGenre(input, 12);
    expect(input).toEqual([28]);
  });
});
