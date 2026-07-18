import Image from "next/image";

export default function GallerySection({ images }: { images?: string[] }) {
  if (!images || images.length === 0) return null;

  return (
    <section className="max-w-5xl mx-auto px-4 py-8">
      <h2 className="text-xl font-semibold mb-4">Gallery</h2>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {images.map((src, i) => (
          <div key={i} className="relative w-full h-32">
            <Image
              src={src}
              alt={`Gallery image ${i + 1}`}
              fill
              loading="lazy"
              className="object-cover rounded-md"
            />
          </div>
        ))}
      </div>
    </section>
  );
}
