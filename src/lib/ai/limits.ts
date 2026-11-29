const DISALLOWED =
  /diagnos|prescribe|prescription for|what illness|do i have|cancer treatment plan|eligible for cover|will (this|my) (be )?(cover|paid)|how much (will|do) i get|compensat|payout|fraud|insurance (agent|employee|handler) here|i am (an? )?(your )?insurer|legal(ly)? required|you must send/i;

export function isDisallowedAssistantTopic(message: string) {
  return DISALLOWED.test(message.trim());
}
