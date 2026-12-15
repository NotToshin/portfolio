import "@fontsource-variable/inter/index.css";
import "./studio.css";
import { useState, useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import {
  Plus,
  ArrowUpRight,
  ArrowLeft,
  Check,
  CloudUpload,
  Search,
  X,
  ChevronRight,
  ImagePlus,
  Globe,
  LayoutGrid,
  LockKeyhole,
  Trash2,
  FilePenLine,
  ArrowUp,
  Copy,
  RefreshCw,
} from "lucide-react";
import {
  type Project,
  cover,
  publish,
  special,
  validate,
  link,
  path,
  serialize,
} from "./publish";
type Draft = { id: string; p: Project; original?: string; revision?: string };
type Change = { title: string; after: Project[]; keep?: boolean };
const prefix = "toshin-draft:";
function drafts() {
  return Object.keys(localStorage)
    .filter((k) => k.startsWith(prefix))
    .flatMap((k) => {
      try {
        return [JSON.parse(localStorage.getItem(k)!) as Draft];
      } catch {
        return [];
      }
    });
}
const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
const catalog = async () => {
  const res = await fetch("/projects/catalog.json", { cache: "no-store" });
  if (!res.ok) throw Error();
  return res.json() as Promise<Project[]>;
};
function Art({ p, preview }: { p: Project; preview?: string }) {
  const src = p.image
    ? p.image.startsWith("data:")
      ? p.image
      : "/projects/" + p.image
    : p.slug === "pixel-toshin"
      ? "/classic.png"
      : "";
  return (
    <div
      className={
        "art " +
        (p.slug === "pixel-toshin" ? "pixel" : p.slug === "oikko" ? "mint" : "")
      }
    >
      {src ? (
        <img src={preview || src} alt={p.alt || ""} />
      ) : (
        <b>{p.name || "T."}</b>
      )}
    </div>
  );
}
function Studio() {
  const [data, setData] = useState<Project[]>([]),
    [ready, setReady] = useState(false),
    [local, setLocal] = useState<Draft[]>(drafts);
  const [edit, setEdit] = useState<Draft | null>(null),
    [tab, setTab] = useState("All"),
    [query, setQuery] = useState("");
  const [error, setError] = useState(""),
    [note, setNote] = useState(""),
    [busy, setBusy] = useState(false),
    [saved, setSaved] = useState(true);
  const [pendingCovers, setPendingCovers] = useState<Record<string, string>>(
    {},
  );
  const [change, setChange] = useState<Change | null>(null),
    [commit, setCommit] = useState(""),
    [copied, setCopied] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null),
    password = useRef<HTMLInputElement>(null);
  useEffect(() => {
    catalog()
      .then((list) => {
        setData(list);
        setReady(true);
      })
      .catch(() => setError("Could not load projects. Reload to retry."));
  }, []);
  useEffect(() => {
    if (!commit) return;
    const timer = setInterval(async () => {
      try {
        const live = await catalog();
        if (serialize(live) === serialize(data)) {
          setCommit("");
          setPendingCovers({});
          setNote("Deployment complete. Your changes are live.");
        }
      } catch {}
    }, 12000);
    return () => clearInterval(timer);
  }, [commit, data]);
  useEffect(() => {
    if (change) dialog.current?.showModal();
    else dialog.current?.close();
  }, [change]);
  function store(d: Draft) {
    try {
      localStorage.setItem(prefix + d.id, JSON.stringify(d));
      setLocal(drafts());
      setSaved(true);
      return true;
    } catch {
      setError(
        "Device storage is full. Try a smaller image or remove old drafts.",
      );
      return false;
    }
  }
  function open(d: Draft | null) {
    setError("");
    setNote("");
    setEdit(d);
    setSaved(true);
    window.scrollTo(0, 0);
  }
  function update(fields: Partial<Project>) {
    if (!edit) return;
    const next = { ...edit, p: { ...edit.p, ...fields } };
    setError("");
    setEdit(next);
    setSaved(false);
    store(next);
  }
  function remove(id: string) {
    localStorage.removeItem(prefix + id);
    setLocal(drafts());
  }
  const p = edit?.p;
  const photos = p?.photos ?? [];
  const existing = edit && data.find((item) => item.slug === edit.original);
  const custom = !!existing && special(existing.slug);
  function plan(action: "post" | "remove" | "first") {
    if (!p || !edit) return;
    const problem = validate(p);
    if (action === "post" && problem) return setError(problem);
    if (!existing && data.some((item) => item.slug === p.slug))
      return setError("This project address is already in use.");
    if (edit.original && !existing)
      return setError(
        "This published project was removed. Create a new post instead.",
      );
    const next = { ...p, updated: new Date().toISOString() };
    const rest = data.filter((item) => item.slug !== edit.original);
    let after = existing
      ? data.map((item) => (item === existing ? next : item))
      : [next, ...data];
    if (action === "remove") after = rest;
    if (action === "first") after = [next, ...rest];
    if (
      existing &&
      edit.revision &&
      edit.revision !== (existing.updated || "initial")
    )
      return setError(
        "This project changed since your draft was created. Copy your changes, discard the local draft and reopen the current project.",
      );
    if (!store(edit)) return;
    setError("");
    setCopied(false);
    setChange({
      after,
      title:
        (action === "remove"
          ? "Unpublish "
          : existing
            ? "Update "
            : "Publish ") + p.name,
      keep: action === "remove",
    });
  }
  async function send() {
    if (!change || !edit || busy) return;
    setBusy(true);
    setError("");
    try {
      const result = await publish(
        password.current!.value.trim(),
        data,
        change.after,
        change.title,
      );
      if (p?.image.startsWith("data:") && !change.keep) {
        const image = result.projects.find((x) => x.slug === p.slug)?.image;
        if (image) setPendingCovers((prev) => ({ ...prev, [image]: p.image }));
      }
      setCommit(result.sha);
      setData(result.projects);
      if (change.keep) store({ ...edit, original: undefined });
      else remove(edit.id);
      setChange(null);
      open(null);
      setQuery("");
      setTab("All");
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "Publishing failed. Please retry.",
      );
    } finally {
      if (password.current) password.current.value = "";
      setBusy(false);
    }
  }
  const list: Draft[] = !ready
    ? []
    : [
        ...local.filter((d) => !data.some((item) => item.slug === d.original)),
        ...data.map(
          (p) =>
            local.find((d) => d.original === p.slug) ?? {
              id: "live-" + p.slug,
              p,
              original: p.slug,
              revision: p.updated || "initial",
            },
        ),
      ];
  const filtered = list.filter(
    ({ id, p, original }) =>
      (tab === "All" ||
        (tab === "Published" ? !!original : local.some((d) => d.id === id))) &&
      (p.name + " " + p.category + " " + p.slug)
        .toLowerCase()
        .includes(query.toLowerCase()),
  );
  const fields = (
    key: Exclude<keyof Project, "photos">,
    label: string,
    placeholder: string,
    max = 80,
    rows = 0,
  ) => {
    const props = {
      value: p?.[key] || "",
      placeholder,
      maxLength: max,
      onChange: (
        e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
      ) =>
        update({
          [key]: e.target.value,
          ...(key === "name" &&
          !edit?.original &&
          (!p?.slug || p.slug === slugify(p.name))
            ? { slug: slugify(e.target.value) }
            : {}),
        }),
    };
    return (
      <label>
        {label}
        {rows ? (
          <textarea rows={rows} {...props} />
        ) : (
          <input {...props} readOnly={key === "slug" && !!edit?.original} />
        )}
      </label>
    );
  };
  return (
    <>
      <header>
        <div className="bar">
          <a className="brand" href="/studio">
            <img src="/people/head.png" alt="" />
            Toshin <span>/</span> Studio
          </a>
          <form action="/studio" method="post">
            <button className="plain" name="logout" value="yes">
              Sign out
            </button>
          </form>
          <a className="external" href="/work" target="_blank" rel="noopener">
            View portfolio <ArrowUpRight />
          </a>
        </div>
      </header>
      <main>
        {commit && (
          <div role="status" className="banner">
            Saved to GitHub. Waiting for Vercel to deploy.{" "}
            <a href={link + "/commit/" + commit} target="_blank" rel="noopener">
              Check commit ↗
            </a>
          </div>
        )}
        {note && (
          <div role="status" className="banner">
            {note}
          </div>
        )}
        {!edit || !p ? (
          <>
            <div className="heading">
              <div>
                <small>
                  <LayoutGrid /> Portfolio studio
                </small>
                <h1>Projects</h1>
              </div>
              <button
                className="primary"
                disabled={!ready}
                onClick={() =>
                  open({
                    id: crypto.randomUUID(),
                    p: { slug: "", name: "", image: "", category: "" },
                  })
                }
              >
                <Plus /> New project
              </button>
            </div>
            <div className="tools">
              <div className="tabs">
                {["All", "Published", "Drafts"].map((t, i) => (
                  <button
                    key={t}
                    aria-pressed={tab === t}
                    onClick={() => setTab(t)}
                  >
                    {t}
                    <span>{[list.length, data.length, local.length][i]}</span>
                  </button>
                ))}
              </div>
              <label className="search">
                <Search />
                <input
                  type="search"
                  placeholder="Search projects"
                  aria-label="Search projects"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
              </label>
            </div>
            {error && <p role="alert">{error}</p>}
            <section className="library">
              <div className="entry labels">
                <span>Project</span>
                <span>Status</span>
                <span>Page</span>
              </div>
              {filtered.map((d) => {
                const draft = local.some((l) => l.id === d.id);
                return (
                  <button className="entry" key={d.id} onClick={() => open(d)}>
                    <div className="identity">
                      <Art p={d.p} preview={pendingCovers[d.p.image]} />
                      <div>
                        <strong>{d.p.name || "Untitled project"}</strong>
                        <span>{d.p.category || "Uncategorized"}</span>
                      </div>
                    </div>
                    <span className={"state " + (draft ? "draft" : "")}>
                      {draft ? (d.original ? "Edited" : "Draft") : "Published"}
                    </span>
                    <span className="location">/work/{d.p.slug || "…"}</span>
                    <ChevronRight />
                  </button>
                );
              })}
              {!filtered.length && (
                <p className="empty">
                  {ready ? "No matching projects." : "Loading projects…"}
                </p>
              )}
            </section>
            <footer>
              <LockKeyhole /> Drafts stay on this device. Only GitHub writers
              can publish.
            </footer>
          </>
        ) : (
          <>
            <div className="toolbar">
              <button onClick={() => open(null)} disabled={busy}>
                <ArrowLeft /> Projects
              </button>
              <span>
                {saved
                  ? local.some((l) => l.id === edit.id)
                    ? "Saved on device"
                    : "Auto-save on"
                  : "Not saved"}
              </span>
              <button
                disabled={busy}
                className="primary"
                onClick={() => plan("post")}
              >
                <CloudUpload />
                {existing ? "Publish changes" : "Publish"}
              </button>
            </div>
            {!change && error && <div role="alert">{error}</div>}
            <div className="editor">
              <fieldset disabled={busy} className="panel">
                <small>
                  <FilePenLine />
                  {existing ? "Edit project" : "New project"}
                </small>
                <h2>Project details</h2>
                {fields(
                  "name",
                  "Project title",
                  "Give your project a name",
                  65,
                )}
                {fields("slug", "Project address", "my-project", 75)}
                {fields("category", "Category", "Fintech · Web application")}
                {custom ? (
                  <p>
                    This project has a custom interactive page. Changes here
                    update its Work card.
                  </p>
                ) : (
                  <>
                    {fields(
                      "copy",
                      "Description",
                      "What did you build, and why?",
                      3500,
                      6,
                    )}
                    <div className="pair">
                      {fields("role", "Your role", "Software Lead")}
                      {fields("year", "Year", "2026", 4)}
                    </div>
                    {fields(
                      "stack",
                      "Technologies",
                      "Next.js, TypeScript, Figma",
                      240,
                    )}
                    {fields(
                      "outcome",
                      "Outcome",
                      "What changed for users?",
                      1500,
                      4,
                    )}
                    {fields("url", "Live website", "https://example.com", 500)}
                    <hr />
                    <small>Photo tour · Optional</small>
                    <p>
                      Add screenshots in the order you want visitors to see
                      them. Pixel Toshin walks between the steps.
                    </p>
                    {photos.map((photo, i) => {
                      const patch = (fields: Partial<typeof photo>) =>
                        update({
                          photos: photos.map((f, j) =>
                            j === i ? { ...f, ...fields } : f,
                          ),
                        });
                      const move = (by: number) => {
                        const order = photos.slice();
                        order.splice(i, 1);
                        order.splice(i + by, 0, photo);
                        update({ photos: order });
                      };
                      return (
                        <div key={i} className="photo">
                          <img
                            alt={photo.alt}
                            src={
                              photo.image.startsWith("data:")
                                ? photo.image
                                : "/projects/" + photo.image
                            }
                          />
                          <label>
                            Step {i + 1} label
                            <input
                              maxLength={32}
                              value={photo.label}
                              onChange={(e) => patch({ label: e.target.value })}
                            />
                          </label>
                          <label>
                            Photo {i + 1} description
                            <input
                              maxLength={180}
                              value={photo.alt}
                              onChange={(e) => patch({ alt: e.target.value })}
                            />
                          </label>
                          <div className="actions">
                            <button disabled={!i} onClick={() => move(-1)}>
                              Earlier
                            </button>
                            <button
                              disabled={i === photos.length - 1}
                              onClick={() => move(1)}
                            >
                              Later
                            </button>
                            <button
                              className="danger"
                              onClick={() =>
                                update({
                                  photos: photos.filter((_, j) => j !== i),
                                })
                              }
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                      );
                    })}
                    <label className="upload">
                      <ImagePlus />
                      Add photos
                      <input
                        type="file"
                        multiple
                        accept="image/jpeg,image/webp,image/png"
                        onChange={async (e) => {
                          const files = Array.from(e.currentTarget.files ?? []);
                          e.currentTarget.value = "";
                          if (!files.length) return;
                          setBusy(true);
                          try {
                            const next = photos.slice();
                            for (const f of files)
                              next.push({
                                image: await cover(f),
                                alt: "",
                                label: f.name
                                  .replace(/\.[^.]+$/, "")
                                  .replace(/[-_]/g, " ")
                                  .slice(0, 32),
                              });
                            update({ photos: next });
                          } catch {
                            setError(
                              "Choose a valid JPG, PNG or WebP up to 12 MB per photo.",
                            );
                          } finally {
                            setBusy(false);
                          }
                        }}
                      />
                    </label>
                  </>
                )}
                <hr />
                <div className="actions">
                  {local.some((l) => l.id === edit.id) && (
                    <button
                      disabled={busy}
                      className="danger"
                      onClick={() => {
                        if (
                          confirm(
                            "Discard this local draft? Published work will stay unchanged.",
                          )
                        ) {
                          remove(edit.id);
                          open(null);
                        }
                      }}
                    >
                      <Trash2 /> Discard draft
                    </button>
                  )}
                  {existing && !custom && (
                    <button disabled={busy} onClick={() => plan("remove")}>
                      Unpublish
                    </button>
                  )}
                </div>
              </fieldset>
              <aside>
                <section className="panel">
                  <small>
                    <Globe /> Work card preview
                  </small>
                  <Art p={p} preview={pendingCovers[p.image]} />
                  <h3>
                    {p.name || "Untitled project"} <ArrowUpRight />
                  </h3>
                  <p>{p.category || "Category"}</p>
                  <label className="upload">
                    <ImagePlus />
                    Choose cover
                    <input
                      type="file"
                      disabled={busy}
                      accept="image/jpeg,image/webp,image/png"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        e.target.value = "";
                        setBusy(true);
                        try {
                          update({ image: await cover(file) });
                        } catch {
                          setError(
                            "Choose a valid JPG, PNG or WebP up to 12 MB.",
                          );
                        } finally {
                          setBusy(false);
                        }
                      }}
                    />
                  </label>
                  {p.image && (
                    <>
                      {fields(
                        "alt",
                        "Image description",
                        "Describe the cover",
                        180,
                      )}
                      <button
                        className="plain"
                        onClick={() => update({ image: "", alt: "" })}
                      >
                        Remove cover
                      </button>
                    </>
                  )}
                  {existing && (
                    <a
                      className="visit"
                      href={"/work/" + existing.slug}
                      target="_blank"
                      rel="noopener"
                    >
                      Open published page <ArrowUpRight />
                    </a>
                  )}
                  {existing && data[0] !== existing && (
                    <button disabled={busy} onClick={() => plan("first")}>
                      <ArrowUp /> Publish in first position
                    </button>
                  )}
                </section>
              </aside>
            </div>
          </>
        )}
      </main>
      <dialog
        ref={dialog}
        onCancel={(e) => {
          e.preventDefault();
          if (!busy) {
            setChange(null);
            setError("");
          }
        }}
      >
        {change && (
          <>
            <div className="actions">
              <small>
                <LockKeyhole /> Secure publishing
              </small>
              <button
                aria-label="Close"
                disabled={busy}
                onClick={() => {
                  setChange(null);
                  setError("");
                }}
              >
                <X />
              </button>
            </div>
            <h2>{change.title}?</h2>
            <p>
              {change.keep
                ? "Removes this post from Work and keeps a draft on this device. Git history remains public."
                : "This will commit the project to NotToshin/portfolio and start a production deployment."}
            </p>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                send();
              }}
            >
              <label>
                GitHub fine-grained token
                <input
                  required
                  ref={password}
                  autoComplete="off"
                  type="password"
                  placeholder="github_pat_…"
                />
              </label>
              <p>
                Use <b>NotToshin/portfolio</b> only, with <b>Contents</b> read
                and write access. Your token goes directly to GitHub and is
                never saved by Studio.
              </p>
              <a
                href="https://github.com/settings/personal-access-tokens/new?name=Toshin+Studio&contents=write"
                target="_blank"
                rel="noopener noreferrer"
              >
                Create a scoped token <ArrowUpRight />
              </a>
              {error && <div role="alert">{error}</div>}
              <button disabled={busy} className="primary">
                {busy ? (
                  <>
                    <RefreshCw />
                    Saving…
                  </>
                ) : (
                  <>
                    <Check />
                    {change.keep ? "Confirm unpublish" : "Confirm publish"}
                  </>
                )}
              </button>
            </form>
            {!change.after.some(
              (item) =>
                item.image.startsWith("data:") ||
                item.photos?.some((f) => f.image.startsWith("data:")),
            ) && (
              <details>
                <summary>Publish manually with GitHub</summary>
                <p>
                  Copy the updated catalog, replace the file in GitHub’s editor,
                  review the changes and commit to main. Reload Studio after
                  deployment.
                </p>
                <button
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(
                        serialize(change.after),
                      );
                      setCopied(true);
                    } catch {
                      setError("Clipboard permission is required.");
                    }
                  }}
                >
                  <Copy />
                  {copied ? "Copied" : "Copy catalog"}
                </button>{" "}
                <a
                  href={link + "/edit/main/" + path}
                  target="_blank"
                  rel="noopener"
                >
                  Open editor <ArrowUpRight />
                </a>
              </details>
            )}
          </>
        )}
      </dialog>
    </>
  );
}
createRoot(document.getElementById("root")!).render(<Studio />);
