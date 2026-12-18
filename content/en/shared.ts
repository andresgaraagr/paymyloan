import type { shared as Es } from "../es/shared";

export const shared: typeof Es = {
  meta: {
    title: "PayMyLoan.ai — Private loan servicing",
    description: "Private real-estate-secured loans handled in one place: the borrower pays by ACH, the lender sees exactly what was paid and on which property...",
  },

  uiComponents: {
    status: {
      active: "Active",
      archived: "Archived",
      pending: "Pending",
      paid: "Paid",
      late: "Late",
      new: "New"
    },
    dealCard: {
      loanRequest: "Loan request",
      arv: "ARV",
      maxRate: "Max rate",
      rehab: "Rehab",
      ltv: "LTV",
      offers: "offers",
      offer: "offer",
      makeOffer: "Make offer",
      counterOffer: "Counter offer"
    },
    map: {
      loading: "Loading map...",
      errorTitle: "Could not load the map.",
      reload: "Reload page"
    }
  },

  competitive: {
    hero: {
      label: "Competitive Positioning",
      title1: "$80 billion a year.",
      title2: "Still running on spreadsheets.",
      sub: "In 15,000 real estate closings, not one private lender had software built for them. Spreadsheets. Manual payoffs. No vetting. No ACH. PayMyLoan fixes that."
    },
    values: [
      { num: "$80B+", label: "Annual private loan originations", desc: "300,000+ private real estate loans close every year in the U.S. — built by a borrower who has been on both sides." },
      { num: "10,000+", label: "Active private lenders with no software", desc: "Over 10,000 active private money lenders in the U.S. Not one had a system built for them. PML is that system.", highlight: true },
      { num: "0", label: "No Current Monthly Cost", desc: "Lenders have no current monthly cost. Other fees, if any, are the ones named in the Terms." }
    ],
    pain: {
      title: "The problem PML solves",
      before: "Before PayMyLoan",
      after: "With PayMyLoan",
      rows: [
        { b: "Track loans on a spreadsheet — no alerts, no automation", a: "Live loan dashboard — every deal, every payment, every status in one place" },
        { b: "Calculate payoffs manually every time — error-prone, time-consuming", a: "One-click payoff letters with per diem auto-calculated at original contract rate" },
        { b: "Chase borrowers for payments — no automated reminders", a: "ACH pulls on the 1st — automated, Nacha-compliant, with full paper trail" },
        { b: "No standard deal format — every borrower sends different info", a: "Standardized deal submission — LTV check, RentCast ARV auto-fill, complete underwriting package" },
        { b: "No vetting — lend to anyone, find out later", a: "PML Score, payment history, background + credit check, entity verification" },
        { b: "No messaging trail — deals done by text and email", a: "Deal-tied messaging — full conversation thread, file sharing, contact info blocking" },
        { b: "Closing docs in email threads — impossible to find later", a: "Tokenized title upload — docs filed to deal folder automatically at closing" },
        { b: "Find deals by word of mouth only", a: "Deal marketplace — browse verified borrower deals matching your criteria" }
      ]
    },
    comparison: {
      title: "How PayMyLoan compares",
      cols: { pml: "PayMyLoan", alt1: "LenderKit / Peer Lending", alt2: "Generic CRM", alt3: "Spreadsheet" },
      rows: [
        { label: "Built for private RE lending", pml: "yes", c1: "partial", c2: "no", c3: "no" },
        { label: "Free for lenders", pml: "yes", c1: "no", c2: "no", c3: "yes" },
        { label: "ACH automated payments", pml: "yes", c1: "partial", c2: "no", c3: "no" },
        { label: "One-click payoff letters", pml: "yes", c1: "no", c2: "no", c3: "no" },
        { label: "Borrower marketplace / deal flow", pml: "yes", c1: "partial", c2: "no", c3: "no" },
        { label: "Borrower vetting (score + background)", pml: "yes", c1: "no", c2: "no", c3: "no" },
        { label: "2FA security gates (bank changes, login)", pml: "yes", c1: "no", c2: "partial", c3: "no" },
        { label: "Institutional refi marketplace (3.0)", pml: "yes", c1: "no", c2: "no", c3: "no" },
        { label: "Title doc upload automation", pml: "yes", c1: "no", c2: "no", c3: "no" },
        { label: "Mobile-friendly", pml: "yes", c1: "partial", c2: "partial", c3: "no" }
      ]
    },
    mantra: {
      q1: "\"Most investors want a return on their money. The best ones want the return of their money.\"",
      main1: "Stop running your lending business ",
      main2: "on a spreadsheet.",
      q2: "\"Built for Main Street. Finally.\""
    },
    cta: {
      lender: "I'm a lender — get started free",
      borrower: "I'm a borrower"
    }
  },

  founderStory: {
    hero: {
      label: "The Story Behind PayMyLoan.ai",
      title: "Built by a borrower who got tired of watching lenders struggle.",
      sub: "After borrowing close to $100 million from private lenders over a decade in real estate, I noticed something. Every single one of them was running their business the same broken way. So I built the thing they needed — from the borrower's side of the table."
    },
    sections: { s1: "Where this started", s2: "How we built it", s3: "What we built" },
    p1: "I've been borrowing private money for real estate deals for over ten years. Tens of millions of dollars across hundreds of transactions. At some point the number got close to a hundred million dollars borrowed from private lenders across Tennessee and beyond.",
    p2: "And in all that time, across all those deals, I never worked with a single non-institutional lender who had any kind of system for running their lending business.",
    painList: {
      title: "What \"running a private lending business\" actually looked like",
      items: [
        "Excel spreadsheets to track loans, payments, and balances",
        "Checking a bank account to see if a borrower paid this month",
        "Choppy email threads instead of real offers",
        "Back-and-forth emails to collect insurance before closing",
        "No standard way to vet a new borrower — just referrals and gut feeling",
        "Borrowers who had no idea how to pitch a deal in a clear format",
        "No automatic payments set up at closing",
        "No automated emails when payments were due, made, or missed",
        "Digging up settlement statements to remember original terms for a payoff",
        "Commitment letters going out late — or not at all"
      ]
    },
    p3Pre: "I started working with institutional lenders — hard money companies, regional funds — and the difference was night and day. They had systems. They had software. They had underwriting checklists, standardized deal formats, automated payment tracking. ",
    p3Bold: "They had built infrastructure around their lending operations.",
    p4: "Main Street hadn't done that. Nobody was helping the everyday private lender run their business the way institutional lenders run theirs.",
    quote1: {
      text: "\"I asked my attorneys — out of 15,000 closings with private lenders, did a single one of them have any system, process, or software to run their lending operation?\"",
      cite: "— Spencer Shadrach, Founder"
    },
    p5: "The answer was no. Not one.",
    p6: "That was the gap. And I was in a unique position to fill it — because I'd seen both sides. I knew what borrowers needed to communicate clearly. I knew what lenders needed to feel confident and stay organized. And I had the relationships, the deal history, and the team to build the solution.",
    p7: "We started with the basics — the things that caused the most daily friction on both sides.",
    milestones: [
      { title: "The commitment letter problem", desc: "Borrower and lender agree on terms. Then what? Usually a choppy email, a PDF someone built in Word, or nothing at all. We automated it. Offer accepted — commitment letter generated and sent to all parties in seconds." },
      { title: "The payment tracking problem", desc: "Nobody should be checking their bank account to see if they got paid. We built ACH payment tracking that confirms payment the moment it posts — with automatic notifications to both sides. No more uncertainty." },
      { title: "The payoff problem", desc: "Borrower calls, says they're ready to sell. Lender digs up the original note, finds the settlement statement, does the math by hand, emails a number. It takes hours. We brought it down to seconds — exact payoff to the penny, dated PDF, routed directly to title." },
      { title: "The deal pitch problem", desc: "Borrowers know a good deal when they see it. Getting that knowledge onto paper — in a format a lender can evaluate in minutes — is a different skill. We built the Deal Analyzer. Enter the address, and the platform pulls in property details, comps, and rental data automatically. Borrowers can analyze and pitch a deal in minutes, in a standardized format every lender can read the same way." },
      { title: "The marketplace problem", desc: "Every borrower wants more lenders. Every lender wants more quality deals. So we built the Funding Marketplace — a place where borrowers can post vetted deals and lenders across the country can find and fund them. Private lending without borders." },
      { title: "The vetting problem", desc: "I've borrowed close to $100 million from private lenders. Most of them had no idea. No background check. No track record. No credit pull. Just a referral and a handshake. We built the PML Borrower Score — a reputation score built from real payment history, deal history, background checks, and lender reviews. A lender in California can now fund a borrower in Tennessee and know exactly who they're dealing with." }
    ],
    quote2: {
      text: "\"What was needed was a borrower who could look at it from both perspectives — hire a team of developers and build the software that private money lenders never built for themselves.\"",
      cite: "— Spencer Shadrach, Founder"
    },
    solutionList: [
      "Stop running your lending business on spreadsheets",
      "Stop chasing borrower checks and hoping they clear",
      "Stop digging through settlement statements to remember terms",
      "Vet every borrower — credit, background, track record — before you fund",
      "Underwrite every deal in a standardized format built for lender decisions",
      "Automatic payments — ACH scheduled at closing, tracked in real time",
      "Commitment letters generated and sent in seconds",
      "Payoffs calculated to the penny with one click",
      "A marketplace where new capital finds you",
      "Free for lenders. Always."
    ],
    closing1: "This is what private lending looks like when it's built by someone who's been on both sides of the table — and refused to accept that \"spreadsheets and gut feelings\" was good enough.",
    closing2: "PayMyLoan.ai. Built for Main Street. Finally.",
    ctaBand: {
      title: "Ready to run your lending business like a real business?",
      sub: "Free for lenders. Always. Create your account and browse live deals in minutes.",
      btnLight: "See the demo first",
      btnPurple: "Create your lender account"
    }
  },

  contractDetail: { title: "Contract Detail", subtitle: "Full info, parties involved, and payment breakdown.", parties: "Parties Involved", financials: "Financial Terms", breakdownTitle: "Payment History", exportReport: "Export Report (CPA Ready)", labels: { lender: "Lender", borrower: "Borrower", amount: "Total Amount", term: "Term", interest: "Interest", loanType: "Loan Type", downPayment: "Down Payment / Deposit", rent: "Monthly Payment" }, table: { date: "Date", status: "Status", totalOwed: "Total", principal: "Principal", interest: "Interest", escrow: "Escrow", balance: "Remaining Balance" }, paymentStatus: { paid: "Paid", pending: "Pending", late: "Late", partial: "Partial" }, pagination: { prev: "Previous", next: "Next", page: "Page", of: "of" }, back: "Back to contracts", loading: "Loading contract details...", errorNotFound: "Contract not found.", errorAuth: "You don't have permission to view this contract.", errorFetch: "Failed to load contract", errorNetwork: "Unknown network error", months: "months", noTerms: "No terms", emptyPayments: "No payments recorded for this contract.", generateReportAlert: "Generating CSV/PDF report for CPA...", lenderFallback: "Lending Company", borrowerFallback: "Borrower", },

  errors: { code500: "Internal Error", title500: "Oops! Something went wrong", message500: "It looks like something went wrong on our end. We are working on improving our users' experience. Please try again.", tryAgain: "Try again", code404: "Error 404", title404: "Page not found", message404: "We couldn't find the page you are looking for. The link might be incorrect, or the page may no longer exist.", goHome: "Go to homepage", goBack: "Go back" },

  marketplace: { 
    back: "Back to dashboard", 
    title: "Browse Deals", 
    subtitle: "Browse public loan requests looking for funding in your area.", 
    filters: { all: "All", bridge: "Bridge", slowFlip: "Slow flip", new: "New" },
    mapView: "Map view",
    listView: "List view",
    table: { address: "Property (City, State)", amount: "Requested Amount", term: "Term", borrowerScore: "PML Rating", action: "View Deal", closingDate: "Closing Date (Est.)" }, 
    empty: "No public deals available at the moment.", 
    loading: "Loading deals...", 
    errorAuth: "Invalid or expired session.", 
    errorFetch: "Error fetching deals", 
    errorNetwork: "Unknown network error", 
    dealDetails: { title: "Deal Details", back: "Back to browse", overview: "Deal Overview", propertyDetails: "Property Details", borrowerProfile: "Borrower Profile", fundDeal: "Contact / Send Offer", arv: "Estimated Value (ARV)", rehab: "Rehab Budget", aiComps: "Comparables (RentCast API)", verifiedInvestor: "Verified Investor", identityConfirmed: "Identity confirmed", pmlRating: "PML Rating", history: "Track Record", fundingVerification: "Funding Verification", completed: "Completed", dealsCompleted: "deals completed", months: "months", postedAgo: "Posted {days} days ago", loanTypeStr: "Bridge loan", identityShielded: "Identity shielded", shieldNote: "Face, name, and street address stay hidden until both parties have signed.", score: "Score", goodStanding: "Good Standing", memberSince: "Member since", identityVerified: "Identity verified", stats: { propsOwned: "Properties Owned", activePurchases: "Active Purchases/Yr", currentLoans: "Current Loans on PML", totalBorrowed: "Total Borrowed on PML", onTime: "On-Time Payments", dealsClosed: "Deals Closed on PML" }, dealDocs: "Deal docs:", docPurchase: "Purchase contract", docTitleMiss: "Title info missing", docInsMiss: "Insurance missing", unlockBar: "Submit an offer to unlock full identity.", unlockSub: "Name, face, entity, and contact visible after borrower accepts.", requestDocs: "Request docs", dealNumbers: "Deal Numbers", loanRequested: "Loan Requested", rateTerm: "Rate / Term", ltvLabel: "Loan-to-Value", ltvCap: "within 75% cap", purchasePrice: "Purchase Price", rehabBudget: "Rehab Budget", allInCost: "All-In Cost", profitArv: "Profit at ARV", titleCompany: "Title Company", insuranceCo: "Insurance Co.", mapTitle: "Property Location + Comps", mapSubj: "Subject Property", mapSales: "Sales Comps", mapRental: "Rental Comps", salesComps: "Sales Comps", rentalComps: "Rental Comps", sold: "Sold", activeListing: "Active listing", leased: "Leased", submitOffer: "Submit an Offer", formLoanAmount: "Loan Amount", formRate: "Interest Rate (%)", formTerm: "Term", formPoints: "Points", formDraw: "Draw Structure", formDrawFull: "Full at close", formDraws: "Draws", formMsg: "Message to borrower (optional)", formMsgPh: "Introduce yourself or note any conditions...", calcMoInt: "Monthly payment", calcTotalInt: "Total interest earned", btnSubmit: "Submit offer", btnDraft: "Save as draft", offerNote: "Submitting an offer unlocks the borrower's full identity and opens the messaging channel for this deal. The borrower will not see your contact info until they accept." } 
  },

  affiliates: {
    title: "Affiliate program",
    subtitle: "Earn 25% of everything PML collects from borrowers you refer — at closing and every month.",
    metrics: {
      totalEarned: "Total earned",
      earnedSub: "+$250 this month",
      activeRef: "Active referrals",
      refSub: "2 funded deals",
      monthlyRes: "Monthly residual",
      resSub: "Recurring every mo",
      nextPayout: "Next payout",
      payoutSub: "$91.16 pending"
    },
    link: {
      title: "Your referral link",
      sub: "Share this link. Anyone who signs up and posts a deal earns you a commission — no limit.",
      copyBtn: "Copy link",
      copied: "Copied!",
      hint: "Promo code: {code} — borrower gets first month free, you earn 25% from month 2 onward."
    },
    how: {
      title: "How it works",
      sub: "Simple three-step process. No application required.",
      steps: [
        { title: "Share your link", desc: "Send to real estate investors, Sub2 communities, Slow Flip groups, or anyone looking for private money." },
        { title: "They post a deal", desc: "When they sign up via your link and fund a loan, you earn $250 at closing on every $100K borrowed." },
        { title: "Collect monthly", desc: "You earn $45.58/mo residual per $100K for the life of the loan. Paid out the 1st of every month." }
      ]
    },
    table: {
      title: "Earnings breakdown",
      sub: "On a $100K bridge loan — your 25% share of PML's fees.",
      col1: "Fee type", col2: "PML collects", col3: "Your 25% share", col4: "When paid",
      rows: [
        ["Origination point (1%)", "$1,000", "$250.00", "At closing"],
        ["Monthly servicing fee", "$83.33 / mo", "$20.83 / mo", "Monthly"],
        ["Membership subscription", "$99.00 / mo", "$24.75 / mo", "Monthly"]
      ],
      totalRow: "Total monthly residual",
      totalYear: "12-month total per $100K"
    }
  },

  affiliateDashboard: {
    title: "Affiliate Dashboard",
    subtitle: "Track your referrals, commissions, and payouts",
    refBadge: {
      label: "Your referral code",
      linkFormat: "paymyloan.ai/?ref="
    },
    stats: {
      earned: { label: "Total earned", trend: "+{amount} this month" },
      pending: { label: "Pending payout", sub: "Pays out {date}" },
      active: { label: "Active referrals", sub: "Earning monthly" },
      closed: { label: "Deals closed", sub: "All time" }
    },
    chart: {
      title: "Monthly earnings",
      sub: "Commissions from subscriptions + interest share + closing fees",
      periods: ["3M", "6M", "1Y"]
    },
    table: {
      title: "My referrals",
      filters: ["All", "Active", "Closed", "Pending"],
      cols: ["Borrower", "Property", "Loan", "Status", "Closing fee", "Monthly"],
      status: { active: "Active", closed: "Paid off", pending: "Pending close" },
      ended: "Ended"
    },
    payouts: {
      nextTitle: "Next payout — {date}",
      monthly: "Monthly commissions",
      closing: "Closing fee ({name})",
      bonus: "Bonus (5+ active referrals)",
      total: "Total payout",
      accountTitle: "Payout account",
      scheduleLabel: "Payout schedule",
      scheduleValue: "1st of each month",
      minLabel: "Minimum payout",
      allTimeLabel: "All-time paid out",
      edit: "Edit"
    },
    shareTools: {
      title: "Share tools",
      sub: "Use these links to refer borrowers to PayMyLoan.ai",
      items: [
        { label: "Referral link", val: "paymyloan.ai/?ref={code}" },
        { label: "For borrowers page", val: "paymyloan.ai/borrowers?ref={code}" },
        { label: "Post a deal direct", val: "paymyloan.ai/post?ref={code}" },
        { label: "Referral code", val: "{code}" }
      ],
      copyBtn: "Copy link",
      copyCodeBtn: "Copy code"
    },
    sidebar: {
      portalName: "Affiliate Portal",
      dashboard: "Dashboard",
      earnings: "Earnings History",
      referrals: "My Referrals",
      shareTools: "Share Tools",
      account: "Account",
      payouts: "Payouts",
      tabLabel: "Open menu",
      openAria: "Open the navigation menu",
      closeAria: "Close the navigation menu",
      drawerTitle: "Menu",
      navAria: "Affiliate portal navigation"
    },
    comingSoon: "This section will be available soon."
  },

  profile: { title: "PML Profile", borrower: "Borrower", lender: "Lender", stats: { totalLoans: "Total Loans", onTime: "On-Time Payment Rate", totalVolume: "Total Volume", rating: "PML Rating" }, history: "Project History", emptyHistory: "No completed projects yet.", mapHistory: "Map history here..." },

  inviteModal: { title: "Invite to Portal", subtitle: "Share this link for a direct deal.", copyLink: "Copy link", linkCopied: "Copied!", emailLabel: "Or send an email invitation:", emailPh: "email@example.com", sendBtn: "Send Invitation", sending: "Sending...", successMsg: "Invitation sent successfully.", close: "Close" },

  documentVault: { title: "Document Vault", subtitle: "Upload, review, or download legal documents associated with this deal.", uploadBtn: "Upload Document", uploading: "Uploading...", empty: "No documents in this vault.", table: { name: "Document Name", date: "Upload Date", status: "Status", action: "Action" }, actions: { download: "Download", sign: "Sign" }, status: { signed: "Signed", pending: "Pending Signature", file: "File" } },

  settings: {
    title: "Settings",
    subtitle: "Manage your account, preferences, and product configurations.",
    banner: "Enable any team member to view loans, payments, and deal activity.",
    inviteBtn: "Invite team members →",
    sections: {
      personal: "Personal settings",
      account: "Account settings",
      product: "Product settings"
    },
    cards: {
      personalDetails: { title: "Personal details", desc: "Contact information, password, authentication methods, and your active sessions." },
      communication: { title: "Communication preferences", desc: "Customize the emails, SMS, and push notifications you receive." },
      developers: { title: "Developers", desc: "API keys, webhook endpoints, and integration settings." },
      businessProfile: { title: "Business profile", desc: "Account details, entity type, public info, legal name, and custom domains." },
      banking: { title: "Banking & payouts", desc: "Bank accounts, ACH setup, wire instructions, and settlement rules." },
      team: { title: "Team & security", desc: "Team members, roles, account security, authorized apps, and shared resources." },
      notifications: { title: "Notifications", desc: "Manage who on your team receives payment, payoff, and late-notice emails." },
      billing: { title: "Subscription & fees", desc: "Your current plan, billing cycle, promo codes, and fee breakdown." },
      affiliate: { title: "Affiliate program", desc: "Your referral link, earnings, payout history, and affiliate dashboard." },
      compliance: { title: "Compliance & documents", desc: "Uploaded IDs, LLC docs, accepted offers, and legacy exports." },
      features: { title: "Account features", desc: "Manage your account features, previews, and beta settings." },
      perks: { title: "Perks", desc: "Discounts and partner tools available to PayMyLoan.ai members." },
      bridgeLoans: { title: "Bridge loans", desc: "Default terms, interest settings, origination fee rules, and payoff preferences." },
      slowFlip: { title: "Slow flip / owner finance", desc: "Amortization settings, PITI statement preferences, escrow, and monthly billing." },
      wireSecurity: { title: "Wire security", desc: "Manage your receiving account, phone number for wire verification, and fraud settings." },
      reporting: { title: "Reporting", desc: "Scheduled reports, data exports, and payment analytics." },
      payments: { title: "Payments & ACH", desc: "Payment methods, ACH processing, currency, and checkout configuration." },
      dealMap: { title: "Deal map & discovery", desc: "Private lender window duration, map vs list default, and deal visibility settings." }
    },
    footer: { feedback: "Share feedback", shortcuts: "Keyboard shortcuts", privacy: "Privacy policy", terms: "Terms of service" }
  },

  billing: { bannerTitle: "Starter plan", bannerText: "{starterMonthly}/mo until your first pitch, then {subPrice}/mo.", bannerCta: "Activate Subscription", title: "Monthly Subscription", subtitle: "To keep using PayMyLoan.ai as a borrower, your plan is {starterMonthly}/mo until your first pitch, then {subPrice}/mo.", planName: "Active Borrower Plan", planPrice: "{subPrice} / mo", cardLabel: "Card Information (Stripe)", payBtn: "Subscribe", processing: "Processing...", secureNote: "Payments securely processed by Stripe. Cancel anytime." },

  notifications: { title: "Notifications", empty: "No new notifications.", markRead: "Mark all as read" },

  dashboardSwitcher: {
    ariaLabel: "Switch dashboard",
    lender: "Lender",
    borrower: "Borrower",
    switchToLender: "Switch to Lender dashboard",
    switchToBorrower: "Switch to Borrower dashboard",
  },

  addRole: {
    title: "Add another role",
    toBorrower: {
      cardText: "Also need financing? Add a Borrower profile to this same account. Your lender data is not affected.",
      button: "Add Borrower role",
      modalTitle: "Add Borrower role",
      modalDesc: "Enter your address to create your Borrower profile.",
      success: "Done! Your account now also has the Borrower role. Use the panel switcher at the top to open your Borrower dashboard whenever you want.",
    },
    toLender: {
      cardText: "Also want to lend? Add a Lender profile to this same account with your first company. Your borrower data is not affected.",
      button: "Add Lender role",
      modalTitle: "Add Lender role",
      modalDesc: "Enter the details of your first lending company.",
      success: "Done! Your account now also has the Lender role. Use the panel switcher at the top to open your Lender dashboard. To operate as a lender you will need to enable two-factor authentication (2FA) in that dashboard's Settings → Security.",
    },
    fields: { companyName: "Company name", ein: "EIN", contactPhone: "Contact phone", addressLine1: "Address", addressLine2: "Address (line 2)", city: "City", state: "State", postalCode: "ZIP code" },
    optional: "optional",
    errors: {
      required: "Required field.",
      ein: "Format XX-XXXXXXX.",
      state: "2 letters, e.g. TX.",
      phone: "Exactly 10 digits.",
      einTaken: "This EIN is already used by another company.",
      generic: "The role could not be added. Please try again.",
    },
    twoFactor: {
      title: "Two-factor authentication required",
      text: "To add the Borrower role, your lender account must have 2FA enabled. Enable it now and we will retry automatically.",
      button: "Enable 2FA",
    },
    submit: "Add role",
    submitting: "Adding...",
    cancel: "Cancel",
    close: "Close",
  },

  profileEdit: { cancel: "Cancel", save: "Save", currentPassword: "Current password" },
  // Shared form messages (feat-i18n-messages). Same keys as content/es/shared.ts.
  messages: {
    comingSoon: "This option isn't available yet.",
    loading: "Loading...",
    notProvided: "Not provided",
    close: "Close",
  },

  // Inline validation (app/lib/validation.ts). {n}, {min} and {max} are filled in on display.
  validation: {
    required: "This field is required.",
    select: "Choose an option.",
    email: "Enter a valid email address.",
    phone: "Enter a 10-digit phone number, numbers only.",
    ein: "Use the format XX-XXXXXXX.",
    state: "Use the 2-letter abbreviation (e.g. TX).",
    minLength: "Enter at least {n} characters.",
    password: "Use 8 to 72 characters, with at least one uppercase letter and one number.",
    passwordMatch: "Passwords don't match.",
    code: "Enter the 6-digit code or a recovery code.",
    number: "Enter a valid number.",
    positive: "Enter a value greater than zero.",
    range: "Enter a value between {min} and {max}.",
    nonNegative: "Enter a value of zero or more.",
    minDate: "Choose a date on or after {min}.",
  },

  // Backend errors by code (app/lib/apiErrors.ts). The raw server text is never shown.
  apiErrors: {
    VALIDATION_ERROR: "Some details aren't valid. Check them and try again.",
    INVALID_JSON: "We couldn't process the request. Try again.",
    INVALID_FORM_DATA: "The files didn't upload correctly. Choose them again and retry.",
    FILE_TOO_LARGE: "A file is empty or larger than 10 MB.",
    UNSUPPORTED_FILE_TYPE: "Only PDF, JPEG, PNG, WEBP or HEIC files are accepted.",
    STORAGE_ERROR: "We couldn't store the files. Try again in a few minutes.",
    INVALID_CREDENTIALS: "The email or password is incorrect.",
    INVALID_2FA_CODE: "The code is invalid or has expired.",
    INVALID_TOKEN: "Your session expired. Please sign in again.",
    UNAUTHENTICATED: "Your session expired. Please sign in again.",
    ACCOUNT_INACTIVE: "Your account is deactivated. Contact support.",
    FORBIDDEN: "You don't have permission to do this.",
    TWO_FACTOR_REQUIRED: "You need to turn on two-step verification to continue.",
    TWO_FACTOR_ALREADY_ENABLED: "Two-step verification is already on.",
    PASSWORD_CHANGE_REQUIRED: "You need to change your password before continuing.",
    RATE_LIMITED: "Too many attempts. Wait a moment and try again.",
    EMAIL_TAKEN: "This email is already registered.",
    EIN_TAKEN: "This EIN is already registered.",
    LENDER_PROFILE_ALREADY_EXISTS: "You already have a lender profile.",
    BORROWER_PROFILE_ALREADY_EXISTS: "You already have a borrower profile.",
    LENDER_COMPANY_REQUIRED: "You need a lending entity first.",
    NO_LENDER_COMPANY: "You need a lending entity first.",
    LENDER_HAS_ACTIVE_CONTRACTS: "This can't be done while there are active contracts.",
    SELF_LENDING_NOT_ALLOWED: "You can't make an offer on your own request.",
    LOAN_REQUEST_ALREADY_MATCHED: "This request already has a lender.",
    LOAN_REQUEST_NOT_DELETABLE: "This deal can no longer be deleted.",
    LOAN_REQUEST_NOT_DRAFT: "This request is no longer a draft, so it can't be posted.",
    LOAN_REQUEST_NOT_PUBLISHED: "This request is no longer published.",
    QUOTE_NOT_SUBMITTED: "This offer can no longer be changed.",
    AWAITING_LENDER_REPLY: "Wait for the lender to answer your counteroffer.",
    VERIFICATION_PENDING: "A verification is already under review.",
    VERIFICATION_ALREADY_APPROVED: "This verification was already approved.",
    SUBSCRIPTION_REQUIRED: "You need an active subscription to continue.",
    DOCUMENTS_NOT_AUTHORIZED: "Authorize the Commitment Letter, Promissory Note and Property Insurance before activating the contract.",
    CONTRACT_NOT_ACTIVATABLE: "The contract can't be activated in its current status. Reload the page.",
    CONTRACT_ALREADY_ACTIVE: "The contract is already active: the commitment letter can't be changed.",
    USER_NOT_FOUND: "We couldn't find that user.",
    LENDER_NOT_FOUND: "We couldn't find that lender.",
    LENDER_COMPANY_NOT_FOUND: "We couldn't find that entity.",
    BORROWER_NOT_FOUND: "We couldn't find that borrower.",
    NOT_FOUND: "We couldn't find what you're looking for.",
    INTERNAL_ERROR: "Something went wrong on our end. Try again in a few minutes.",
    status401: "Your session expired. Please sign in again.",
    status403: "You don't have permission to do this.",
    status404: "We couldn't find what you're looking for.",
    status409: "This conflicts with existing data.",
    status429: "Too many attempts. Wait a moment and try again.",
    status500: "Something went wrong on our end. Try again in a few minutes.",
    network: "We couldn't reach the server. Check your connection and try again.",
    generic: "Something went wrong. Try again.",
  },

  // Replacement for window.confirm (app/components/ambos/ConfirmDialog.tsx).
  confirmDialog: { title: "Are you sure?", confirm: "Confirm", cancel: "Cancel" },

  // Per-form texts.
  forms: {
    login: { pendingExpired: "The code took too long. Enter your password again." },
    register: { invitedBy: "You were invited by an affiliate" },
    profile: {
      saved: "Changes saved.",
      wrongPassword: "Your current password is incorrect.",
      newPasswordPh: "New password",
      currentPasswordPh: "Required to change email or password",
    },
    twoFactorSetup: {
      title: "Set up two-step verification",
      loading: "Generating secure code...",
      scan: "1. Scan this QR code with Google Authenticator or Authy.",
      cantScan: "Can't scan it? Use this code:",
      enterCode: "2. Enter the 6-digit code from your app:",
      cancel: "Cancel",
      verifying: "Verifying...",
      verify: "Verify & enable",
      enabled: "Two-step verification is on",
      recoveryHelp: "Save these recovery codes in a safe place. They are the only way into your account if you lose your device.",
      download: "Download codes (.txt)",
      savedCodes: "I've saved my codes",
      fileTitle: "2FA recovery codes",
      fileNote: "Keep this file in a safe place. You will only see it once.",
      errorStart: "We couldn't start the setup. Try again.",
      errorCode: "That code isn't right. Check your app and try again.",
    },
    entity: {
      openButton: "Create new entity",
      title: "Register new entity",
      detailTitle: "Entity details",
      companyName: "Company name",
      companyNamePh: "e.g. Lone Star Capital LLC",
      addressLine1: "Address line 1",
      addressLine2: "Address line 2",
      addressLine2Ph: "Suite 200 (optional)",
      contactPhone: "Contact phone",
      city: "City",
      state: "State",
      postalCode: "Zip code",
      entityType: "Entity type",
      other: "Other",
      stateOfFormation: "State of formation",
      signatoryName: "Signatory name",
      signatoryTitle: "Signatory title",
      optional: "Optional",
      openToDeals: "Open to deals",
      emptyOptionalHint: "Empty optional fields are left unchanged.",
      cancel: "Cancel",
      save: "Save entity",
      saveShort: "Save",
      saving: "Saving...",
      created: "Entity created and submitted for verification.",
      createdNotSubmitted: "The entity was created but not submitted for verification ({reason}). Submit it from the Verification section.",
      errorCreate: "We couldn't create the entity. Try again.",
    },
    offer: {
      counterTitle: "Send counteroffer",
      loadingEntities: "Loading entities...",
      noEntities: "You have no active entities. Create one in your profile first.",
      entity: "Lending entity",
      selectEntity: "Select an entity",
      ratePh: "e.g. 12",
      messageLabel: "Message (optional)",
      messagePh: "Introduce yourself or note any conditions...",
      cancel: "Cancel",
      submitting: "Submitting...",
      errorSubmit: "We couldn't submit the offer. Try again.",
    },
    negotiate: {
      intro: "Enter the terms you would accept. Once sent, this lender will see the full property address.",
      amount: "Amount (USD)",
      rate: "Rate (%)",
      term: "Term (months)",
      other: "Other requirements (optional)",
      cancel: "Cancel",
      send: "Send terms",
    },
    optin: { sent: "Your checklist is on its way. Check your inbox.", failed: "Could not send. Try again." },
    draw: { logged: "Draw logged." },
    bookkeeper: { exporting: "We're generating the year-end report (CSV)." },
    review: {
      ratingRequired: "Choose a star rating.",
      textRequired: "Write a short review.",
      noContact: "Remove any contact information from your review.",
      errorSubmit: "We couldn't submit your review. Try again.",
    },
    affiliates: {
      notPayableYet: "This commission isn't payable yet. Do you want to force the payment anyway?",
      forcePayment: "Force payment",
      note: "Note",
    },
    bankAccount: { linked: "Account linked to the entity." },
    issueCommitment: { noDraftTerms: "This contract has no draft terms." },
    commitment: {
      rejectTitle: "Decline the commitment letter",
      rejectLabel: "Reason (optional)",
      rejectConfirm: "Decline",
    },
    documents: {
      deleteConfirm: "Delete \"{name}\"?",
      delete: "Delete",
      deleteError: "We couldn't delete the document. Try again.",
      openError: "We couldn't open the document. Try again.",
    },
    preQualification: { errorSubmit: "We couldn't submit your pre-qualification. Try again.", notSavedTitle: "This was not saved", /* there is no pre-qualification endpoint */ notSaved: "The form has no entity name, EIN, or state. No verification was created." },
    toasts: {
      extensionRequested: "Extension request sent.",
      agreementSigned: "Agreement signed. Your deal is now live.",
      autopaySet: "Automatic payments set up.",
      verificationSent: "Verification request sent.",
      payoffLetterQueued: "We'll generate the official letter and email it to you.",
      mockAction: "Simulated action: {action}",
      payoffPdf: "Payoff PDF generated and downloaded.",
      extensionOfferSent: "Extension offer sent to the borrower.",
      pdfError: "We couldn't generate the PDF. Try again.",
      docsRequested: "Request sent: we'll ask the borrower to complete the deal documents before closing.",
    },
    acceptOffer: {
      title: "Accept offer",
      confirm: "Are you sure you want to accept this offer? The formal contract will be created automatically.",
      confirmLabel: "Accept offer",
      accepted: "Offer accepted! Taking you to your contracts...",
      error: "We couldn't accept the offer. Try again.",
    },
    sessions: {
      logoutAllConfirm: "Sign out of ALL devices, including this one? You'll need to log in again.",
      revokeAllConfirm: "Are you sure you want to sign out of all your sessions?",
      logoutAllLabel: "Sign out everywhere",
      logoutAllError: "We couldn't sign you out of all devices. Try again.",
      revoked: "Sessions signed out.",
      revokeError: "We couldn't sign out your sessions. Try again.",
    },
    payment: {
      registered: "Payment recorded.",
      error: "We couldn't record the payment. Try again.",
    },
    contract: {
      canceled: "Contract canceled.",
      cancelError: "We couldn't cancel the contract. Try again.",
      markPaidConfirm: "Record a payment of {amount}?",
      markPaidLabel: "Record payment",
      noPaymentsToExport: "There are no payments to export.",
    },
    preferences: {
      loadEntitiesError: "We couldn't load your entities.",
      loadError: "We couldn't load your preferences.",
      saveError: "We couldn't save your preferences.",
      saved: "Preferences saved.",
    },
    activeLoans: {
      loadError: "We couldn't load your loans.",
      contractLoadError: "We couldn't load the contract.",
    },
    lists: { loadError: "Couldn't load. Please try again." },
  },
};
