import type { Project } from "./projects";

const themes = new Set([
  "oikko",
  "pixel-toshin",
  "pacific-academy",
  "mars-constech",
  "pacific-constech",
]);

export default function ProjectArt({
  project: p,
  decorative = false,
}: {
  project: Project;
  decorative?: boolean;
}) {
  return (
    <div
      className={
        "art-panel " + (themes.has(p.slug) ? p.slug : "custom-project")
      }
      aria-hidden={decorative || undefined}
    >
      {p.image ? (
        <img
          src={"/projects/" + p.image}
          alt={decorative ? "" : p.alt || p.name + " website"}
        />
      ) : p.slug === "pixel-toshin" ? (
        <span className="sprite" />
      ) : (
        <span className="wordmark">{p.name}</span>
      )}
    </div>
  );
}
