import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Tape } from "../../../components/figma-ui/Tape";
import { getProjects, type Project } from "../../../data/projects";
import type { VinylRoomPreviewData } from "../../../lib/vinyl-preview";
import styles from "./ProjectsSection.module.css";

function ProjectCard({ project, flipped }: { project: Project; flipped: boolean }) {
  const external = project.href.startsWith("https://");

  return (
    <Link
      href={project.href}
      prefetch={false}
      target={external ? "_blank" : undefined}
      rel={external ? "noopener noreferrer" : undefined}
      className={`desk-polaroid ${styles.card}`}
    >
      <Tape
        color={flipped ? "pink" : "yellow"}
        rotation={flipped ? 10 : -8}
        className={styles.tape}
      />
      <div className={styles.shot} data-overlay={project.wallpaper ? true : undefined}>
        {project.wallpaper && (
          <img src={project.wallpaper} alt="" loading="lazy" />
        )}
        <img src={project.cover} alt="" loading="lazy" className={styles.cover} />
        <img src={project.preview} alt="" loading="lazy" className={styles.preview} />
      </div>
      {project.sticker && (
        <img
          className={styles.sticker}
          src={project.sticker}
          alt=""
          width="60"
          height="60"
          loading="lazy"
        />
      )}
      <div className={styles.caption}>
        <h3 className="font-handnote-title">
          <span>{project.title}</span>
          <ArrowUpRight size={20} aria-hidden="true" />
        </h3>
        <span className="font-mono">{project.kind}</span>
      </div>
      <p className="font-handnote">{project.description}</p>
      {external && <span className="sr-only"> (opens in a new tab)</span>}
    </Link>
  );
}

export function ProjectsSection({ vinylPreview }: { vinylPreview: VinylRoomPreviewData }) {
  return (
    <section id="projects" aria-labelledby="projects-title" className={styles.section}>
      <div className={styles.heading}>
        <Tape color="blue" rotation={3} className="-top-3 left-1/2 -ml-12 h-6" />
        <h2 id="projects-title" className="desk-section-badge font-handnote-title">
          Things I&apos;ve Made
        </h2>
        <svg
          viewBox="0 0 60 54"
          fill="none"
          strokeWidth="3.5"
          strokeLinecap="round"
          aria-hidden="true"
        >
          <path d="M6 31 Q14 21 14 13 M16 35 L32 25 M17 43 Q27 40 37 43" stroke="#f39bba" />
          <path d="M38 8 Q39 17 45 16 Q40 17 39 24 Q37 17 31 17 Q38 15 38 8Z" stroke="#eab90c" />
        </svg>
      </div>
      <div className={styles.grid}>
        {getProjects(vinylPreview).map((project, index) => (
          <ProjectCard
            key={project.href}
            project={project}
            flipped={index % 2 === 1}
          />
        ))}
      </div>
    </section>
  );
}
