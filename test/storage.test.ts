import { describe, expect, it } from "vitest";
import { DEFAULT_MODEL, MODEL_OPTIONS, withDefaults } from "../src/storage";

describe("withDefaults", () => {
  it("moves a saved model that OpenAI switched off to the default", () => {
    expect(withDefaults({ model: "gpt-4o-mini" }).model).toBe(DEFAULT_MODEL);
    expect(withDefaults({ model: "gpt-5-mini" }).model).toBe(DEFAULT_MODEL);
  });
  it("keeps any other saved model, also a custom one", () => {
    expect(withDefaults({ model: "gpt-6-sol" }).model).toBe("gpt-6-sol");
  });
  it("never offers a model it would replace", () => {
    for (const m of MODEL_OPTIONS) expect(withDefaults({ model: m.id }).model).toBe(m.id);
  });
});
