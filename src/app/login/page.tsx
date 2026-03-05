import type { Metadata } from "next";
import Link from "next/link";
import { SecretLoginForm } from "@/components/auth/SecretLoginForm";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to the site",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}): Promise<React.ReactElement> {
  const params = await searchParams;
  const nextUrl = params.next ?? "/v1";
  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center px-4">
      <div className="w-full max-w-sm space-y-8">
        <div>
          <h1 className="text-xl font-semibold text-foreground">Sign in</h1>
          <p className="mt-2 text-sm text-muted">
            Enter the access key. Same login for the whole site.
          </p>
        </div>
        <SecretLoginForm nextUrl={nextUrl} initialError={params.error ?? null} />
        <p className="text-center text-sm text-muted">
          <Link href="/v1" className="hover:text-foreground">
            ← Back to hub
          </Link>
        </p>
      </div>
    </div>
  );
}
