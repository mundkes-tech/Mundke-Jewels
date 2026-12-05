import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { currentUser } from "@/auth";
import AccountFrame from "@/components/account/AccountFrame";
import { NameForm, PasswordForm } from "@/components/account/ProfileForms";
import { listOwnOrders } from "@/lib/account-orders";
import { dbConnect } from "@/lib/db";
import { User } from "@/models/User";
import { formatOrderDate } from "@/components/account/AccountFrame";
import { pageMetadata } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "My Account",
  description:
    "Your Mundke Jewels account: your name and email, your password and a summary of every order you have placed with the house, all in one private place.",
  path: "/account",
  noindex: true,
});

/**
 * Account overview. proxy.ts already sends signed-out visitors to /login with
 * a real redirect; the session is checked again here on the server.
 */
export default function AccountPage() {
  return (
    <AccountFrame active="overview" title={<>Your <em className="text-maroon">salon</em></>}>
      <Suspense fallback={<OverviewSkeleton />}>
        <Overview />
      </Suspense>
    </AccountFrame>
  );
}

async function Overview() {
  const session = await currentUser();
  if (!session) redirect("/login?callbackUrl=/account");

  await dbConnect();
  const [user, orders] = await Promise.all([
    User.findById(session.id, { name: 1, email: 1, createdAt: 1 }).lean(),
    listOwnOrders(session.id),
  ]);
  if (!user) redirect("/login?callbackUrl=/account");

  const latest = orders[0];

  return (
    <div className="grid gap-16 lg:grid-cols-[1fr_1.15fr] lg:gap-24">
      <div className="flex flex-col gap-12">
        <section aria-labelledby="profile-title">
          <h2 id="profile-title" className="eyebrow text-[0.6rem] text-gold-ink">Profile</h2>
          <dl className="mt-6 divide-y divide-line border-y border-line">
            {[
              ["Name", user.name],
              ["Email", user.email],
              ["Client since", formatOrderDate(user.createdAt.toISOString())],
            ].map(([k, v]) => (
              <div key={k} className="flex flex-col gap-1 py-4 sm:flex-row sm:items-baseline sm:justify-between">
                <dt className="eyebrow text-[0.56rem] text-muted">{k}</dt>
                <dd className="break-all text-[0.95rem] sm:text-right">{v}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section aria-labelledby="orders-title" className="bg-ivory/70 px-7 py-9 md:px-10">
          <h2 id="orders-title" className="eyebrow text-[0.6rem] text-gold-ink">Orders</h2>
          {latest ? (
            <>
              <p className="mt-5 font-serif text-[1.6rem] leading-snug">
                {orders.length} {orders.length === 1 ? "order" : "orders"} with the house
              </p>
              <p className="mt-2 text-sm text-muted">
                Latest: {latest.orderNumber}, {formatOrderDate(latest.createdAt)}
              </p>
            </>
          ) : (
            <p className="mt-5 font-serif text-[1.5rem] leading-snug">Your first piece is waiting.</p>
          )}
          <Link
            href={latest ? "/account/orders" : "/shop"}
            className="eyebrow link-underline mt-7 inline-flex min-h-11 items-center text-[0.62rem] [--underline-color:var(--color-gold)]"
          >
            {latest ? "View your orders" : "Explore the collection"}
          </Link>
        </section>
      </div>

      <div className="flex flex-col gap-16">
        <section aria-labelledby="name-title">
          <h2 id="name-title" className="font-serif text-[1.6rem]">Edit your name</h2>
          <div className="mt-8">
            <NameForm name={user.name} />
          </div>
        </section>
        <div className="hairline" />
        <section aria-labelledby="password-title">
          <h2 id="password-title" className="font-serif text-[1.6rem]">Change password</h2>
          <div className="mt-8">
            <PasswordForm />
          </div>
        </section>
      </div>
    </div>
  );
}

function OverviewSkeleton() {
  return (
    <div aria-busy aria-label="Loading your account" className="grid gap-16 lg:grid-cols-[1fr_1.15fr] lg:gap-24">
      <div className="flex flex-col gap-12">
        <div>
          <div className="h-2.5 w-16 bg-line" />
          <div className="mt-6 h-[11.5rem] animate-pulse border-y border-line bg-ivory/40" />
        </div>
        <div className="h-52 animate-pulse bg-ivory/70" />
      </div>
      <div className="flex flex-col gap-8">
        <div className="h-6 w-48 bg-line" />
        <div className="h-12 animate-pulse border-b border-line" />
        <div className="h-14 w-64 bg-ivory" />
      </div>
    </div>
  );
}
