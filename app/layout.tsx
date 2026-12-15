import { WardrobeProvider } from "../components/Wardrobe";
import fs from "node:fs";
import type { Metadata } from "next";
import "@fontsource-variable/inter";
import "./site.css";
import "./launch.css";
import Shell from "../components/Shell";
export const metadata: Metadata = {
  title: {
    default: "Toshin B. Azad — Software Developer & Entrepreneur",
    template: "%s · Toshin B. Azad",
  },
  description:
    "Software Team Lead at DIGIWIZ in Dhaka, Bangladesh. Explore OIKKO, Pixel Toshin and selected web projects.",
};
const themeScript = `try{var h=+new Intl.DateTimeFormat('en-GB',{hour:'2-digit',hourCycle:'h23',timeZone:'Asia/Dhaka'}).format(new Date());document.documentElement.dataset.theme=h<6||h>=18?'night':'day'}catch{}
if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
 document.documentElement.dataset.launch='hover';
 setTimeout(function(){
 if(document.documentElement.dataset.launch){
 delete document.documentElement.dataset.launch;
 window.dispatchEvent(new Event('portfolio-ready'));
 }
 },5500);
}`;
export default function Layout({ children }: { children: React.ReactNode }) {
  const root = process.cwd() + "/public/gear/";
  const read = (file: string) =>
    JSON.parse(fs.readFileSync(root + file, "utf8"));
  const items = fs
    .readdirSync(root, { withFileTypes: true })
    .filter((f) => f.isDirectory())
    .map((f) => read(f.name + "/item.json"));
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <WardrobeProvider gear={{ items, ...read("outfits.json") }}>
          <Shell>{children}</Shell>
        </WardrobeProvider>
      </body>
    </html>
  );
}
