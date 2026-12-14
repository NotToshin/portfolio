import Chapter from "../../components/Chapter";
import Link from "next/link";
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
        <h2>
          <Link href="/experience">
            Work history <ArrowUpRight />
          </Link>
        </h2>
        <p>
          Software Team Lead · DIGIWIZ
          <br />
          Project Manager · Dawat IT &amp; Consultancy
          <br />
          Junior Executive, HR &amp; Admin · Dawat IT &amp; Consultancy
        </p>
      </div>
      <div className="row">
        <h2>Education</h2>
        <p>
          HSC · Mirpur College
          <br />
          SSC · Monipur High School
        </p>
      </div>
      <div className="row">
        <h2>
          <Link href="/skills">
            Skills <ArrowUpRight />
          </Link>
        </h2>
        <p>
          MERN stack, Next.js, TypeScript, Docker, WordPress, GitHub, Figma and
          Postman
        </p>
      </div>
    </Chapter>
  );
}
