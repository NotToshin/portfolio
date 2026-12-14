import type { Metadata } from "next";
import "@fontsource-variable/inter";
import "./site.css";
import Shell from "../components/Shell";
export const metadata: Metadata = {
  title: {
    default: "Toshin B. Azad — Software Developer & Entrepreneur",
    template: "%s · Toshin B. Azad",
  },
  description:
    "Software Team Lead at DIGIWIZ in Dhaka, Bangladesh. Explore OIKKO, Pixel Toshin and selected web projects.",
};
const themeScript = `try{var h=+new Intl.DateTimeFormat('en-GB',{hour:'2-digit',hourCycle:'h23',timeZone:'Asia/Dhaka'}).format(new Date());document.documentElement.dataset.theme=h<6||h>=18?'night':'day'}catch{}`;
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <Shell>{children}</Shell>
      </body>
    </html>
  );
}
