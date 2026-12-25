import { describe, expect, it } from "vitest";
import { nextPinnedScene } from "./bubble";

const scenes = [{ id: "a" }, { id: "b" }];

describe("nextPinnedScene", () => {
  it("cycles none → first → second → none", () => {
    expect(nextPinnedScene(scenes, undefined)).toBe("a");
    expect(nextPinnedScene(scenes, "a")).toBe("b");
    expect(nextPinnedScene(scenes, "b")).toBeUndefined();
  });

  it("recovers from a deleted pinned scene", () => {
    expect(nextPinnedScene(scenes, "gone")).toBe("a");
  });

  it("stays none with no scenes", () => {
    expect(nextPinnedScene([], undefined)).toBeUndefined();
  });
});
