import { notFound } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import Chapter from "../../../components/Chapter";
import { sites } from "../projects";
type Props = { params: Promise<{ slug: string }> };
export function generateStaticParams() {
  return sites.map(({ slug }) => ({ slug }));
}
async function findSite({ params }: Props) {
  const { slug } = await params;
  return sites.find((p) => p.slug === slug) ?? notFound();
}
export async function generateMetadata(props: Props) {
  const p = await findSite(props);
  return { title: p.name, description: p.copy?.slice(0, 160) };
}
export default async function Project(props: Props) {
  const p = await findSite(props);
  return (
    <Chapter label={p.category} title={p.name} next={["/work", "All work"]}>
      <div className="split">
        <div>
          <p className="bodycopy whitespace-pre-line break-words">{p.copy}</p>
          {p.url && (
            <a
              className="pill"
              href={p.url}
              target="_blank"
              rel="noopener noreferrer"
            >
              Visit website <ArrowUpRight size={18} />
            </a>
          )}
        </div>
        <div
          className={
            "art-panel " +
            (["pacific-academy", "mars-constech", "pacific-constech"].includes(
              p.slug,
            )
              ? p.slug
              : "custom-project")
          }
        >
          {p.image ? (
            <img
              src={"/projects/" + p.image}
              alt={p.alt || p.name + " website"}
            />
          ) : (
            <span className="wordmark">{p.name}</span>
          )}
        </div>
      </div>
      {(p.role || p.year || p.stack || p.outcome) && (
        <dl className="mt-12">
          {[
            ["Role", p.role],
            ["Year", p.year],
            ["Technology", p.stack],
            ["Outcome", p.outcome],
          ].map(
            ([name, value]) =>
              value && (
                <div className="row" key={name}>
                  <dt className="mono">{name}</dt>
                  <dd className="bodycopy whitespace-pre-line break-words">
                    {value}
                  </dd>
                </div>
              ),
          )}
        </dl>
      )}
      {p.slug === "pacific-academy" && (
        <img
          className="mt-14 rounded-xl mx-auto"
          loading="lazy"
          alt="Redesigned Pacific Academy homepage"
          src="/projects/academy-after.png"
        />
      )}
    </Chapter>
  );
}
