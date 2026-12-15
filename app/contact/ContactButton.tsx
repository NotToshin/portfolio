"use client";
import { ArrowUpRight } from "lucide-react";
export default function ContactButton() {
  return (
    <button
      data-contact
      className="pill"
      onClick={() => {
        window.open(
          ["mailto:contact.toshin", "gmail.com"].join("@"),
          "_blank",
          "noopener,noreferrer",
        );
      }}
    >
      Contact Toshin <ArrowUpRight size={18} />
    </button>
  );
}
