import { describe, it, expect } from "vitest";
import { parseSolutionsText } from "./parseSolutions.mjs";

describe("parseSolutionsText", () => {
  it("splits blocks on dashes and keys them by leading number", () => {
    const text =
      "1] Question one text\n\nans- The answer\n\nSome explanation.\n-------\n2] Question two text\n\nB. The answer\n\nMore explanation.\n-------\n";
    const result = parseSolutionsText(text);
    expect(result.size).toBe(2);
    expect(result.get(1)[0]).toBe("1] Question one text");
    expect(result.get(1)[1]).toBe("ans- The answer");
    expect(result.get(2)[1]).toBe("B. The answer");
  });

  it("skips blocks with no leading question number", () => {
    const text = "Just some stray text\n-------\n";
    expect(parseSolutionsText(text).size).toBe(0);
  });
});
