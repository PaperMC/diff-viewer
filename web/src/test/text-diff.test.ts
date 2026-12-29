import { parseDiffViewerPatch, PatchLineType } from "#lib/components/diff/text-diff.svelte.ts";
import { parseSinglePatch } from "#lib/patch-utils.ts";
import { describe, expect, test } from "vitest";

function makePatch(fileName: string, body: string): string {
  return `--- a/${fileName}\n+++ b/${fileName}\n${body}\n`;
}

describe("no newline at EOF token highlighting", () => {
  test("does not highlight unchanged preceding token when no-newline marker is added", async () => {
    const patch = parseSinglePatch(
      makePatch("file.txt", "@@ -1,1 +1,1 @@\n-hello\n+hello\n\\ No newline at end of file"),
    );
    const result = await parseDiffViewerPatch(patch, false, undefined, false, true);
    const lines = result.hunks[0].lines;
    const removeLine = lines.find((l) => l.type === PatchLineType.REMOVE)!;
    const addLine = lines.find((l) => l.type === PatchLineType.ADD)!;

    expect(removeLine.content).toHaveLength(1);
    expect(removeLine.content[0].text).toBe("hello");
    expect(removeLine.content[0].classes ?? "").not.toContain("bg-[var(--removed-text-bg)]");

    expect(addLine.content).toHaveLength(2);
    expect(addLine.content[0].text).toBe("hello");
    expect(addLine.content[0].classes ?? "").not.toContain("bg-[var(--inserted-text-bg)]");
    expect(addLine.content[1].iconClass).toBe("octicon--no-entry-16");
    expect(addLine.content[1].classes).toContain("bg-[var(--inserted-text-bg)]");
    expect(addLine.content[1].classes).toContain("rounded-l-sm");
    expect(addLine.content[1].classes).toContain("rounded-r-sm");
    expect(addLine.content[1].classes).toContain("text-red-600");
  });

  test("does not highlight unchanged preceding token when no-newline marker is removed", async () => {
    const patch = parseSinglePatch(
      makePatch("file.txt", "@@ -1,1 +1,1 @@\n-hello\n\\ No newline at end of file\n+hello"),
    );
    const result = await parseDiffViewerPatch(patch, false, undefined, false, true);
    const lines = result.hunks[0].lines;
    const removeLine = lines.find((l) => l.type === PatchLineType.REMOVE)!;
    const addLine = lines.find((l) => l.type === PatchLineType.ADD)!;

    expect(removeLine.content).toHaveLength(2);
    expect(removeLine.content[0].text).toBe("hello");
    expect(removeLine.content[0].classes ?? "").not.toContain("bg-[var(--removed-text-bg)]");
    expect(removeLine.content[1].iconClass).toBe("octicon--no-entry-16");
    expect(removeLine.content[1].classes).toContain("bg-[var(--removed-text-bg)]");
    expect(removeLine.content[1].classes).toContain("rounded-l-sm");
    expect(removeLine.content[1].classes).toContain("rounded-r-sm");
    expect(removeLine.content[1].classes).toContain("text-red-600");

    expect(addLine.content).toHaveLength(1);
    expect(addLine.content[0].text).toBe("hello");
    expect(addLine.content[0].classes ?? "").not.toContain("bg-[var(--inserted-text-bg)]");
  });

  test("does not highlight unchanged no-newline marker when preceding token changes", async () => {
    const patch = parseSinglePatch(
      makePatch("file.txt", "@@ -1,1 +1,1 @@\n-b\n\\ No newline at end of file\n+a\n\\ No newline at end of file"),
    );
    const result = await parseDiffViewerPatch(patch, false, undefined, false, true);
    const lines = result.hunks[0].lines;
    const removeLine = lines.find((l) => l.type === PatchLineType.REMOVE)!;
    const addLine = lines.find((l) => l.type === PatchLineType.ADD)!;

    expect(removeLine.content).toHaveLength(2);
    expect(removeLine.content[0].text).toBe("b");
    expect(removeLine.content[0].classes).toContain("bg-[var(--removed-text-bg)]");
    expect(removeLine.content[1].iconClass).toBe("octicon--no-entry-16");
    expect(removeLine.content[1].classes ?? "").not.toContain("bg-[var(--removed-text-bg)]");
    expect(removeLine.content[1].classes).toContain("text-red-600");

    expect(addLine.content).toHaveLength(2);
    expect(addLine.content[0].text).toBe("a");
    expect(addLine.content[0].classes).toContain("bg-[var(--inserted-text-bg)]");
    expect(addLine.content[1].iconClass).toBe("octicon--no-entry-16");
    expect(addLine.content[1].classes ?? "").not.toContain("bg-[var(--inserted-text-bg)]");
    expect(addLine.content[1].classes).toContain("text-red-600");
  });

  test("highlights both changed token and added no-newline marker together", async () => {
    const patch = parseSinglePatch(makePatch("file.txt", "@@ -1,1 +1,1 @@\n-foo\n+bar\n\\ No newline at end of file"));
    const result = await parseDiffViewerPatch(patch, false, undefined, false, true);
    const lines = result.hunks[0].lines;
    const removeLine = lines.find((l) => l.type === PatchLineType.REMOVE)!;
    const addLine = lines.find((l) => l.type === PatchLineType.ADD)!;

    expect(removeLine.content).toHaveLength(1);
    expect(removeLine.content[0].text).toBe("foo");
    expect(removeLine.content[0].classes).toContain("bg-[var(--removed-text-bg)]");

    expect(addLine.content).toHaveLength(2);
    expect(addLine.content[0].text).toBe("bar");
    expect(addLine.content[0].classes).toContain("bg-[var(--inserted-text-bg)]");
    expect(addLine.content[0].classes).toContain("rounded-l-sm");
    expect(addLine.content[1].iconClass).toBe("octicon--no-entry-16");
    expect(addLine.content[1].classes).toContain("bg-[var(--inserted-text-bg)]");
    expect(addLine.content[1].classes).toContain("rounded-r-sm");
    expect(addLine.content[1].classes).toContain("text-red-600");
  });

  test("works correctly with syntax highlighting enabled", async () => {
    const patch = parseSinglePatch(
      makePatch(
        "example.ts",
        "@@ -1,1 +1,1 @@\n-const value = true\n+const value = true\n\\ No newline at end of file",
      ),
    );
    const result = await parseDiffViewerPatch(patch, true, "github-light", false, true);
    const lines = result.hunks[0].lines;
    const removeLine = lines.find((l) => l.type === PatchLineType.REMOVE)!;
    const addLine = lines.find((l) => l.type === PatchLineType.ADD)!;

    for (const seg of removeLine.content) {
      expect(seg.classes ?? "").not.toContain("bg-[var(--removed-text-bg)]");
    }
    const textSegments = addLine.content.filter((s) => !s.iconClass);
    const iconSegment = addLine.content.find((s) => s.iconClass === "octicon--no-entry-16");
    expect(textSegments.map((s) => s.text).join("")).toBe("const value = true");
    for (const seg of textSegments) {
      expect(seg.classes ?? "").not.toContain("bg-[var(--inserted-text-bg)]");
    }
    expect(iconSegment).toBeDefined();
    expect(iconSegment!.classes).toContain("bg-[var(--inserted-text-bg)]");
    expect(iconSegment!.classes).toContain("text-red-600");
  });

  test("handles plain lines and empty lines with no-newline marker", async () => {
    const patch = parseSinglePatch(makePatch("file.txt", "@@ -0,0 +1,2 @@\n+hello\n+\n\\ No newline at end of file"));
    const result = await parseDiffViewerPatch(patch, false, undefined, false, true);
    const lines = result.hunks[0].lines;
    const addLines = lines.filter((l) => l.type === PatchLineType.ADD);
    expect(addLines).toHaveLength(2);
    const emptyWithMarker = addLines[1];
    expect(emptyWithMarker.lineBreak).toBeFalsy();
    expect(emptyWithMarker.content).toHaveLength(1);
    expect(emptyWithMarker.content[0].iconClass).toBe("octicon--no-entry-16");
    expect(emptyWithMarker.content[0].classes).toBe("text-red-600");
  });
});
