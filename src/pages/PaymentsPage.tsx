import PaymentSummary from "../components/payments/PaymentSummary";
import PaymentsTable from "../components/payments/PaymentsTable";

function PaymentsPage() {
    return (
        <div className="space-y-8">

            {/* Daily Financial Dashboard */}
            <PaymentSummary />

            {/* Payment History */}
            <PaymentsTable />

        </div>
    );
}

export default PaymentsPage;