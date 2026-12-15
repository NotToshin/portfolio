import { Download, ArrowUpRight } from "lucide-react";
import Chapter from "../../components/Chapter";
import Heading from "../../components/Heading";
import MaskedBlurParagraph from "../../components/MaskedBlurParagraph";
import { roles } from "../career";

export const metadata = { title: "Résumé" };
const sections = [
  {
    name: "Work history",
    href: "/experience",
    lines: roles.map(({ title, company }) => title + " · " + company),
  },
  {
    name: "Education",
    lines: ["HSC · Mirpur College", "SSC · Monipur High School"],
  },
  {
    name: "Skills",
    href: "/skills",
    lines: [
      "MERN stack, Next.js, TypeScript, Docker, WordPress, GitHub, Figma and Postman",
    ],
  },
];

export default function Resume() {
  return (
    <Chapter
      label="04 / Background"
      title="Résumé"
      next={["/contact", "Contact Toshin"]}
    >
      <a className="pill mb-12" download href="/Toshin-Bin-Azad-CV.pdf">
        Download résumé <Download size={18} />
      </a>
      {sections.map(({ name, href, lines }, index) => (
        <section className="row" key={name}>
          <Heading href={href} icon={href && <ArrowUpRight />}>
            {name}
          </Heading>
          <div className="entries">
            {lines.map((text, i) => (
              <MaskedBlurParagraph
                key={text}
                text={text}
                delay={0.1 + index * 0.06 + i * 0.145}
              />
            ))}
          </div>
        </section>
      ))}
    </Chapter>
  );
}
