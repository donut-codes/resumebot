import { describe, expect, it } from "vitest";
import { coreWork } from "./coreWork";

// A posting's duties, read from its text. Every posting here is made up.

describe("coreWork", () => {
  it("gives the lines under the duties heading, less their bullets, up to the next part", () => {
    const text = "About the role: We run projects.\n\nResponsibilities:\n- Run the weekly planning meeting\n• Own the roadmap\n\nQualifications:\n- Ran a project office for six years";
    expect(coreWork(text)).toEqual({ heading: "Responsibilities", items: ["Run the weekly planning meeting", "Own the roadmap"] });
  });

  it("reads a heading on a line of its own with no colon, and stops at the next part named the same way", () => {
    const text = "What you'll do\nRun the weekly planning meeting.\nOwn the roadmap.\n\nWho you are\nSix years in a project office.";
    expect(coreWork(text)).toEqual({ heading: "What you'll do", items: ["Run the weekly planning meeting.", "Own the roadmap."] });
  });

  it("splits a heading's own line into its duties when they are a run split by semicolons", () => {
    expect(coreWork("Key responsibilities: Run the office; own the budget; hire the team.\nBenefits: Lunch.")).toEqual({
      heading: "Key responsibilities", items: ["Run the office", "own the budget", "hire the team"],
    });
  });

  it("keeps a short duty that is no heading as a duty", () => {
    expect(coreWork("Duties:\nOwn the roadmap\nRun planning\nRequirements:\nSix years")?.items).toEqual(["Own the roadmap", "Run planning"]);
  });

  it("takes no qualification part for the work: what you'll bring is not what you'll do", () => {
    expect(coreWork("What you'll bring:\n- Six years in a project office\n\nBenefits:\n- Lunch")).toBeNull();
  });

  it("is null for a posting with no duties heading, or with nothing under one", () => {
    expect(coreWork("We run projects.\n\nCome and join us.")).toBeNull();
    expect(coreWork("Responsibilities:\n\nQualifications:\n- Six years")).toBeNull();
  });
});
