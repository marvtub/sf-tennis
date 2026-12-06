import { describe, expect, it } from "vitest";
import { GET as getDocs } from "@/app/docs.md/route";
import { GET as getLlms } from "@/app/llms.txt/route";
import { GET as getLlm } from "@/app/llm.txt/route";
import { GET as getSkill } from "@/app/.well-known/agent-skills/sf-tennis/SKILL.md/route";

describe("published agent availability guidance", () => {
  it.each([
    ["docs.md", getDocs],
    ["llms.txt", getLlms],
    ["llm.txt", getLlm],
    ["skill", getSkill],
  ])("explains metadata and browser availability in %s", async (_name, get) => {
    const text = await get().text();
    expect(text).toContain("slotsPending:true");
    expect(text).toContain("availableSlots");
    expect(text).toMatch(/unknown/);
    expect(text).toContain("sf_tennis_find_slots");
    expect(text).toMatch(/WebMCP-enabled browser/);
    expect(text).toContain("Per-court rec.us failures");
    expect(text).toContain("metadata timestamp");
    expect(text).not.toContain("courts API for slots");
  });
});
