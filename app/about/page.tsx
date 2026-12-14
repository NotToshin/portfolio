import ScrollReveal from "../../components/ScrollReveal";
import Heading from "../../components/Heading";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Chapter from "../../components/Chapter";
export const metadata = { title: "About" };
export default function About() {
  return (
    <Chapter
      label="02 / About me"
      title="Hello, I’m Toshin."
      next={["/experience", "Experience"]}
    >
      <ScrollReveal>
        <div className="art-panel portrait">
          <img
            className="pixel"
            src="/people/wink.png"
            alt="Pixel Toshin winking"
          />
        </div>
        <div>
          <Heading>From Dhaka, Bangladesh.</Heading>
          <p className="bodycopy">
            I started in HR and administration, moved into project management
            and now work as Software Team Lead at DIGIWIZ.
          </p>
          <p className="bodycopy">
            I build web applications with the MERN stack and WordPress. I also
            work with hardware and technical infrastructure.
          </p>
          <Link className="pill" href="/skills">
            My skills <ArrowRight size={18} />
          </Link>
        </div>
      </ScrollReveal>
    </Chapter>
  );
}
