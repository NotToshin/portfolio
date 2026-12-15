import MaskedBlurParagraph from "../../components/MaskedBlurParagraph";
import Heading from "../../components/Heading";
import ContactButton from "./ContactButton";
export const metadata = { title: "Contact" };
export default function Contact() {
  return (
    <main className="wrap hello text-center">
      <div className="contact-avatar pixel mx-auto" aria-hidden="true">
        <img
          className="neutral"
          width="154"
          height="154"
          alt=""
          src="/people/head.png"
        />
        <img
          className="smile"
          width="154"
          height="154"
          alt=""
          src="/people/happy.png"
        />
        <svg viewBox="0 0 74 74" shapeRendering="crispEdges">
          <defs>
            <path
              id="glint"
              d="M-1 -6H1V-3H3V-1H6V1H3V3H1V6H-1V3H-3V1H-6V-1H-3V-3H-1Z"
              fill="#fffddd"
              stroke="#ffb323"
            />
          </defs>
          <g transform="translate(26 41)">
            <use href="#glint" />
          </g>
          <g transform="translate(48 41)">
            <use href="#glint" />
          </g>
          <path d="M29 59Q37 63 45 59L41 64H33Z" fill="#762e38" />
          <path d="M32 60H42V62H32Z" fill="white" />
        </svg>
      </div>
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
