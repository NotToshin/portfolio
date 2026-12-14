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
      <p className="bodycopy">Have a project or a role in mind?</p>
      <ContactButton />
    </main>
  );
}
