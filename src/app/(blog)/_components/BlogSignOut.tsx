"use client";

import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

export function BlogSignOut(): React.ReactElement {
  const router = useRouter();

  async function signOut(): Promise<void> {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.refresh();
  }

  return (
    <button
      type="button"
      onClick={signOut}
      className="text-sm font-medium text-[var(--blog-muted)] hover:text-[var(--blog-foreground)]"
    >
      Sign out
    </button>
  );
}
