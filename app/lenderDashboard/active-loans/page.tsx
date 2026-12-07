import ActiveLoansView from "../lenderViewsComponents/ActiveLoans/ActiveLoansView";
import DealsStageBar from "../lenderViewsComponents/DealsStageBar";
import ContractsLink from "../lenderViewsComponents/ContractsLink";

export default function Page() {
  return (
    <>
      <DealsStageBar />
      <ContractsLink />
      <ActiveLoansView />
    </>
  );
}
