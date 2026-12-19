import { BrowserRouter, Route, Routes } from "react-router-dom";

import DashboardPage from "../pages/DashboardPage";
import PosPage from "../pages/PosPage";
import InventoryPage from "../pages/InventoryPage";
import AlertsPage from "../pages/AlertsPage";
import DashboardLayout from "../components/layout/DashboardLayout.tsx";
import Suppliers from "../pages/Suppliers";
import PurchasesPage from "../pages/PurchasesPage";
import MedicineDetailsPage from "../pages/MedicineDetailsPage";
import CustomersPage from "../pages/CustomersPage";
import CustomerDetailsPage from "../pages/CustomerDetailsPage";
import SalesPage from "../pages/SalesPage";
import SalesDetailsPage from "../pages/SaleDetailsPage";
import PaymentsPage from "../pages/PaymentsPage";
import ReturnsPage from "../pages/ReturnsPage";
import DisposalPage from "../pages/DisposalPage"; 
import ReportsPage from "../pages/ReportsPage";

function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<DashboardLayout />}>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/pos" element={<PosPage />} />
          <Route path="/inventory" element={<InventoryPage />} />
          <Route path="/alerts" element={<AlertsPage />} />
          <Route path="/suppliers" element={<Suppliers />} />
          <Route path="/purchases" element={<PurchasesPage />} />
          <Route
            path="/inventory/:medicineId"
            element={<MedicineDetailsPage />}
          />
          <Route path="/customers" element={<CustomersPage />} />
          <Route path="/customers/:id" element={<CustomerDetailsPage />} />
          <Route path="/sales" element={<SalesPage />} />
          <Route path="/sales/:id" element={<SalesDetailsPage />} />
          <Route path="/payments" element={<PaymentsPage />} />
          <Route path="/returns" element={<ReturnsPage />} />
          <Route path="/returns/:id" element={<ReturnsPage />} />
          <Route path="/disposals" element={<DisposalPage />} />
          <Route path="/reports" element={<ReportsPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default AppRouter;