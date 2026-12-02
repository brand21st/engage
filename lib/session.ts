import "server-only";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { authOptions } from "@/lib/auth";
import { db, users, type Plan } from "@/db";

export type CurrentUser = {
  id: string;
  name: string | null;
  email: string;
  image: string | null;
  timezone: string;
  plan: Plan;
};

/** Returns the signed-in user, or redirects to /sign-in. */
export async function requireUser(): Promise<CurrentUser> {
  const session = await getServerSession(authOptions);
  const id = session?.user?.id;
  if (!id) redirect("/sign-in");

  const [user] = await db
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
      image: users.image,
      timezone: users.timezone,
      plan: users.plan,
    })
    .from(users)
    .where(eq(users.id, id))
    .limit(1);

  // Token for a user that no longer exists (e.g. deleted) — send them back to sign in.
  if (!user) redirect("/sign-in");
  return user;
}
