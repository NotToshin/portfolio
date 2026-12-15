export type Project = {
  slug: string;
  name: string;
  category: string;
  image: string;
  photos?: { image: string; label: string; alt: string }[];
  alt?: string;
  copy?: string;
  year?: string;
  role?: string;
  stack?: string;
  outcome?: string;
  url?: string;
  updated?: string;
};
export const path = "public/projects/catalog.json";
export const link = "https://github.com/NotToshin/portfolio";
export const special = (slug: string) =>
  ["oikko", "pixel-toshin"].includes(slug);
export const serialize = (data: Project[]) =>
  JSON.stringify(data, null, 2) + "\n";
export function validate(p: Project) {
  if (
    !p.name.trim() ||
    !p.category.trim() ||
    (!special(p.slug) && !p.copy?.trim())
  )
    return "Add a title, category and project description.";
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(p.slug))
    return "Use lowercase letters, numbers and single hyphens in the project address.";
  if (p.year && !/^\d{4}$/.test(p.year)) return "Enter a four-digit year.";
  if (p.url) {
    try {
      const url = new URL(p.url);
      if (url.protocol !== "https:" || url.username || url.password)
        throw Error();
    } catch {
      return "Enter a complete HTTPS link without credentials.";
    }
  }
  if (
    p.photos?.some(
      (photo) => !photo.image || !photo.label.trim() || !photo.alt.trim(),
    )
  )
    return "Add a label and description to each photo.";
  if (p.image.startsWith("data:") && !p.alt?.trim())
    return "Describe your cover for screen readers.";
}
export async function cover(file: File) {
  if (
    !["image/png", "image/jpeg", "image/webp"].includes(file.type) ||
    file.size > 12 * 1024 * 1024
  )
    throw Error("Choose a PNG, JPG or WebP up to 12 MB.");
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(bitmap.width * scale));
  c.height = Math.max(1, Math.round(bitmap.height * scale));
  c.getContext("2d")!.drawImage(bitmap, 0, 0, c.width, c.height);
  bitmap.close();
  return c.toDataURL("image/webp", 0.88);
}
const api = "https://api.github.com/repos/NotToshin/portfolio/";
export async function publish(
  token: string,
  before: Project[],
  after: Project[],
  title: string,
) {
  async function request(endpoint: string, body?: unknown, method = "POST") {
    const res = await fetch(api + endpoint, {
      method: body ? method : "GET",
      cache: "no-store",
      redirect: "error",
      headers: {
        Authorization: "Bearer " + token,
        Accept: "application/vnd.github+json",
        "Content-Type": "application/json",
      },
      body: body ? JSON.stringify(body) : undefined,
    });
    if (!res.ok)
      throw Error(
        res.status === 401
          ? "GitHub rejected the token. Check its expiry."
          : res.status === 403 || res.status === 404
            ? "Check that your token has Contents read and write access to NotToshin/portfolio."
            : res.status === 409 || res.status === 422
              ? "GitHub refused this update. Refresh and check for a newer revision or branch protection."
              : "GitHub unavailable. Your draft is still on this device.",
      );
    return res.json();
  }
  const base = await request("commits/main");
  const file = await request("contents/" + path + "?ref=" + base.sha);
  const current = JSON.parse(
    new TextDecoder().decode(
      Uint8Array.from(atob(file.content), (x) => x.charCodeAt(0)),
    ),
  );
  if (JSON.stringify(current) !== JSON.stringify(before))
    throw Error(
      "A newer version exists on GitHub. Wait for deployment, then reload and review your local changes.",
    );
  const tree = [];
  const projects = structuredClone(after);
  const uploaded = new Set<string>();
  for (const owner of projects)
    for (const project of [owner, ...(owner.photos ?? [])]) {
      if (!project.image.startsWith("data:")) continue;
      const [mime, content] = project.image.split(",");
      const extension = mime === "data:image/webp;base64" ? "webp" : "png";
      const blob = await request("git/blobs", { encoding: "base64", content });
      project.image =
        owner.slug + "-" + blob.sha.slice(0, 12) + "." + extension;
      if (uploaded.has(project.image)) continue;
      uploaded.add(project.image);
      tree.push({
        path: "public/projects/" + project.image,
        mode: "100644",
        type: "blob",
        sha: blob.sha,
      });
    }
  tree.push({
    path,
    mode: "100644",
    type: "blob",
    content: serialize(projects),
  });
  const next = await request("git/trees", {
    base_tree: base.commit.tree.sha,
    tree,
  });
  const commit = await request("git/commits", {
    message: title,
    tree: next.sha,
    parents: [base.sha],
  });
  await request(
    "git/refs/heads/main",
    { sha: commit.sha, force: false },
    "PATCH",
  );
  return { projects, sha: commit.sha };
}
