import { landing } from "./landing";
import { auth } from "./auth";
import { legal } from "./legal";
import { admin } from "./admin";
import { lender } from "./lender";
import { borrower } from "./borrower";
import { shared } from "./shared";
import { commitmentPreview } from "./commitmentPreview";
import { dealAnalyzer } from "./dealAnalyzer";
import { uiV12 } from "./uiV12";
import { uiV14 } from "./uiV14";

export default { ...landing, ...auth, ...legal, ...admin, ...lender, ...borrower, ...shared, ...commitmentPreview, ...dealAnalyzer, uiV12, uiV14 };
