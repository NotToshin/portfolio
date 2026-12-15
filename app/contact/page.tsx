import MaskedBlurParagraph from "../../components/MaskedBlurParagraph";
import Heading from "../../components/Heading";
import ContactButton from "./ContactButton";
export const metadata = { title: "Contact" };
export default function Contact() {
  return (
    <main className="wrap hello text-center">
      <img
        alt=""
        className="pixel mx-auto"
        width="154"
        height="154"
        src="/people/happy.png"
      />
      <Heading as="h1" className="title">
        Let’s talk.
      </Heading>
      <MaskedBlurParagraph
        className="bodycopy"
        text="Have a project or a role in mind?"
        delay={0.18}
      />
      <ContactButton />
    </main>
  );
}
