import Heading from "../../components/Heading";
import Chapter from "../../components/Chapter";

import { Download, ArrowUpRight } from "lucide-react";
export const metadata = { title: "Résumé" };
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
      <div className="row">
        <Heading href="/experience" icon={<ArrowUpRight />}>
          Work history
        </Heading>
        <p>
          Software Team Lead · DIGIWIZ
          <br />
          Project Manager · Dawat IT &amp; Consultancy
          <br />
          Junior Executive, HR &amp; Admin · Dawat IT &amp; Consultancy
        </p>
      </div>
      <div className="row">
        <Heading>Education</Heading>
        <p>
          HSC · Mirpur College
          <br />
          SSC · Monipur High School
        </p>
      </div>
      <div className="row">
        <Heading href="/skills" icon={<ArrowUpRight />}>
          Skills
        </Heading>
        <p>
          MERN stack, Next.js, TypeScript, Docker, WordPress, GitHub, Figma and
          Postman
        </p>
      </div>
    </Chapter>
  );
}
