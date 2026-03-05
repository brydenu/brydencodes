import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Tools",
  description: "Small tools and utilities",
};

export default function ToolsPage(): React.ReactElement {
  return (
    <div className="min-h-screen bg-neutral-950 px-6 py-16">
      <div className="mx-auto max-w-3xl">
        <h1 className="text-2xl font-semibold tracking-tight text-neutral-50">
          Tools
        </h1>
        <p className="mt-2 text-neutral-400">
          Index of small tools and utilities. More coming soon.
        </p>
      </div>
    </div>
  );
}
