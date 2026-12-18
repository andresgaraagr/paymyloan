import type { admin as Es } from "../es/admin";

export const admin: typeof Es = {
  dashboardAdmin: {
    title: "Admin Overview",
    subtitle: "PayMyLoan.ai · {date}",
    systemStatus: "All systems operational",
    kpi: {
      activeDeals: "Active deals",
      totalFunded: "Total funded",
      mrr: "MRR",
      pendingVerif: "Pending reports",
      latePayments: "Late payments",
      thisWeek: "+{n} this week",
      allTime: "All time",
      thisMonth: "+${n} this month",
      awaitingReview: "Awaiting review",
      actionNeeded: "Action needed"
    },
    revenue: {
      title: "Revenue this month",
      sub: "Subscriptions + closing fees + interest share",
      subscriptions: "Subscriptions",
      closingFees: "Closing fees",
      interestShare: "Interest share",
      affiliatePayouts: "Affiliate payouts",
      netRevenue: "Net revenue"
    },
    tables: {
      activeDeals: "Active deals",
      recentSignups: "Recent signups",
      viewAll: "View all",
      viewAllUsers: "View all users",
      property: "Property",
      loan: "Loan",
      status: "Status",
      nextPayment: "Next payment",
      name: "Name",
      type: "Type",
      signedUp: "Signed up",
      verified: "Verified",
      deals: "Deals",
      revenue: "Revenue",
      pillActive: "Active",
      pillPending: "Pending close",
      pillLate: "{n} days late",
      pillClosed: "Closed"
    },
    actions: {
      title: "Needs attention",
      clearAll: "Clear all",
      today: "Today",
      items: [
        { text: "— {n} days past due. Send lender alert." },
        { text: "— lender entities awaiting review." },
        { text: "— pending close, PML fee not yet confirmed." },
        { text: "— ${n} queued for {date}. Confirm bank accounts." },
        { text: "— awaiting lender approval across {n} properties." }
      ]
    },
    drawer: { tabLabel: "Open menu", openAria: "Open the navigation menu", closeAria: "Close the navigation menu", drawerTitle: "Menu", navAria: "Admin navigation" },
    nav: {
      sectionPlatform: "Platform",
      sectionBusiness: "Business",
      sectionSystem: "System",
      overview: "Overview",
      allDeals: "All Deals",
      lenders: "Lenders",
      borrowers: "Borrowers",
      revenue: "Revenue",
      payments: "Payment Center",
      affiliates: "Affiliates",
      verifications: "Borrower profile reports",
      rehabValidation: "Rehab validation",
      promoCodes: "Promo Codes",
      catalog: "Catalog",
      auditLogs: "Audit Logs",
      settings: "Settings"
    },
    views: {
      allDeals: { title: "All Deals", subtitle: "Complete list of active, delinquent, and closed contracts." },
      lenders: { title: "Lenders", subtitle: "Directory of investors and entities.", searchPlaceholder: "Search by name, email, or company...", companies: "Companies", detailTitle: "Lender profile", close: "Close", borrowers: "Borrowers", activeContracts: "Active contracts", noCompanies: "This lender has no companies yet.", active: "Active", suspended: "Suspended", openToDeals: "Open to new deals", closedToDeals: "Not open to new deals", notFound: "Lender not found (it may have been deleted).", addCompany: "Add company", editCompany: "Edit company", deleteCompanyConfirm: "Delete company {name}? Its data is kept, but it stops operating. Not allowed if it has active contracts.", errorEinTaken: "This EIN is already used by another company.", errorActiveContracts: "Can't delete: the company has active or delinquent contracts.", errorCompanyNotFound: "The company no longer exists; reload the profile.", form: { companyName: "Company name", contactPhone: "Contact phone", contactEmail: "Contact email", addressLine1: "Address", addressLine2: "Address (line 2)", city: "City", state: "State", postalCode: "ZIP", einHint: "Format XX-XXXXXXX", stateHint: "2 letters, e.g. TX", optionalHint: "Phone and address line 2 can't be cleared once set: empty = unchanged." } },
      borrowers: { title: "Borrowers", subtitle: "Client directory and verification status." },
      revenue: { title: "Revenue", subtitle: "Billing metrics and payouts." },
      affiliates: { title: "Affiliates", subtitle: "Referral management and affiliate payouts." },
      rehabReview: { title: "Rehab cost validation", subtitle: "Published requests: confirm whether the estimated rehab cost is correct. It does not block the deal.", table: { property: "Property", borrower: "Borrower", rehab: "Rehab", documents: "Documents", result: "Validation" }, pending: "Not validated", correct: "Correct", incorrect: "Incorrect", viewDocs: "View documents", noDocs: "No documents", empty: "There are no published requests." },
      verifications: { title: "Borrower profile reports", subtitle: "Pending identity and entity requests.", statuses: { PENDING: "Pending", APPROVED: "Approved", REJECTED: "Rejected" }, table: { entity: "Entity", type: "Type", role: "Role", submittedBy: "Submitted by", date: "Date", actions: "Actions" }, approve: "Approve", reject: "Reject", approveConfirm: "Approve the verification for {name}?", rejectPrompt: "Reason for rejecting {name} (the applicant will see it):", reasonLabel: "Reason:", alreadyReviewed: "Another admin already reviewed this request. The list was refreshed.", empty: "No requests in this status." },
      promoCodes: { title: "Promo Codes", subtitle: "Discount and coupon management." },
      catalog: { title: "Catalog", subtitle: "Manage products, subscriptions, and coupons." },
      auditLogs: { title: "Audit Logs", subtitle: "Complete history of system actions and events." },
      settings: { title: "Settings", subtitle: "Your profile and account security.", profileTitle: "My profile", saved: "Changes saved.", currentPassword: "Current password", wrongPassword: "The password is incorrect.", emailChangeWarning: "Changing your email signs you out of every session; you'll need to sign in again.", securityTitle: "Account security", twoFactor: "Two-factor authentication (2FA)", enabled: "Enabled", disabled: "Disabled", disable2fa: "Disable 2FA", regenerateCodes: "Regenerate recovery codes", disableHelp: "To disable 2FA, confirm your password and a code from your authenticator app. Your recovery codes are deleted too.", regenHelp: "Your previous codes will stop working. Confirm your password and a code from your authenticator app.", password: "Password", code: "6-digit code", wrongPasswordOrCode: "The password or code is incorrect.", newCodesHelp: "Your new recovery codes. Save them now: they won't be shown again.", savedCodes: "I saved them", logoutAll: "Sign out everywhere", logoutAllHelp: "Signs you out on all your devices, including this one.", logoutAllConfirm: "Sign out on all your devices? You'll need to sign in again." },
      placeholder: { subtitle: "This view will be available soon." }
    },
    loading: "Loading panel...",
    errorAuth: "Invalid session.",
    errorFetch: "Failed to load admin data.",
    errorNetwork: "Network error"
  },

  adminUsersList: { title: "System Users", subtitle: "Directory of administrators, lenders, and borrowers.", table: { name: "Name", type: "Type", email: "Email", phone: "Phone", role: "Role", status: "Status", actions: "Actions", signedUp: "Signed up" }, back: "Back to dashboard", addUserBtn: "Add User", loading: "Loading users...", empty: "No users registered.", errorAuth: "You don't have admin permissions or your session expired.", errorFetch: "Error fetching users.", errorNetwork: "Unknown network error", active: "Active", inactive: "Inactive", na: "N/A", activate: "Activate", deactivate: "Deactivate", errorTwoFactor: "You must enable two-factor authentication (2FA) on your account to perform this action. Once enabled, try again.", enable2fa: "Enable 2FA", tempPwTitle: "Account activated", tempPwDesc: "Temporary password for", tempPwEmailSent: "It was also sent by email. Copy it now: it won't be shown again.", tempPwEmailFailed: "The email could not be sent. Copy and share it now: it won't be shown again.", close: "Got it", edit: "Edit", editTitle: "Edit user", save: "Save", cancel: "Cancel", phoneHint: "Exactly 10 digits. Leave empty to keep it unchanged.", errorEmailTaken: "This email is already used by another user.", delete: "Delete", deleteConfirm: "Delete {name}? They will no longer appear in listings or be able to sign in. Their history (loans, documents, audit) is kept.", allRoles: "All roles", searchPlaceholder: "Search by name, email, or phone...", roles: { ADMIN: "Administrator", LENDER: "Lender", BORROWER: "Borrower", BOOKKEEPER: "Bookkeeper", INSURANCE_COMPANY: "Insurance company" } },

  adminAddUser: { title: "Create User", subtitle: "Register an admin, lender, borrower, bookkeeper, or insurance company.", roleLabel: "Platform Role", roles: { admin: "Administrator", lender: "Lender", borrower: "Borrower", bookkeeper: "Bookkeeper", insurance: "Insurance company" }, nameLabel: "Full Name", namePh: "E.g. Jane Doe", emailLabel: "Email Address", emailPh: "email@example.com", phoneLabel: "Phone Number", phonePh: "E.g. 555 123 4567", submit: "Register account", back: "Back to dashboard", submitting: "Registering...", phoneHint: "Must be exactly 10 digits (optional).", errorFetch: "Failed to create user.", errorNetwork: "Unknown network error", successTitle: "User created successfully!", successDesc1: "An account has been registered for", successTempPw: "Temporary password generated:", successCreateAnother: "Create another", successViewList: "View list" },

  auditLogs: { searchPlaceholder: "Exact action, e.g. CONTRACT_CREATED", allEntities: "All entities", system: "System", totalRecords: "Total records:", dateHour: "Date / Time", actor: "Actor", action: "Action", entity: "Entity", metadata: "Details", filtersNote: "Filters by exact action and entity. Date range and actor role aren't filterable in the back yet.", noRecords: "No audit records found.", page: "Page", of: "of", prev: "Previous", next: "Next" },

  catalog: {
    title: "Product catalog",
    createBtn: "Create product",
    tabs: { allProducts: "All products", promoCodes: "Promo Codes" },
    filters: { all: "All", active: "Active", archived: "Archived", search: "Search products..." },
    table: {
      name: "Name", updated: "Updated", category: "Category", pricing: "Pricing", affiliateCommission: "Affiliate commission", created: "Created", status: "Status"
    },
    yes: "Yes",
    no: "No",
    empty: { title: "No products yet", /* The product catalog isn't connected to the API yet. */ desc: "Products will appear here once the catalog is available." }
  },
};
