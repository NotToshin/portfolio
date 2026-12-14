import Heading from "../../components/Heading";
import Chapter from "../../components/Chapter";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
export const metadata = { title: "Experience" };
const roles = [
  ["Oct 2025 – Present", "Software Team Lead", "DIGIWIZ"],
  ["Aug 2024 – Sep 2025", "Project Manager", "Dawat IT & Consultancy"],
  [
    "Dec 2023 – Aug 2024",
    "Junior Executive, HR & Admin",
    "Dawat IT & Consultancy",
  ],
];
export default function Experience() {
  return (
    <Chapter
      label="03 / Career"
      title="Experience"
      next={["/resume", "Résumé"]}
    >
      {roles.map(([when, role, company]) => (
        <div className="row job" key={when}>
          <div className="mono">{when}</div>
          <Heading>{role}</Heading>
          <p>{company}</p>
        </div>
      ))}
      <Link className="pill mt-8" href="/skills">
        Skills &amp; training <ArrowRight size={18} />
      </Link>
    </Chapter>
  );
}
