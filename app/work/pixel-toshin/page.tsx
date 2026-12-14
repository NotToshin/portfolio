import fs from "node:fs";
import "./studio.css";
import Studio from "../../../components/Studio";
export const metadata = {
  title: "Pixel Toshin",
  description: "Play, explore and dress up your pixel companion.",
};
export default function Playground() {
  const root = process.cwd() + "/public/gear/";
  const read = (file: string) =>
    JSON.parse(fs.readFileSync(root + file, "utf8"));
  const items = fs
    .readdirSync(root, { withFileTypes: true })
    .filter((f) => f.isDirectory())
    .map((f) => read(f.name + "/item.json"));
  return (
    <div className="studio">
      <Studio items={items} {...read("outfits.json")} />
    </div>
  );
}
