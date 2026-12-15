import "./studio.css";
import Studio from "../../../components/Studio";
export const metadata = {
  title: "Pixel Toshin",
  description: "Play, explore and dress up your pixel companion.",
};
export default function Playground() {
  return (
    <div className="studio">
      <Studio />
    </div>
  );
}
