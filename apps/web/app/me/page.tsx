import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/current-user";

export default async function MePage() {
  const me = await getCurrentUser();
  if (!me) redirect("/");
  if (!me.isOnboarded) redirect("/onboarding");
  redirect(`/@${me.handle}`);
}
