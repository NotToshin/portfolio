import Heading from "./Heading";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
export default function Chapter({
  label,
  title,
  children,
  next,
}: {
  label: string;
  title: string;
  children: React.ReactNode;
  next: [string, string];
}) {
  return (
    <main className="wrap inner">
      <div className="mono kicker">{label}</div>
      <Heading as="h1" className="title">
        {title}
      </Heading>
      {children}
      <footer className="trail">
        <Link href="/">Back home</Link>
        <Link data-next-page href={next[0]}>
          {next[1]} <ArrowRight size={18} />
        </Link>
      </footer>
    </main>
  );
}
