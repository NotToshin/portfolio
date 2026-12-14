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
      <h1 className="title">Let’s talk.</h1>
      <p className="bodycopy">Have a project or a role in mind?</p>
      <ContactButton />
    </main>
  );
}
