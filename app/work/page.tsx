import ProjectArt from "./ProjectArt";
import MaskedBlurParagraph from "../../components/MaskedBlurParagraph";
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
            <ProjectArt project={p} decorative />
            <Heading
              className="flex items-center justify-between"
              icon={<ArrowUpRight />}
            >
              {p.name}
            </Heading>
            <MaskedBlurParagraph text={p.category} delay={0.12} />
          </Link>
        ))}
      </div>
    </Chapter>
  );
}
