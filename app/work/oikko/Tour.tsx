"use client";
import MaskedBlurParagraph from "../../../components/MaskedBlurParagraph";
import Heading from "../../../components/Heading";
import WalkTrack, { useWalk } from "../../../components/WalkTrack";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
const stops = [
  [
    "Home",
    "How do individual savings become capital for local businesses? The homepage gives visitors a choice between learning how it works and applying to join.",
  ],
  [
    "About",
    "The About page introduces OIKKO’s mission and the principles behind its approach to collective savings.",
  ],
  [
    "How it works",
    "An illustrated sequence takes readers from registration to their first deposit, then shows how to track progress.",
  ],
  [
    "Resources",
    "The resource library groups common questions by topic, from membership and deposits to risks and reporting.",
  ],
  [
    "Career",
    "Visitors can scan open positions and choose a role to see the details before submitting an application.",
  ],
  [
    "Contact",
    "A short form lets visitors describe what they need. The page also offers other ways to get in touch with the team.",
  ],
];
export default function Tour() {
  const controls = useWalk();
  const { step, walk } = controls;
  const [name, copy] = stops[step];
  return (
    <main className="wrap inner tour">
      <div className="split">
        <div>
          <div className="mono kicker">
            01 / OIKKO &nbsp; + &nbsp; Public website
          </div>
          <div aria-live="polite" key={name} className="route">
            <Heading as="h1" className="title">
              {step ? name : "OIKKO"}
            </Heading>
            <MaskedBlurParagraph
              className="bodycopy"
              text={copy}
              delay={0.12}
            />
          </div>
          <a
            href="https://bdoikko.com"
            target="_blank"
            rel="noopener noreferrer"
            className="pill"
          >
            Visit bdoikko.com <ArrowUpRight size={18} />
          </a>
        </div>
        <div className="art-panel oikko">
          {stops.map(([label], i) => (
            <img
              key={label}
              src={"/projects/" + label.split(" ")[0] + "-hero.png"}
              alt={"OIKKO — " + label}
              aria-hidden={i !== step}
              loading={i === 0 ? "eager" : "lazy"}
            />
          ))}
        </div>
      </div>
      <WalkTrack
        {...controls}
        title="OIKKO"
        labels={stops.map(([label]) => label)}
      />
      <footer className="trail">
        <Link href="/work">
          <ArrowLeft size={18} /> Work
        </Link>
        {step === stops.length - 1 ? (
          <Link data-next-page href="/work/pixel-toshin">
            Pixel Toshin <ArrowRight size={18} />
          </Link>
        ) : (
          <button onClick={() => walk(step + 1)}>
            Walk to {stops[step + 1][0]} <ArrowRight size={18} />
          </button>
        )}
      </footer>
    </main>
  );
}
