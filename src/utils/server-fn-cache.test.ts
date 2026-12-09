import { afterEach, describe, expect, it, vi } from "vitest";
import { getRequestHeader, setResponseHeader } from "@tanstack/react-start/server";
import { cacheServerFnResponse } from "./server-fn-cache";

vi.mock("@tanstack/react-start/server", () => ({
  getRequestHeader: vi.fn(),
  setResponseHeader: vi.fn(),
}));

describe("cacheServerFnResponse", () => {
  afterEach(() => {
    vi.resetAllMocks();
  });

  it("caches a response the browser fetched from a server function", () => {
    vi.mocked(getRequestHeader).mockReturnValue("true");

    cacheServerFnResponse(3600);

    expect(getRequestHeader).toHaveBeenCalledWith("x-tsr-serverfn");
    expect(setResponseHeader).toHaveBeenCalledWith(
      "Netlify-CDN-Cache-Control",
      "public, durable, max-age=3600, stale-while-revalidate=3600",
    );
  });

  it("leaves the page alone when the function runs inside a server render", () => {
    vi.mocked(getRequestHeader).mockReturnValue(undefined);

    cacheServerFnResponse(3600);

    expect(setResponseHeader).not.toHaveBeenCalled();
  });
});
