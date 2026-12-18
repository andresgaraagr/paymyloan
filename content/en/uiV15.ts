import type { uiV15 as Es } from "../es/uiV15";

export const uiV15: typeof Es = {
  vault: {
    title: "Vault",
    // Previously on screen: "The server doesn't store these slots or their dates yet."
    sub: "Your reusable file: upload once and use it across deals.",
    slots: [
      {
        id: "id",
        name: "Government photo ID",
        stores: "Unexpired driver's license, passport, or other government photo ID. It must remain valid through funding.",
        rule: "Stale on the ID's printed expiration date.",
        optional: false,
      },
      {
        id: "entity",
        name: "Entity docs",
        stores: "Articles or certificate of formation, operating agreement (or bylaws, partnership, or trust), EIN letter, certificate of good standing, and ownership / signing-authority list.",
        rule: "Does not expire. Good standing is refreshed when a new certificate is needed. The operating agreement and articles are stale only if replaced.",
        optional: false,
      },
      {
        id: "track",
        name: "Track record",
        stores: "Experience schedule: property, dates, role, purchase, sale or refi, and whether you were on title. Proof: settlement statements, HUD-1s, or refinance docs.",
        rule: "A missing proof document is incomplete, not stale. Add a row when a project exits.",
        optional: false,
      },
      {
        id: "liquidity",
        name: "Liquidity",
        // Previously on screen: "Plaid is the intended source and isn't connected yet; uploading a PDF is the fallback."
        stores: "Bank statements and balances.",
        // Proposal pending Bossman: mark it stale 30 days after the statement ending date. Not decided yet.
        rule: "",
        optional: false,
      },
      {
        id: "insurance",
        name: "Insurance",
        stores: "Your agent's contact and reusable certificates, such as a contractor's COI or an umbrella policy. Deal-level binders live on the property package.",
        rule: "Stale on the policy expiration date.",
        optional: false,
      },
      {
        id: "bpr",
        name: "Borrower profile report",
        stores: "Optional, $99 one-time. Shared with a lender only after the two-lock gate.",
        rule: "Follows the vendor's report date. No separate freshness window is set.",
        optional: true,
      },
      {
        id: "pfs",
        name: "Personal financial statement / REO list",
        stores: "Assets, other property, and liabilities, when a lender asks for a global picture.",
        rule: "Refresh when the numbers change or when a pull is stale.",
        optional: true,
      },
      {
        id: "lph",
        name: "Loan payment history (Path B)",
        stores: "Signed loan payment history PDF, for a Path B refinance when the loan was funded on PML.",
        rule: "Stale when a new payment posts or a payoff changes.",
        optional: false,
      },
    ],
    upload: {
      drop: "Drag files here or click to select them",
      button: "Upload file",
      anyType: "Any file type",
      remove: "Remove",
      reading: "Loading",
      loaded: "Added",
    },
    dates: {
      id: "Printed expiration date",
      insurance: "Policy expiration date",
      liquidity: "Statement ending date",
    },
    plaidButton: "Connect with Plaid",
    plaidSoon: "Coming soon",
    manualFallback: "If your bank cannot be connected, upload the statement here.",
    track: {
      add: "Add project",
      remove: "Remove project",
      property: "Property",
      dates: "Dates",
      role: "Role",
      deal: "Purchase, sale, or refinance",
      onTitle: "I was on title",
      proof: "Proof: HUD-1, settlement statement, or refinance documents",
      empty: "No projects on the list yet.",
      yes: "Yes",
      no: "No",
    },
    insuranceAgent: {
      name: "Agent name",
      phone: "Phone",
      email: "Email",
    },
    generated: {
      bpr: "This report is not uploaded by hand. It is generated with the $99 one-time payment.",
      lph: "This PDF is not uploaded by hand. It is generated and signed when you mark Ready to refi.",
      soon: "Coming soon",
    },
      requiredGroup: "Required",
    optionalGroup: "Optional",
    details: "See details",
    noPriorExits: "No prior exits",
    status: {
      missing: "Missing",
      valid: "Valid",
      expiring: "Expiring soon",
      expired: "Expired",
      incomplete: "Incomplete",
      soon: "Coming soon",
    },
    readinessRequired: "required",
    readinessOptional: "optional",
    empty: "Empty",
    optional: "Optional",
    ruleLabel: "Validity",
    // Each slot shows its own validity rule from the spec. There are no dates today because the server doesn't store them yet.
    stale: "",
    pendingTitle: "Vault to-dos",
    // Previously on screen: "No data is stored because the endpoint doesn't exist yet, so all of them show as missing; nothing is marked complete."
    pending: "Required vault slots that are missing. Lender document requests appear on this same list.",
    todoMissing: "Missing",
    todoConditional: "Conditional",
    todos: [
      {
        id: "id",
        name: "Government photo ID",
        reason: "Your ID must remain valid through funding.",
        conditional: false,
      },
      {
        id: "entity",
        name: "Entity docs",
        reason: "Lenders ask for the articles, operating agreement, and EIN of the borrowing entity.",
        conditional: false,
      },
      {
        id: "liquidity",
        name: "Liquidity",
        reason: "An underwriter wants to see a current statement or liquidity pull.",
        conditional: false,
      },
      {
        id: "track",
        name: "Track record",
        reason: "Required when you claim completed projects; first-time borrowers can mark the schedule as no prior exits.",
        conditional: true,
      },
    ],
    // The required list for pitching is a proposal pending Bossman and depends on the deal path (purchase or refi).
    todosNote: "",
    readiness: "Readiness",
    readinessEmpty: "—",
    // The server doesn't calculate it yet, so no number is shown.
    readinessNote: "The score is per deal: required items done over total required, with optional items counted separately.",
    // The pitch button is not blocked here: the gate can't be enforced without stored vault data, and the required list is still a proposal.
    gate: "",
    vom: "Loan payment history (Path B) with a signed PDF",
    plaid: "Liquidity via Plaid",
    // The e-sign provider and Plaid aren't connected.
    notBuilt: "Coming soon.",
  },
  crm: {
    title: "Contact file",
    permissions: "Permissions per deal",
    activity: "Activity",
    requests: "Document requests",
    pipeline: "Pipeline",
    // There is no endpoint for the file, permissions, activity, or pipeline.
    empty: "Coming soon.",
    borrowerTitle: "Lender CRM",
    // Empty until the endpoint exists.
    borrowerSub: "Your book of lenders: each contact's file, permissions per deal, activity, document requests, and pipeline.",
  },
  // The invite link on this screen is not a real token yet. No sample lender is saved.
  invite: "",
};
