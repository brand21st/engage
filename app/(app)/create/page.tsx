import { requireUser } from "@/lib/session";
import { SignOutButton } from "@/components/sign-out-button";

// Placeholder landing page after login. The composer replaces this in Plan 1.
export default async function CreatePage() {
  const user = await requireUser();

  return (
    <main className="mx-auto flex min-h-screen max-w-xl flex-col items-center justify-center gap-4 p-6 text-center">
      {user.image && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={user.image} alt="" className="size-16 rounded-full" />
      )}
      <h1 className="text-2xl font-semibold">Signed in as {user.name ?? user.email}</h1>
      <p className="text-sm text-muted-foreground">
        {user.email} · plan: {user.plan} · timezone: {user.timezone}
      </p>
      <SignOutButton />
    </main>
  );
}
