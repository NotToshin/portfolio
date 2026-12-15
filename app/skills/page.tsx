import MaskedBlurParagraph from "../../components/MaskedBlurParagraph";
import Heading from "../../components/Heading";
import Chapter from "../../components/Chapter";
export const metadata = { title: "Skills & training" };
const skills = [
  [
    "Development",
    "MongoDB, Express, React, Node.js, TypeScript, Next.js, WordPress",
  ],
  [
    "Tools & design",
    "Git, GitHub, Docker, Postman, Figma, VS Code, MongoDB Atlas, DevTools, Canva",
  ],
  [
    "Leadership",
    "Project management, team building, communication and time management",
  ],
  [
    "Training",
    "MERN diploma at Creative IT Institute · Digital marketing at Dawat IT & Consultancy",
  ],
  ["Languages", "Bengali (native), English (fluent), Japanese (beginner)"],
];
export default function Skills() {
  return (
    <Chapter
      label="03 / Background"
      title="Skills & training"
      next={["/resume", "Résumé"]}
    >
      {skills.map(([name, list], index) => (
        <div className="row" key={name}>
          <Heading>{name}</Heading>
          <MaskedBlurParagraph text={list} delay={0.1 + index * 0.045} />
        </div>
      ))}
    </Chapter>
  );
}
