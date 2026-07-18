export type FieldType =
  | "text"
  | "textarea"
  | "richtext"
  | "number"
  | "image"
  | "repeater"
  | "faq-repeater"
  | "image-repeater"
  | "pricing-table";

export interface TemplateField {
  key: string;
  label: string;
  type: FieldType;
  required?: boolean;
  fields?: string[]; // sub-field names for repeater types
}

export interface TemplateSection {
  key: string; // e.g. "hero", "pricing", "faq", "gallery"
  label: string;
  order: number;
}

export interface CategoryTemplateData {
  fieldsSchema: TemplateField[];
  sectionsSchema: TemplateSection[];
}

/**
 * Merge category-level default data with a location page's overrides.
 * Location overrides win on a per-key basis; everything else falls
 * back to the category default.
 */
export function mergeTemplateData(
  categoryData: Record<string, unknown>,
  overrideData: Record<string, unknown> | null | undefined
): Record<string, unknown> {
  if (!overrideData) return { ...categoryData };
  return { ...categoryData, ...overrideData };
}

export interface CustomIcon {
  key: string;
  svgCode: string;
}
