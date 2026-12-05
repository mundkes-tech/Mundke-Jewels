import type { Metadata } from "next";
import PageIntro from "@/components/store/PageIntro";
import WishlistView from "@/components/store/WishlistView";
import { pageMetadata } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Wishlist",
  description:
    "The Mundke Jewels pieces you have saved: hallmarked gold and certified diamonds, ready to move to your bag whenever you are ready to make them yours.",
  path: "/wishlist",
  noindex: true,
});

export default function WishlistPage() {
  return (
    <section className="container-luxe pb-24 pt-[calc(var(--header-h)+2.5rem)] md:pb-32 md:pt-[calc(var(--header-h)+4rem)]">
      <PageIntro
        eyebrow="Wishlist"
        title={
          <>
            Pieces you <em className="text-maroon">adore</em>
          </>
        }
      />
      <WishlistView />
    </section>
  );
}
