"use client";

import type { TemplateField } from "@/types/template";

interface TemplateFormProps {
  fieldsSchema: TemplateField[];
  data: Record<string, any>;
  onChange: (key: string, value: any) => void;
  /** For Location Page edit screen: fields greyed-out unless overridden */
  overriddenKeys?: Set<string>;
  onToggleOverride?: (key: string) => void;
}

/**
 * Renders an input for every field defined by a Category's Template.
 * Used both on the Category create/edit screen (category-level defaults)
 * and the Location Page edit screen (per-location overrides), so the
 * admin never has to touch a hardcoded per-category form.
 */
export default function TemplateForm({
  fieldsSchema,
  data,
  onChange,
  overriddenKeys,
  onToggleOverride,
}: TemplateFormProps) {
  return (
    <div className="space-y-6">
      {fieldsSchema.map((field) => {
        const isOverridable = !!onToggleOverride;
        const isOverridden = overriddenKeys?.has(field.key) ?? true;

        return (
          <div key={field.key} className="border rounded-lg p-4">
            <div className="flex justify-between items-center mb-2">
              <label className="text-sm font-medium">
                {field.label}
                {field.required && <span className="text-red-500 ml-1">*</span>}
              </label>
              {isOverridable && (
                <label className="flex items-center gap-1 text-xs text-gray-500">
                  <input
                    type="checkbox"
                    checked={isOverridden}
                    onChange={() => onToggleOverride!(field.key)}
                  />
                  Override for this location
                </label>
              )}
            </div>

            <FieldInput
              field={field}
              value={data[field.key]}
              disabled={isOverridable && !isOverridden}
              onChange={(val) => onChange(field.key, val)}
            />
          </div>
        );
      })}
    </div>
  );
}

function FieldInput({
  field,
  value,
  disabled,
  onChange,
}: {
  field: TemplateField;
  value: any;
  disabled?: boolean;
  onChange: (val: any) => void;
}) {
  switch (field.type) {
    case "text":
      return (
        <input
          type="text"
          className="w-full border rounded-md px-3 py-2 text-sm disabled:bg-gray-50"
          value={value ?? ""}
          disabled={disabled}
          onChange={(e) => onChange(e.target.value)}
        />
      );

    case "number":
      return (
        <input
          type="number"
          className="w-full border rounded-md px-3 py-2 text-sm disabled:bg-gray-50"
          value={value ?? ""}
          disabled={disabled}
          onChange={(e) => onChange(Number(e.target.value))}
        />
      );

    case "textarea":
      return (
        <textarea
          className="w-full border rounded-md px-3 py-2 text-sm disabled:bg-gray-50"
          rows={4}
          value={value ?? ""}
          disabled={disabled}
          onChange={(e) => onChange(e.target.value)}
        />
      );

    case "richtext":
      // Swap for a real rich text editor (TipTap / Lexical) when wiring up the UI
      return (
        <textarea
          className="w-full border rounded-md px-3 py-2 text-sm font-mono disabled:bg-gray-50"
          rows={8}
          placeholder="HTML content"
          value={value ?? ""}
          disabled={disabled}
          onChange={(e) => onChange(e.target.value)}
        />
      );

    case "image":
      return (
        <input
          type="text"
          placeholder="Image URL (or wire to S3/R2 uploader)"
          className="w-full border rounded-md px-3 py-2 text-sm disabled:bg-gray-50"
          value={value ?? ""}
          disabled={disabled}
          onChange={(e) => onChange(e.target.value)}
        />
      );

    case "image-repeater":
      return (
        <textarea
          className="w-full border rounded-md px-3 py-2 text-sm font-mono disabled:bg-gray-50"
          rows={3}
          placeholder="One image URL per line"
          value={(value ?? []).join("\n")}
          disabled={disabled}
          onChange={(e) => onChange(e.target.value.split("\n").filter(Boolean))}
        />
      );

    case "repeater":
    case "pricing-table":
    case "faq-repeater":
      return (
        <textarea
          className="w-full border rounded-md px-3 py-2 text-sm font-mono disabled:bg-gray-50"
          rows={6}
          placeholder="JSON array, e.g. [{&quot;question&quot;:&quot;...&quot;,&quot;answer&quot;:&quot;...&quot;}]"
          value={value ? JSON.stringify(value, null, 2) : ""}
          disabled={disabled}
          onChange={(e) => {
            try {
              onChange(JSON.parse(e.target.value));
            } catch {
              // ignore invalid JSON while typing
            }
          }}
        />
      );

    default:
      return null;
  }
}
