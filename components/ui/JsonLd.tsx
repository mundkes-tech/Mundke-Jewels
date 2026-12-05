import { jsonLdString } from "@/lib/seo";

/** Structured data for search engines (schema.org), safely serialised. */
export default function JsonLd({ data }: { data: unknown }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(data) }} />;
}
