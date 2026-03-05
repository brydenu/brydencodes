"use client";

import { motion } from "framer-motion";
import Link from "next/link";

export interface ProjectCardProps {
  title: string;
  description: string;
  href: string;
  size?: "default" | "wide" | "tall";
}

const sizeClasses: Record<NonNullable<ProjectCardProps["size"]>, string> = {
  default: "col-span-1 row-span-1",
  wide: "col-span-2 row-span-1",
  tall: "col-span-1 row-span-2",
};

export function ProjectCard({
  title,
  description,
  href,
  size = "default",
}: ProjectCardProps): React.ReactElement {
  return (
    <motion.div
      className={sizeClasses[size]}
      whileHover={{ scale: 1.02 }}
      transition={{ type: "spring", stiffness: 400, damping: 25 }}
    >
      <Link
        href={href}
        className="group relative flex h-full min-h-[140px] flex-col rounded-xl border border-border bg-foreground/[0.03] p-5 shadow-none transition-[border-color,background-color,box-shadow] hover:border-foreground/30 hover:bg-foreground/[0.06] hover:shadow-[0_0_24px_-4px_rgba(0,0,0,0.08)] focus:outline-none focus-visible:ring-2 focus-visible:ring-foreground/40 focus-visible:ring-offset-2 focus-visible:ring-offset-background dark:hover:shadow-[0_0_24px_-4px_rgba(255,255,255,0.08)] md:min-h-[160px]"
      >
        <span className="relative">
          <h3 className="text-lg font-medium tracking-tight text-foreground group-hover:text-foreground">
            {title}
          </h3>
          <p className="mt-1.5 line-clamp-2 text-sm text-muted group-hover:text-foreground/80">
            {description}
          </p>
        </span>
      </Link>
    </motion.div>
  );
}
