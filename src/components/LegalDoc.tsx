import { RichText } from "@payloadcms/richtext-lexical/react";
import type { RichTextValue } from "@/lib/types";

/**
 * Renders rich text from the CMS in one of the site's two long-form styles:
 * "legal" for the client's notices (small uppercase section headings, muted
 * body, orange bullets) and "article" for blog guides (display headings,
 * 17px body, ruled lists). Styles live in globals.css under .rich-*.
 */
export default function LegalDoc({
  content,
  variant = "legal",
}: {
  content?: RichTextValue;
  variant?: "legal" | "article";
}) {
  if (!content) return null;
  return (
    <RichText
      data={content}
      className={variant === "legal" ? "rich-legal mt-8 max-w-3xl" : "rich-article mt-10"}
    />
  );
}
