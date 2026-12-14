"use client";
import { ArrowUpRight } from "lucide-react";
export default function ContactButton() {
  return (
    <button
      data-contact
      className="pill"
      onClick={() => {
        window.location.href = ["mailto:contact.toshin", "gmail.com"].join("@");
      }}
    >
      Contact Toshin <ArrowUpRight size={18} />
    </button>
  );
}
