"use client";
import WalkTrack, { useWalk } from "../../components/WalkTrack";
import type { Project } from "./projects";
export default function PhotoTour({ project: p }: { project: Project }) {
  const controls = useWalk();
  const photos = [
    ...(p.image
      ? [{ image: p.image, label: "Overview", alt: p.alt || p.name }]
      : []),
    ...(p.photos ?? []),
  ];
  const active = photos[controls.step];
  return (
    <section className="photo-tour" aria-label="Project gallery">
      <a
        className="art-panel"
        href={"/projects/" + active.image}
        aria-label={"Open full image of " + active.label}
        target="_blank"
        rel="noopener noreferrer"
      >
        <img
          key={active.image + controls.step}
          src={"/projects/" + active.image}
          alt={active.alt}
        />
      </a>
      <p className="mono mt-4" aria-live="polite">
        {active.label}
      </p>
      {photos.length > 1 && (
        <WalkTrack
          labels={photos.map((f) => f.label)}
          title={p.name}
          {...controls}
        />
      )}
    </section>
  );
}
