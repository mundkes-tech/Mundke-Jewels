import type { Metadata } from "next";
import PageIntro from "@/components/store/PageIntro";
import WishlistView from "@/components/store/WishlistView";

export const metadata: Metadata = {
  title: "Wishlist",
  description: "The Mundke Jewels pieces you have saved, ready to move to your bag whenever you are.",
  robots: { index: false, follow: false },
};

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
