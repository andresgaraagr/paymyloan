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
import { uiV13 } from "./uiV13";
import { uiV114 } from "./uiV114";
import { uiV15 } from "./uiV15";
import { uiV16 } from "./uiV16";

export default { ...landing, ...auth, ...legal, ...admin, ...lender, ...borrower, ...shared, ...commitmentPreview, ...dealAnalyzer, uiV12, uiV14, uiV13, uiV114, uiV15, uiV16 };
