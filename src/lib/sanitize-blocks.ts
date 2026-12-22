import { sanitizeRichText } from "./sanitize-html";
import type { CaseStudyBlock, PageBlock } from "./validators/blocks";

export function sanitizePageBlocks(blocks: PageBlock[]): PageBlock[] {
  return blocks.map((block) => {
    if (block.type === "rich_text") {
      return {
        ...block,
        data: { ...block.data, html: sanitizeRichText(block.data.html) },
      };
    }
    if (block.type === "custom_block") {
      return {
        ...block,
        data: { ...block.data, bodyHtml: sanitizeRichText(block.data.bodyHtml) },
      };
    }
    return block;
  });
}

export function sanitizeCaseStudyBlocks(blocks: CaseStudyBlock[]): CaseStudyBlock[] {
  return blocks.map((block) => {
    if (block.type === "text") {
      return { ...block, html: sanitizeRichText(block.html) };
    }
    return block;
  });
}
