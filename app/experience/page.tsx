import { roles } from "../career";
import MaskedBlurParagraph from "../../components/MaskedBlurParagraph";
import Heading from "../../components/Heading";
import Chapter from "../../components/Chapter";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
export const metadata = { title: "Experience" };
export default function Experience() {
  return (
    <Chapter
      label="03 / Career"
      title="Experience"
      next={["/resume", "Résumé"]}
    >
      {roles.map(({ dates, title, company }, index) => (
        <div className="row job" key={dates}>
          <div className="mono">{dates}</div>
          <Heading>{title}</Heading>
          <MaskedBlurParagraph text={company} delay={0.14 + index * 0.055} />
        </div>
      ))}
      <Link className="pill mt-8" href="/skills">
        Skills &amp; training <ArrowRight size={18} />
      </Link>
    </Chapter>
  );
}
