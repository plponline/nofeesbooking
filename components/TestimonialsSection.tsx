import { prisma } from "@/lib/prisma";

/**
 * Placeholder testimonials fetch - wire up to a real Review model
 * once Module 10 (Reviews & Ratings) is built.
 */
export default async function TestimonialsSection({ categorySlug }: { categorySlug: string }) {
  // TODO: replace with real query once Review model exists (Module 10)
  const testimonials: { name: string; text: string; rating: number }[] = [];

  if (testimonials.length === 0) return null;

  return (
    <section className="max-w-5xl mx-auto px-4 py-8">
      <h2 className="text-xl font-semibold mb-4">What our customers say</h2>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {testimonials.map((t, i) => (
          <div key={i} className="border rounded-lg p-4">
            <p className="text-sm text-gray-600 mb-2">"{t.text}"</p>
            <p className="text-sm font-medium">{t.name}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
