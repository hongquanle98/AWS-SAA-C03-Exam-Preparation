export function parseSolutionsText(fullText) {
  const blocks = new Map();
  const rawBlocks = fullText.split(/-{5,}/);
  for (const raw of rawBlocks) {
    const paragraphs = raw
      .split(/\r?\n\s*\r?\n/)
      .map((p) => p.trim())
      .filter(Boolean);
    if (paragraphs.length === 0) continue;
    const firstLine = paragraphs[0].split(/\r?\n/)[0];
    const idMatch = firstLine.match(/^(\d+)\]/);
    if (!idMatch) continue;
    blocks.set(Number(idMatch[1]), paragraphs);
  }
  return blocks;
}
