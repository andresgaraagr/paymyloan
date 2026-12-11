import type { uiV15 as Es } from "../es/uiV15";

export const uiV15: typeof Es = {
  vault: {
    title: "Vault",
    sub: "Reusable slots. The server doesn't store these slots or their expiry dates yet.",
    slots: [
      { id: "id", name: "ID" },
      { id: "entity", name: "Entity" },
      { id: "track", name: "Track record" },
      { id: "liquidity", name: "Liquidity" },
    ],
    empty: "Empty",
    expires: "Expires",
    stale: "Stale liquidity or an expired document is flagged here once the API sends a date. There is no date today.",
    pendingTitle: "Vault to-dos",
    pending: "All four slots stay empty until the endpoint exists.",
    readiness: "Readiness score",
    readinessEmpty: "—",
    gate: "The pitch gate does not close on this score: the rule is still open and the server doesn't calculate it.",
    vom: "Payment history (VOM) with a signed PDF",
    plaid: "Liquidity via Plaid",
    notBuilt: "Coming soon. The e-sign provider and Plaid aren't connected.",
  },
  crm: {
    title: "Contact file",
    permissions: "Permissions per deal",
    activity: "Activity",
    requests: "Document requests",
    pipeline: "Pipeline",
    empty: "Coming soon. There is no endpoint for the file, permissions, activity, or pipeline.",
  },
  invite: "The invite link on this screen is not a real token yet. No sample lender is saved.",
};
