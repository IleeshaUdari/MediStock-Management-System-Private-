import { Routes } from '@angular/router';
import { MainLayout } from './features/main-layout/main-layout';
import { AdminLayoutComponent } from './features/admin/layout/admin-layout';
import { PharmacyLayout } from './features/pharmacy/layout/pharmacy-layout';
import { authGuard } from './core/guard/auth_guard';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'loading-screen',
  },
  {
    path: '',
    component: MainLayout,
    children: [
      {
        path: 'login',
        loadComponent: () =>
          import('./features/auth/pages/login/login').then((m) => m.LoginComponent),
      },
      {
        path: 'register/customer',
        loadComponent: () =>
          import('./features/auth/pages/customer-register/register').then(
            (m) => m.RegisterComponent,
          ),
      },
      {
        path: 'forgot-password',
        loadComponent: () =>
          import('./features/auth/pages/forgot-password/forgot-password').then(
            (m) => m.ForgotPasswordComponent,
          ),
      },
      {
        path: 'reset-password',
        loadComponent: () =>
          import('./features/auth/pages/reset-password/reset-password').then(
            (m) => m.ResetPasswordComponent,
          ),
      },
      {
        path: 'loading-screen',
        loadComponent: () =>
          import('./shared/components/loading-screen/loading-screen').then((m) => m.LoadingScreen),
      },
      {
        path: 'register/account-select',
        loadComponent: () =>
          import('./features/auth/pages/account-select/account-select').then(
            (m) => m.AccountSelect,
          ),
      },
      {
        path: 'verify-email',
        loadComponent: () =>
          import('./features/auth/pages/verify-email/verify-email').then((m) => m.VerifyEmail),
      },
      {
        path: 'register/pharmacy/step-one',
        loadComponent: () =>
          import('./features/auth/pages/pharmacy-register/step-one/step-one-register').then(
            (m) => m.StepOneRegister,
          ),
      },
      {
        path: 'register/pharmacy/step-two',
        loadComponent: () =>
          import('./features/auth/pages/pharmacy-register/step-two/step-two-register').then(
            (m) => m.StepTwoRegister,
          ),
      },
      {
        path: 'register/pharmacy/step-three',
        loadComponent: () =>
          import('./features/auth/pages/pharmacy-register/step-three/step-three-register').then(
            (m) => m.StepThreeRegister,
          ),
      },
      {
        path: 'register/pharmacy/step-four',
        loadComponent: () =>
          import('./features/auth/pages/pharmacy-register/step-four/step-four-register').then(
            (m) => m.StepFourRegister,
          ),
      },
      {
        path: 'oauth-callback',
        loadComponent: () =>
          import('./features/auth/pages/oauth-callback/oauth-callback').then(
            (m) => m.OAuthCallback,
          ),
      },
      {
        path: 'customer/profile',
        loadComponent: () =>
          import('./features/customer/pages/customer-profile/customer-profile').then(
            (m) => m.ProfileComponent,
          ),
      },
      {
        path: 'home',
        loadComponent: () =>
          import('./features/customer/pages/home/home').then((m) => m.HomeComponent),
      },
      {
        path: 'about-us',
        loadComponent: () =>
          import('./features/customer/pages/about-us/about-us').then((m) => m.AboutUsComponent),
      },
      {
        path: 'shops',
        loadComponent: () =>
          import('./features/customer/pages/shops/shops').then((m) => m.ShopsComponent),
      },
      {
        path: 'products',
        loadComponent: () =>
          import('./features/customer/pages/all-products/products').then(
            (m) => m.ProductsComponent,
          ),
      },
      {
        path: 'contact-us',
        loadComponent: () =>
          import('./features/customer/pages/contact-us/contact-us').then(
            (m) => m.ContactUsComponent,
          ),
      },
      {
        path: 'terms-and-conditions',
        loadComponent: () =>
          import('./features/auth/pages/terms-and-conditions/terms-and-conditions').then(
            (m) => m.TermsAndConditionsComponent,
          ),
      },
      {
        path: 'checkout/step-one',
        loadComponent: () =>
          import('./features/customer/pages/checkout/step-one/step-one-checkout').then(
            (m) => m.StepOneCheckout,
          ),
      },
      {
        path: 'checkout/step-two',
        loadComponent: () =>
          import('./features/customer/pages/checkout/step-two/step-two-checkout').then(
            (m) => m.StepTwoCheckout,
          ),
      },
      {
        path: 'checkout/step-three',
        loadComponent: () =>
          import('./features/customer/pages/checkout/step-three/step-three-checkout').then(
            (m) => m.StepThreeCheckout,
          ),
      },
      {
        path: 'checkout/step-four',
        loadComponent: () =>
          import('./features/customer/pages/checkout/step-four/step-four-checkout').then(
            (m) => m.StepFourCheckout,
          ),
      },
      {
        path: 'checkout/invoice',
        loadComponent: () =>
          import('./features/customer/pages/checkout/invoice/invoice').then((m) => m.Invoice),
      },
      {
        path: 'privacy-policy',
        loadComponent: () =>
          import('./features/auth/pages/privacy-policy/privacy-policy').then(
            (m) => m.PrivacyPolicyComponent,
          ),
      },
      {
        path: 'product-view/:id',
        loadComponent: () =>
          import('./features/customer/pages/product-details/product-details').then(
            (m) => m.ProductDetailsComponent,
          ),
      },
      {
        path: 'wishlist',
        loadComponent: () =>
          import('./features/customer/pages/wishlist/wishlist').then((m) => m.WishlistComponent),
      },
      {
        path: 'cart',
        loadComponent: () =>
          import('./features/customer/pages/cart/cart').then((m) => m.CartComponent),
      },
    ],
  },

  {
    path: 'admin',
    canActivate: [authGuard],
    data: { roles: ['admin'] },
    component: AdminLayoutComponent,
    children: [
      {
        path: '',
        pathMatch: 'full',
        redirectTo: 'dashboard',
      },
      {
        path: 'dashboard',
        data: { title: 'Dashboard' },
        loadComponent: () =>
          import('./features/admin/pages/dashboard/admin-dashboard').then(
            (m) => m.AdminDashboardComponent,
          ),
      },
      {
        path: 'roles',
        loadComponent: () =>
          import('./features/admin/pages/role-management/role-management').then(
            (m) => m.RoleManagementComponent,
          ),
      },
      {
        path: 'users',
        loadComponent: () =>
          import('./features/admin/pages/user-management/user-management').then(
            (m) => m.UserManagementComponent,
          ),
      },
      {
        path: 'pharmacies',
        data: { title: 'Pharmacy Management' },
        loadComponent: () =>
          import('./features/admin/pages/pharmacy-management/pharmacy-management').then(
            (m) => m.PharmacyManagementComponent,
          ),
      },
      {
        path: 'inventory',
        data: { title: 'Inventory' },
        loadComponent: () =>
          import('./features/admin/pages/dashboard/placeholder-page').then(
            (m) => m.PlaceholderPageComponent,
          ),
      },
      {
        path: 'settings',
        data: { title: 'Settings' },
        loadComponent: () =>
          import('./features/admin/pages/dashboard/placeholder-page').then(
            (m) => m.PlaceholderPageComponent,
          ),
      },
    ],
  },
  // {
  //     path: "**",
  //     loadComponent: () => import('./shared/components/loading-screen/loading-screen').then(
  //         (m) => m.LoadingScreen
  //     )
  // },
  {
    path: 'pharmacy',
    canActivate: [authGuard],
    data: { roles: ['pharmacy'] },
    component: PharmacyLayout,
    children: [
      {
        path: '',
        pathMatch: 'full',
        redirectTo: 'dashboard',
      },
      {
        path: 'dashboard',
        data: { title: 'Dashboard' },
        loadComponent: () =>
          import('./features/pharmacy/pages/dashboard/pharmacy-dashboard').then(
            (m) => m.PharmacyDashboardComponent,
          ),
      },
      {
        path: 'settings',
        data: { title: 'Settings' },
        loadComponent: () =>
          import('./features/pharmacy/pages/settings/settings').then((m) => m.SettingsComponent),
      },
      {
        path: 'orders',
        data: { title: 'Order Management' },
        loadComponent: () =>
          import('./features/pharmacy/pages/order-management/order-management').then(
            (m) => m.OrderManagementComponent,
          ),
      },
      {
        path: 'sales',
        data: { title: 'Sales Management' },
        loadComponent: () =>
          import('./features/pharmacy/pages/sales-management/sales-management').then(
            (m) => m.SalesManagementComponent,
          ),
      },
      {
        path: 'inventory',
        data: { title: 'Inventory Management' },
        loadComponent: () =>
          import('./features/pharmacy/pages/inventory-management/inventory-management').then(
            (m) => m.InventoryManagementComponent,
          ),
      },
      {
        path: 'medicine',
        data: { title: 'Medicine Management' },
        loadComponent: () =>
          import('./features/pharmacy/pages/medicine-management/medicine-management').then(
            (m) => m.MedicineManageComponent,
          ),
      },
      {
        path: 'medicine/add-product',
        data: { title: 'Add Product' },
        loadComponent: () =>
          import('./features/pharmacy/pages/add-products/add-product').then(
            (m) => m.AddProductComponent,
          ),
      },
    ],
  },
];
