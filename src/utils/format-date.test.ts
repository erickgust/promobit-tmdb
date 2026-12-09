import { describe, expect, it } from "vitest";
import { formatDate } from "./format-date";

describe("formatDate", () => {
  it("formats a release date as DD MMM YYYY in pt-BR", () => {
    expect(formatDate("2026-07-15")).toBe("15 jul 2026");
    expect(formatDate("1999-10-15")).toBe("15 out 1999");
    expect(formatDate("2024-12-31")).toBe("31 dez 2024");
  });

  it("keeps the calendar date regardless of the machine time zone", () => {
    expect(formatDate("2026-01-01")).toBe("01 jan 2026");
  });

  it("returns an empty string for missing or invalid dates", () => {
    expect(formatDate("")).toBe("");
    expect(formatDate("not-a-date")).toBe("");
  });
});
