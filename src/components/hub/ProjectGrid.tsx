"use client";

import { motion } from "framer-motion";
import { ProjectCard } from "@/components/ui/ProjectCard";

export interface ProjectItem {
  title: string;
  description: string;
  href: string;
  size?: "default" | "wide" | "tall";
}

const container = {
  hidden: { opacity: 0 },
  visible: (i: number = 1) => ({
    opacity: 1,
    transition: { staggerChildren: 0.08, delayChildren: i * 0.05 },
  }),
};

const item = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { type: "spring" as const, stiffness: 400, damping: 30 },
  },
};

interface ProjectGridProps {
  projects: ProjectItem[];
}

export function ProjectGrid({ projects }: ProjectGridProps): React.ReactElement {
  return (
    <motion.div
      className="grid auto-rows-fr grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
      variants={container}
      initial="hidden"
      animate="visible"
    >
      {projects.map((project, index) => (
        <motion.div key={`${project.href}-${index}`} variants={item}>
          <ProjectCard
            title={project.title}
            description={project.description}
            href={project.href}
            size={project.size}
          />
        </motion.div>
      ))}
    </motion.div>
  );
}
