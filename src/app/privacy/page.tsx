import type { Metadata } from "next";

import { PrivacyPage } from "@/components/privacy/privacy-page";

export const metadata: Metadata = {
  title: "Privacy information",
};

export default function PrivacyRoute() {
  return <PrivacyPage />;
}
