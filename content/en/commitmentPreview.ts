// Vista previa de la carta compromiso (pantalla 08 del analyzer v1.4).
// "page": textos de la pagina, en el idioma del sitio.
// "letter": la carta en si; se muestra en el idioma elegido con su propio switch
// (un solo idioma por carta). Texto de la plantilla en vivo del mockup, tal cual.
export const commitmentPreview = {
  commitmentPreview: {
    page: {
      back: "Back to contract",
      title: "Commitment letter preview",
      viewOnly: "View only: nothing on this page is saved, sent or signed.",
      loading: "Loading contract…",
      errorTitle: "Couldn't load the contract",
      retry: "Try again",
    },
    letter: {
      toolbarTitle: "Commitment letter",
      status: "DRAFT · NOT ISSUED",
      language: "Letter language",
      languages: { en: "English", es: "Español" },
      title: "COMMITMENT LETTER",
      date: "Date",
      ref: "Ref",
      borrower: "Borrower",
      property: "Property",
      withheldBorrower: "Withheld",
      withheldProperty: "Withheld",
      empty: "—",
      termUnit: "months",
      terms: {
        loanAmount: "Loan amount",
        interestRate: "Interest rate",
        term: "Term",
        points: "Points",
        closingDate: "Closing date",
        property: "Property",
      },
      prepared: "Prepared with paymyloan.ai",
      contingenciesTitle: "Contingencies",
      contingencies:
        "This commitment is contingent on the borrower meeting the lender’s qualification requirements, including but not limited to credit score review and verification of the borrowing entity; on the property having clear and marketable title, with a title commitment acceptable to the lender; and on the borrower providing proof of the required insurance.",
      conditionsTitle: "Conditions",
      conditionsInstruction: "The lender sets the conditions below. Write \"N/A\" for any that don't apply.",
      blank: "___",
      conditions: [
        { title: "Expiration:", text: "This letter expires on {fill} unless both parties sign before then.", fill: "[LENDER TO COMPLETE: date]" },
        { title: "Appraisal or valuation:", text: "{fill}", fill: "[LENDER TO COMPLETE]" },
        { title: "Title:", text: "{fill}", fill: "[LENDER TO COMPLETE: title report and title insurance requirements]" },
        { title: "Insurance:", text: "{fill}", fill: "[LENDER TO COMPLETE: required coverage and loss-payee details]" },
        { title: "Borrower documents:", text: "{fill}", fill: "[LENDER TO COMPLETE: entity, property and financial documents required]" },
        { title: "Closing:", text: "{fill}", fill: "[LENDER TO COMPLETE: closing conditions, and the title or escrow company]" },
        { title: "Loan documents to be drafted by the title company, including but not limited to:", text: "{fill}", fill: "[LENDER TO COMPLETE: loan documents the title/closing company will draft]" },
        { title: "Extension:", text: "{blank} extension(s) of {blank} months each, for a fee of {blank}% of the loan amount, at {blank}% interest, if the loan is in good standing.", fill: "" },
        { title: "Other conditions:", text: "{fill}", fill: "[LENDER TO COMPLETE]" },
      ],
      disclosuresTitle: "Disclosures",
      disclosures:
        "Prepared with paymyloan.ai. PayMyLoan, LLC provides the software only. PayMyLoan, LLC is not a party to this letter or to any loan. It is not a bank, lender, mortgage broker, loan originator or loan servicer. The lender decides on its own loan. The borrower and the lender are responsible for these terms.",
      signature: {
        lender: "Lender",
        borrower: "Borrower",
        line: "Signature",
        nameTitle: "Name, Title",
        namePlaceholder: "[NAME, TITLE]",
        date: "Date:",
      },
      qrAlt: "QR code placeholder · paymyloan.ai",
      site: "PayMyLoan website",
      visit: "Visit paymyloan.ai",
      page: "Page 1 of 1 · DRAFT NOT ISSUED",
    },
  },
};
