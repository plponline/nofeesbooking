import Image from "next/image";
import type { TemplateField } from "@/types/template";

interface TemplateSectionsProps {
  fieldsSchema: TemplateField[];
  data: Record<string, any>;
}

/**
 * Renders a Location Page's final merged data (category defaults + overrides)
 * using the ordered field list defined by the Category's Template.
 * Adding a new field type only requires adding a case here — no per-category
 * hardcoded page templates needed anywhere else.
 */
export default function TemplateSections({ fieldsSchema, data }: TemplateSectionsProps) {
  return (
    <>
      {fieldsSchema.map((field) => {
        const value = data[field.key];
        if (value === undefined || value === null || value === "") return null;

        switch (field.type) {
          case "text":
            return (
              <h2 key={field.key} className="text-2xl font-bold mb-3">
                {value}
              </h2>
            );

          case "textarea":
          case "richtext":
            return (
              <div
                key={field.key}
                className="prose max-w-none mb-6"
                dangerouslySetInnerHTML={{ __html: value }}
              />
            );

          case "image":
            return (
              <div key={field.key} className="mb-6 relative w-full h-64">
                <Image
                  src={value}
                  alt={field.label}
                  fill
                  loading="lazy"
                  className="object-cover rounded-lg"
                />
              </div>
            );

          case "repeater":
            return (
              <div key={field.key} className="mb-8">
                <h3 className="text-xl font-semibold mb-3">{field.label}</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                  {(value as Record<string, any>[]).map((item, i) => (
                    <div key={i} className="border rounded-lg p-4">
                      {(field.fields || []).map((subKey) => (
                        <p key={subKey} className="text-sm">
                          {item[subKey]}
                        </p>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            );

          case "pricing-table":
            return (
              <div key={field.key} className="mb-8 overflow-x-auto">
                <h3 className="text-xl font-semibold mb-3">{field.label}</h3>
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="border-b text-left">
                      <th className="py-2">Item</th>
                      <th className="py-2">Price</th>
                      <th className="py-2">Unit</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(value as Record<string, any>[]).map((row, i) => (
                      <tr key={i} className="border-b">
                        <td className="py-2">{row.itemName}</td>
                        <td className="py-2">{row.price}</td>
                        <td className="py-2">{row.unit}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );

          case "faq-repeater":
            return (
              <div key={field.key} className="mb-8">
                <h3 className="text-xl font-semibold mb-3">{field.label}</h3>
                {(value as { question: string; answer: string }[]).map((faq, i) => (
                  <details key={i} className="border-b py-3">
                    <summary className="font-medium cursor-pointer">{faq.question}</summary>
                    <p className="mt-2 text-sm text-gray-600">{faq.answer}</p>
                  </details>
                ))}
              </div>
            );

          case "image-repeater":
            return (
              <div key={field.key} className="mb-8 grid grid-cols-2 sm:grid-cols-4 gap-3">
                {(value as string[]).map((src, i) => (
                  <div key={i} className="relative w-full h-32">
                    <Image
                      src={src}
                      alt={`${field.label} ${i + 1}`}
                      fill
                      loading="lazy"
                      className="object-cover rounded-md"
                    />
                  </div>
                ))}
              </div>
            );

          default:
            return null;
        }
      })}
    </>
  );
}
