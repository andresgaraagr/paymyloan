import ActiveLoansView from "../lenderViewsComponents/ActiveLoans/ActiveLoansView";
import DealsStageBar from "../lenderViewsComponents/DealsStageBar";


export default function Page() {
  return (
    <>
      <DealsStageBar />
      <ActiveLoansView />
    </>
  );
}
