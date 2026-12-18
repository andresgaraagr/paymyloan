import type { uiV13 as Es } from "../es/uiV13";

export const uiV13: typeof Es = {
  planChip: "No Current Monthly Cost",
  comingSoon: "Coming soon",
  lendyTitle: "Lendy's checklist",
  lendyItems: [
    "Review the deal before you offer.",
    "Street and name stay hidden until both have signed.",
    "You can offer first and get verified after.",
  ],
  todoTitle: "To do",
  todos: [
    { label: "Lender identity", href: "/lenderDashboard/verification" },
    { label: "Lending Box", href: "/lenderDashboard/preferences" },
    { label: "Entity and ACH bank", href: "/lenderDashboard/entities" },
    { label: "Sign commitment letter", href: "/lenderDashboard/offers-sent" },
    { label: "Calendar", href: "/lenderDashboard/settings#calendar" },
    { label: "Reply to a pitch", href: "/lenderDashboard/browse-deals" },
  ],
  cards: {
    entities: "Lending entities",
    identity: "Lender identity",
    pitched: "Deals pitched",
    borrowers: "Your borrowers",
    payments: "Payments",
    refi: "45-day refi bids",
    docs: "Upload closing and wire docs",
    earn: "Earn 40%",
    week: "This week",
    // The server doesn't send this yet.
    empty: "Coming soon.",
    open: "Open",
  },
  documents: {
    title: "Documents",
    // The list below uses documents the API already returns; otherwise it stays empty.
    sub: "Upload and label loan files.",
    empty: "No documents yet.",
    label: "Label",
    upload: "Choose files",
    save: "Save",
    // The lender portal doesn't have an upload-and-label endpoint yet.
    notSaved: "Coming soon.",
  },
  support: {
    title: "Support",
    askFirst: "Ask Lendy first",
    topic: "Topic",
    topics: ["Offers", "Money in", "Commitment letter", "Something else"],
    body: "What happened",
    submit: "Send ticket",
    // The ticket is not sent: there is no endpoint.
    soon: "Coming soon.",
  },
  faq: {
    title: "Ask Lendy",
    // The AI chat isn't connected.
    sub: "Short answers inside the portal.",
    // The AI chat isn't connected.
    chat: "Coming soon.",
    items: [
      { q: "What do I pay each month?", a: "No Current Monthly Cost." },
      { q: "Can I offer before I'm verified?", a: "Yes. You send the offer, then upload proof of funds and entity documents." },
      { q: "When do I see the borrower's name?", a: "After both of you have signed. Before that you see the deal number." },
    ],
  },
  invite: {
    title: "Invite a borrower",
    email: "Borrower email",
    send: "Send invite",
    // The invite email is not sent: there is no endpoint.
    soon: "Coming soon.",
  },
  settings: {
    invitedTitle: "Invited people",
    // There is no guests endpoint.
    invitedEmpty: "Only the account owner can offer, sign, or change the bank.",
    alertsTitle: "Alerts",
    // These alerts stay in this browser. The server doesn't save them yet.
    alertsNote: "",
    alerts: [
      "Pitches",
      "Money in",
      "Payoff requests",
      "Confirm payoff / paid off",
      "Autopay active",
      "Autopay canceled",
      "Late payment",
      "60-day maturity",
      "Extension request",
      "Sign commitment letter",
      "45-day refi bids",
    ],
    calendar: "Calendar sync",
    // Calendar sync isn't connected.
    calendarSoon: "Coming soon.",
    identity: "Lender identity",
  },
  loans: {
    headsUp: "Heads-up: 60 days or less to maturity.",
    uploadPayoff: "Upload payoff statement",
    confirm: "Confirm payoff received",
    // Confirming payoff doesn't update the loan on the server yet.
    confirmSoon: "Coming soon.",
    extTitle: "Extension request",
    approve: "Approve extension",
    decline: "Decline extension",
    // Approve or decline uses only the commitment-letter terms and isn't saved yet.
    extSoon: "Coming soon.",
    extPlaceholders: "Extension length, fee, and rate: [EXTENSION LENGTH] [EXTENSION FEE] [RATE DURING EXTENSION].",
  },
  payments: {
    byBank: "Grouped by payout bank",
    // The payments API doesn't include the bank, so rows can't be grouped.
    bankMissing: "Coming soon.",
    csv: "Export CSV",
    csvEmpty: "There are no rows to export.",
    tabs: { scheduled: "Scheduled", payoff: "Payoff due", settled: "Settled" },
    // This tab has no data from the server.
    tabEmpty: "Coming soon.",
  },
  contacts: {
    prospects: "Prospects",
    coLenders: "Co-lenders / DSCR",
    prospectNote: "An unsigned prospect shows as a deal number, with no email or phone.",
    // There is no co-lender endpoint.
    coEmpty: "Coming soon.",
    call: "Call",
    eoi: "Request EOI",
    share: "Share deal",
    // Call, request EOI, and share deal aren't connected.
    actionSoon: "Coming soon.",
  },
  messages: {
    anon: "Until both have signed, the thread is the deal number. Phone and email are not shown.",
  },
  notifications: {
    // New types (pitch, money in, payoff, autopay, late, 60 days, extension, sign the letter) show up when the server sends them. None are invented here.
    note: "",
  },
  affiliatesNote: "The 40% / 5% commission applies only to the borrower's {subPrice}/mo plan, not to the profile report or other fees. The math stays on the affiliate dashboard that already exists.",
  // Coming soon when the API doesn't send those fields.
    entitiesNote: "Each entity needs a payout bank and a default signer.",
};
