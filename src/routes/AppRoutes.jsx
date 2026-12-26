import { lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

// Marketing / Landing
import HomePage from '@/pages/landing/HomePage';

// Auth & Onboarding
const LoginPage = lazy(() => import('@/pages/auth/LoginPage'));
const SignUpPage = lazy(() => import('@/pages/auth/SignUpPage'));
const OnboardingPage = lazy(() => import('@/pages/auth/OnboardingPage'));
const PendingApprovalPage = lazy(() => import('@/pages/auth/PendingApprovalPage'));
const VerifyDocumentsPage = lazy(() => import('@/pages/auth/VerifyDocumentsPage'));

// Wholesaler Portal
const WholesalerDashboard = lazy(() => import('@/pages/wholesaler/WholesalerDashboard'));
const ProductDetailPage = lazy(() => import('@/pages/wholesaler/ProductDetailPage'));
const CartPage = lazy(() => import('@/pages/wholesaler/CartPage'));
const ShippingPage = lazy(() => import('@/pages/wholesaler/checkout/ShippingPage'));
const ReviewPage = lazy(() => import('@/pages/wholesaler/checkout/ReviewPage'));
const PaymentPage = lazy(() => import('@/pages/wholesaler/checkout/PaymentPage'));
const WholesalerOrdersPage = lazy(() => import('@/pages/wholesaler/OrdersPage'));
const WholesalerOrderDetailPage = lazy(() => import('@/pages/wholesaler/OrderDetailPage'));
const WholesalerNotificationsPage = lazy(() => import('@/pages/wholesaler/NotificationsPage'));
const WholesalerProfilePage = lazy(() => import('@/pages/wholesaler/ProfilePage'));
const WholesalerWalletPage = lazy(() => import('@/pages/wholesaler/WalletPage'));

// Distributor Portal
const DistributorDashboard = lazy(() => import('@/pages/distributor/DistributorDashboard'));
const DistributorOrdersPage = lazy(() => import('@/pages/distributor/OrdersPage'));
const DistributorOrderDetailPage = lazy(() => import('@/pages/distributor/OrderDetailPage'));
const InventoryPage = lazy(() => import('@/pages/distributor/InventoryPage'));
const AddProductPage = lazy(() => import('@/pages/distributor/AddProductPage'));
const EditProductPage = lazy(() => import('@/pages/distributor/EditProductPage'));
const PaymentsPage = lazy(() => import('@/pages/distributor/PaymentsPage'));
const DistributorNotificationsPage = lazy(() => import('@/pages/distributor/NotificationsPage'));
const DistributorProfilePage = lazy(() => import('@/pages/distributor/ProfilePage'));
const SettingsPage = lazy(() => import('@/pages/distributor/SettingsPage'));
const DistributorWalletPage = lazy(() => import('@/pages/distributor/WalletPage'));

// Admin Portal
const AdminLogin = lazy(() => import('@/pages/admin/AdminLogin'));
const AdminDashboard = lazy(() => import('@/pages/admin/AdminDashboard'));
const WholesalerDirectory = lazy(() => import('@/pages/admin/WholesalerDirectory'));
const DistributorProfiles = lazy(() => import('@/pages/admin/DistributorProfiles'));
const ApprovalQueue = lazy(() => import('@/pages/admin/ApprovalQueue'));
const LiveOrderTicker = lazy(() => import('@/pages/admin/LiveOrderTicker'));
const PaymentReconciliation = lazy(() => import('@/pages/admin/PaymentReconciliation'));
const SLAMonitor = lazy(() => import('@/pages/admin/SLAMonitor'));
const ManualOverride = lazy(() => import('@/pages/admin/ManualOverride'));
const CodeReset = lazy(() => import('@/pages/admin/CodeReset'));
const CategoriesPage = lazy(() => import('@/pages/admin/CategoriesPage'));

function PageLoader() {
    return (
        <div className="min-h-screen flex items-center justify-center bg-[#f8fafc]">
            <div className="w-9 h-9 border-3 border-blue-600/30 border-t-blue-600 rounded-full animate-spin" />
        </div>
    );
}

export default function AppRoutes() {
    return (
        <Suspense fallback={<PageLoader />}>
            <Routes>
                {/* Public / Marketing */}
                <Route path="/" element={<HomePage />} />

                {/* Authentication & Onboarding */}
                <Route path="/login" element={<LoginPage />} />
                <Route path="/signup" element={<SignUpPage />} />
                <Route path="/onboarding" element={<OnboardingPage />} />
                <Route path="/pending-approval" element={<PendingApprovalPage />} />
                <Route path="/verify-documents" element={<VerifyDocumentsPage />} />

                {/* Wholesaler Portal */}
                <Route path="/dashboard" element={<WholesalerDashboard />} />
                <Route path="/product/:id" element={<ProductDetailPage />} />
                <Route path="/cart" element={<CartPage />} />
                <Route path="/checkout/shipping" element={<ShippingPage />} />
                <Route path="/checkout/review" element={<ReviewPage />} />
                <Route path="/checkout/payment" element={<PaymentPage />} />
                <Route path="/orders" element={<WholesalerOrdersPage />} />
                <Route path="/orders/:id" element={<WholesalerOrderDetailPage />} />
                <Route path="/notifications" element={<WholesalerNotificationsPage />} />
                <Route path="/profile" element={<WholesalerProfilePage />} />
                <Route path="/wallet" element={<WholesalerWalletPage />} />

                {/* Distributor Portal */}
                <Route path="/distributor-dashboard" element={<DistributorDashboard />} />
                <Route path="/distributor-orders" element={<DistributorOrdersPage />} />
                <Route path="/distributor-orders/:orderId" element={<DistributorOrderDetailPage />} />
                <Route path="/inventory" element={<InventoryPage />} />
                <Route path="/inventory/add" element={<AddProductPage />} />
                <Route path="/inventory/edit/:productId" element={<EditProductPage />} />
                <Route path="/payments" element={<PaymentsPage />} />
                <Route path="/distributor-notifications" element={<DistributorNotificationsPage />} />
                <Route path="/distributor-profile" element={<DistributorProfilePage />} />
                <Route path="/settings" element={<SettingsPage />} />
                <Route path="/distributor-wallet" element={<DistributorWalletPage />} />

                {/* Admin Portal */}
                <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
                <Route path="/admin/login" element={<AdminLogin />} />
                <Route path="/admin/dashboard" element={<AdminDashboard />} />
                <Route path="/admin/wholesalers" element={<WholesalerDirectory />} />
                <Route path="/admin/distributors" element={<DistributorProfiles />} />
                <Route path="/admin/approvals" element={<ApprovalQueue />} />
                <Route path="/admin/orders" element={<LiveOrderTicker />} />
                <Route path="/admin/payments" element={<PaymentReconciliation />} />
                <Route path="/admin/sla" element={<SLAMonitor />} />
                <Route path="/admin/override" element={<ManualOverride />} />
                <Route path="/admin/codes" element={<CodeReset />} />
                <Route path="/admin/categories" element={<CategoriesPage />} />
            </Routes>
        </Suspense>
    );
}
