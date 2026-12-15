import catalog from "../../public/projects/catalog.json";

export type Project = {
  slug: string;
  name: string;
  category: string;
  image: string;
  photos?: { image: string; label: string; alt: string }[];
  alt?: string;
  url?: string;
  copy?: string;
  stack?: string;
  year?: string;
  outcome?: string;
  role?: string;
  updated?: string;
};
export const projects: Project[] = catalog;
export const sites = projects.filter(
  (p) => !["oikko", "pixel-toshin"].includes(p.slug),
);
const slugs = new Set<string>();
for (const p of projects) {
  if (
    !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(p.slug) ||
    slugs.has(p.slug) ||
    p.photos?.some(
      (photo) =>
        !photo.label.trim() ||
        !photo.alt.trim() ||
        !/^[\w-]+\.(webp|jpg|png)$/i.test(photo.image),
    ) ||
    !p.name.trim() ||
    !p.category.trim() ||
    (p.image && !/^[\w-]+\.(webp|jpg|png)$/i.test(p.image)) ||
    (p.url && new URL(p.url).protocol !== "https:")
  )
    throw new Error("Invalid project: " + p.slug);
  slugs.add(p.slug);
}
