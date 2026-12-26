# Backend Integration Status

Tracks API integration progress across portals (replaces the former root `DEMO_DATA_REMOVAL_CHECKLIST.js`).

## Wholesaler Portal (`src/pages/wholesaler/`)
- [x] `WholesalerDashboard.jsx` — Integrated (`productService`, `distributorService`, `CartContext`)
- [x] `ProductDetailPage.jsx` — Integrated (`productService`, `CartContext`)
- [x] `CartPage.jsx` — Integrated (`CartContext` / `cartService`)
- [x] `checkout/ShippingPage.jsx` — Integrated (`profileService`, `CartContext`)
- [x] `checkout/ReviewPage.jsx` — Integrated (`orderService.create`)
- [x] `checkout/PaymentPage.jsx` — Integrated (`paymentService.initializePayment`)
- [x] `OrdersPage.jsx` — Integrated (`orderService`, `profileService`)
- [x] `OrderDetailPage.jsx` — Integrated (`orderService.getById`)
- [x] `ProfilePage.jsx` — Integrated (`profileService`, `orderService`)
- [ ] `NotificationsPage.jsx` — Local state only (needs notifications API endpoint)

## Distributor Portal (`src/pages/distributor/`)
- [x] `DistributorDashboard.jsx` — Integrated (`distributorService.getDashboardStats`, `getNewOrders`, `getDistributorProducts`)
- [x] `OrdersPage.jsx` — Integrated (`distributorService.getNewOrders`, `updateOrderStatus`)
- [x] `OrderDetailPage.jsx` — Integrated (`distributorService.getOrderDetails`, `updateOrderStatus`)
- [x] `InventoryPage.jsx` — Integrated (`distributorService.getDistributorProducts`, `deleteDistributorProduct`)
- [x] `AddProductPage.jsx` — Integrated (`distributorService.addProductToCatalog`)
- [x] `EditProductPage.jsx` — Integrated (`productService.getById`, `distributorService.updateDistributorProduct`)
- [x] `PaymentsPage.jsx` — Integrated (`distributorService.getPayments`)
- [x] `ProfilePage.jsx` — Integrated (`profileService`, `distributorService`)
- [ ] `NotificationsPage.jsx` — Local state only (needs notifications API endpoint)
- [ ] `SettingsPage.jsx` — Static/default form fields (needs settings/password endpoints)

## Admin Portal (`src/pages/admin/`)
- [ ] `AdminLogin.jsx` — Needs admin auth endpoint integration
- [ ] `AdminDashboard.jsx` — Demo data removed; needs admin metrics/orders endpoints
- [ ] `WholesalerDirectory.jsx` — Demo data removed; needs admin wholesaler list endpoint
- [ ] `DistributorProfiles.jsx` — Needs admin distributor management endpoint
- [ ] `ApprovalQueue.jsx` — Needs KYC/CAC approval queue endpoint
- [ ] `LiveOrderTicker.jsx` — Needs admin live order stream/list endpoint
- [ ] `PaymentReconciliation.jsx` — Needs escrow/payment reconciliation endpoint
- [ ] `SLAMonitor.jsx` — Needs SLA tracking endpoint
- [ ] `ManualOverride.jsx` — Needs admin order status override endpoint
- [ ] `CodeReset.jsx` — Needs verification/delivery code reset endpoint
