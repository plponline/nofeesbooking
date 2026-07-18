/**
 * Converts a display name into a URL-safe slug.
 * "BTM Layout, Bangalore" -> "btm-layout-bangalore"
 */
export function slugify(input: string): string {
  return input
    .toString()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

/**
 * Parses a bulk-pasted list of locations (one per line, optionally "Name, State")
 * into structured objects ready for DB insertion.
 */
export function parseBulkLocationInput(raw: string) {
  return raw
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [namePart, statePart] = line.split(",").map((s) => s.trim());
      return {
        name: namePart,
        state: statePart || null,
        slug: slugify(namePart + (statePart ? ` ${statePart}` : "")),
      };
    });
}
