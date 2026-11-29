import { TrackDetails } from "@/components/claim/track-details";
import { JourneyShell } from "@/components/claim/journey-shell";

export const metadata = {
  title: "Track a claim",
};

export default function TrackPage() {
  return (
    <JourneyShell
      currentStageId="track"
      heading="Track your claim"
      summary="See the current status of your claim and a simple timeline of what happens next."
      showNavigation
    >
      <TrackDetails />
    </JourneyShell>
  );
}
