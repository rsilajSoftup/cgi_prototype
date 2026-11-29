import type { Metadata } from "next";

import { HandoverPage } from "@/components/claim/handover-page";

export const metadata: Metadata = {
  title: "Human help",
};

export default function HumanHelpRoute() {
  return <HandoverPage />;
}
