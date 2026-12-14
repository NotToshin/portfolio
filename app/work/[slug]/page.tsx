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
  return { title: (await findSite(props)).name };
}
export default async function Project(props: Props) {
  const p = await findSite(props);
  return (
    <Chapter label={p.category} title={p.name} next={["/work", "All work"]}>
      <div className="split">
        <div>
          <p className="bodycopy">{p.copy}</p>
          <a
            className="pill"
            href={p.url}
            target="_blank"
            rel="noopener noreferrer"
          >
            Visit website <ArrowUpRight size={18} />
          </a>
        </div>
        <div className={"art-panel " + p.slug}>
          {p.image ? (
            <img src={"/projects/" + p.image} alt={p.name + " website"} />
          ) : (
            <span className="wordmark">
              Pacific
              <br />
              Constech
            </span>
          )}
        </div>
      </div>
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
