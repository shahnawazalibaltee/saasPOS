import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import SuperAdminLayout from './layouts/super-admin/SuperAdminLayout';
import LoginPage from './pages/auth/LoginPage';

// Pages
import DashboardPage from './pages/super-admin/DashboardPage';
import TenantsPage from './pages/super-admin/TenantsPage';
import PlansPage from './pages/super-admin/PlansPage';
import SubscriptionsPage from './pages/super-admin/SubscriptionsPage';
import ProductsPage from './pages/super-admin/ProductsPage';
import ProductForm from './pages/super-admin/ProductForm';
import PosTerminal from './pages/super-admin/PosTerminal';
import HardwareSettingsPage from './pages/super-admin/HardwareSettingsPage';
import CustomerDisplayPage from './pages/super-admin/CustomerDisplayPage';
import CustomersPage from './pages/super-admin/CustomersPage';
import ReportsPage from './pages/super-admin/ReportsPage';
import PaymentsPage from './pages/super-admin/PaymentsPage';
import StockPage from './pages/super-admin/StockPage';
import PurchasesPage from './pages/super-admin/PurchasesPage';
import SuppliersPage from './pages/super-admin/SuppliersPage';
import SettingsPage from './pages/super-admin/SettingsPage';
import PricingPage from './pages/public/PricingPage';
import CheckoutPage from './pages/auth/CheckoutPage';
import BillingSettingsPage from './pages/super-admin/BillingSettingsPage';
import SubscriptionExpiredPage from './pages/auth/SubscriptionExpiredPage';

// Auth guard - redirects to /login if no token in localStorage
const ProtectedRoute = ({ children }) => {
    const token = localStorage.getItem('token');
    if (!token) return <Navigate to="/login" replace />;
    return children;
};

const App = () => {
    return (
        <Routes>
            {/* Public Routes */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/customer-display" element={<CustomerDisplayPage />} />
            <Route path="/pricing" element={<PricingPage />} />
            <Route path="/checkout" element={<CheckoutPage />} />
            <Route path="/subscription-expired" element={<SubscriptionExpiredPage />} />

            {/* Protected Super Admin Routes */}
            <Route path="/super-admin" element={<ProtectedRoute><SuperAdminLayout><DashboardPage /></SuperAdminLayout></ProtectedRoute>} />
            <Route path="/super-admin/tenants" element={<ProtectedRoute><SuperAdminLayout><TenantsPage /></SuperAdminLayout></ProtectedRoute>} />
            <Route path="/super-admin/plans" element={<ProtectedRoute><SuperAdminLayout><PlansPage /></SuperAdminLayout></ProtectedRoute>} />
            <Route path="/super-admin/subscriptions" element={<ProtectedRoute><SuperAdminLayout><SubscriptionsPage /></SuperAdminLayout></ProtectedRoute>} />
            <Route path="/super-admin/products" element={<ProtectedRoute><SuperAdminLayout><ProductsPage /></SuperAdminLayout></ProtectedRoute>} />
            <Route path="/super-admin/products/new" element={<ProtectedRoute><SuperAdminLayout><ProductForm /></SuperAdminLayout></ProtectedRoute>} />
            <Route path="/super-admin/customers" element={<ProtectedRoute><SuperAdminLayout><CustomersPage /></SuperAdminLayout></ProtectedRoute>} />
            <Route path="/super-admin/reports" element={<ProtectedRoute><SuperAdminLayout><ReportsPage /></SuperAdminLayout></ProtectedRoute>} />
            <Route path="/super-admin/payments" element={<ProtectedRoute><SuperAdminLayout><PaymentsPage /></SuperAdminLayout></ProtectedRoute>} />
            <Route path="/super-admin/stock" element={<ProtectedRoute><SuperAdminLayout><StockPage /></SuperAdminLayout></ProtectedRoute>} />
            <Route path="/super-admin/purchases" element={<ProtectedRoute><SuperAdminLayout><PurchasesPage /></SuperAdminLayout></ProtectedRoute>} />
            <Route path="/super-admin/suppliers" element={<ProtectedRoute><SuperAdminLayout><SuppliersPage /></SuperAdminLayout></ProtectedRoute>} />
            <Route path="/super-admin/hardware" element={<ProtectedRoute><SuperAdminLayout><HardwareSettingsPage /></SuperAdminLayout></ProtectedRoute>} />
            <Route path="/super-admin/pos" element={<ProtectedRoute><SuperAdminLayout><PosTerminal /></SuperAdminLayout></ProtectedRoute>} />
            <Route path="/super-admin/settings" element={<ProtectedRoute><SuperAdminLayout><SettingsPage /></SuperAdminLayout></ProtectedRoute>} />
            <Route path="/super-admin/billing" element={<ProtectedRoute><SuperAdminLayout><BillingSettingsPage /></SuperAdminLayout></ProtectedRoute>} />

            {/* Default Redirect */}
            <Route path="/" element={<Navigate to="/login" replace />} />
        </Routes>
    );
};

export default App;
