import Image from "next/image";
import { INSTAGRAM_HANDLE, INSTAGRAM_URL } from "@/lib/navigation";
import type { ProductImage } from "@/lib/types";
import FadeIn from "../ui/FadeIn";
import { InstagramIcon } from "../ui/icons";

export default function InstagramGallery({ images }: { images: readonly ProductImage[] }) {
  return (
    <section aria-labelledby="instagram-title" className="py-24 md:py-32">
      <FadeIn className="container-luxe mb-12 flex flex-col items-center text-center md:mb-16">
        <p className="eyebrow text-gold-ink">Follow the Maison</p>
        <h2 id="instagram-title" className="mt-5 text-3xl md:text-[2.75rem]">
          <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" className="link-underline max-md:-my-1 max-md:py-1">
            {INSTAGRAM_HANDLE}
          </a>
        </h2>
      </FadeIn>

      <ul className="grid grid-cols-2 gap-1 sm:grid-cols-3 lg:grid-cols-6">
        {images.map((image, i) => (
          <FadeIn as="li" key={image.src} delay={(i % 6) * 0.08} y={16}>
            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`View on Instagram: ${image.alt}`}
              className="group relative block aspect-square overflow-hidden bg-ivory"
            >
              <Image
                src={image.src}
                alt={image.alt}
                fill
                sizes="(min-width: 1024px) 17vw, (min-width: 640px) 33vw, 50vw"
                placeholder={image.blurDataURL ? "blur" : "empty"}
                blurDataURL={image.blurDataURL}
                className="object-cover transition-transform duration-[1400ms] ease-[var(--ease-luxe)] group-hover:scale-[1.08]"
              />
              <span
                aria-hidden
                className="absolute inset-0 grid place-items-center bg-maroon/0 text-cream opacity-0 transition-all duration-700 group-hover:bg-maroon/45 group-hover:opacity-100"
              >
                <InstagramIcon className="size-7" />
              </span>
            </a>
          </FadeIn>
        ))}
      </ul>
    </section>
  );
}
