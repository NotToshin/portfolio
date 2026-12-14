import Heading from "../../components/Heading";
import Chapter from "../../components/Chapter";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { projects } from "./projects";
export const metadata = { title: "Work" };
export default function Work() {
  return (
    <Chapter
      label="01 / Projects"
      title="Selected work"
      next={["/about", "About me"]}
    >
      <div className="grid md:grid-cols-2 gap-x-8 gap-y-12">
        {projects.map((p) => (
          <Link key={p.slug} className="project-card" href={"/work/" + p.slug}>
            <div
              className={
                "art-panel " +
                ([
                  "oikko",
                  "pixel-toshin",
                  "pacific-academy",
                  "mars-constech",
                  "pacific-constech",
                ].includes(p.slug)
                  ? p.slug
                  : "custom-project")
              }
            >
              {p.image ? (
                <img src={"/projects/" + p.image} alt="" />
              ) : p.slug === "pixel-toshin" ? (
                <span className="sprite" />
              ) : (
                <span className="wordmark">{p.name}</span>
              )}
            </div>
            <Heading
              className="flex items-center justify-between"
              icon={<ArrowUpRight />}
            >
              {p.name}
            </Heading>
            <p>{p.category}</p>
          </Link>
        ))}
      </div>
    </Chapter>
  );
}
