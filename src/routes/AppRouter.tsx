import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Suspense } from 'react';
import { Outlet, createBrowserRouter, redirect } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import BaseLayout from '../layout/BaseLayout';

import MuiTheme from '../mui-theme';

import SignInPage from '../pages/auth/SignInPage';

import LangContextProvider from '../providers/LangContextProvider';
import StateContextProvider from '../providers/StateContextProvider';

import HouseBlockList from '@/components/list/HouseBlockList';
import TeamList from '@/components/list/TeamsList';
import TeamMembersPage from '@/pages/admin/TeamMembersPage';
import AppHome from '@/pages/AppHome';
import NewPasswordPage from '@/pages/auth/NewPasswordPage';
import ResetPasswordPage from '@/pages/auth/ResetPasswordPage';
import ValidateCodePage from '@/pages/auth/ValidateCodePage';
import LoadCity from '@/pages/loader/LoadCity';
import { LoadVisit } from '@/pages/loader/LoadVisit';
import MyCity from '@/pages/my-city/MyCityPage';
import MyCommunity from '@/pages/my-community/MyCommunityPage';
import HeatMapPage from '@/pages/reports/HeatMapPage';
import SitesPage from '@/pages/reports/SitesPage';
import VisitPage from '@/pages/reports/VisitPage';
import VisitDetailedPage from '@/pages/reports/VisitDetailedPage';
import VisitsList from '@/pages/visits/VisitsPage';
import CityList from '../components/list/CityList';
import OrganizationList from '../components/list/OrganizationList';
import RoleList from '../components/list/RoleList';
import SpecialPlaceList from '../components/list/SpecialPlacesList';
import UserList from '../components/list/UserList';
import PageLayout from '../layout/PageLayout';
import RouterErrorPage from '../pages/RouterErrorPage';
import BaseAdminPage from '../pages/admin/BaseAdminPage';
import CreateAccountPage from '../pages/auth/CreateAccountPage';
import CreateSuccessPage from '../pages/auth/CreateSuccess';
import LoadUser from '../pages/loader/LoadUser';
import Loader from '../themed/loader/Loader';
import ProtectedRoute from './ProtectedRoute';
import { VISITS_BULK_UPLOAD } from '@/constants/permissions';
import UploadVisitsPage from '@/pages/upload-visits/UploadVisitsPage';
import UploadVisitsSuccessPage from '@/pages/upload-visits/UploadVisitsSuccessPage';

// Create a React Query client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 5, // 5 seconds
    },
  },
});

const router = createBrowserRouter([
  {
    path: '/',
    element: (
      <PageLayout>
        <AppHome />
      </PageLayout>
    ),
    errorElement: <RouterErrorPage />,
  },
  {
    path: 'my-city',
    element: (
      <ProtectedRoute>
        <PageLayout>
          <MyCity />
        </PageLayout>
      </ProtectedRoute>
    ),
  },
  {
    path: 'my-community',
    element: (
      <ProtectedRoute>
        <PageLayout>
          <MyCommunity />
        </PageLayout>
      </ProtectedRoute>
    ),
    errorElement: <RouterErrorPage />,
  },
  {
    path: 'visits',
    element: (
      <ProtectedRoute>
        <PageLayout>
          <Outlet />
        </PageLayout>
      </ProtectedRoute>
    ),
    errorElement: <RouterErrorPage />,
    children: [
      { index: true, element: <VisitsList /> },
      { path: ':id/edit', element: <LoadVisit /> },
    ],
  },
  {
    path: 'upload-visits',
    element: (
      <ProtectedRoute requiredPermission={VISITS_BULK_UPLOAD}>
        <PageLayout>
          <Outlet />
        </PageLayout>
      </ProtectedRoute>
    ),
    errorElement: <RouterErrorPage />,
    children: [
      { index: true, element: <UploadVisitsPage /> },
      { path: 'success', element: <UploadVisitsSuccessPage /> },
    ],
  },
  {
    path: 'reports',
    element: (
      <ProtectedRoute>
        <PageLayout>
          <Outlet />
        </PageLayout>
      </ProtectedRoute>
    ),
    errorElement: <RouterErrorPage />,
    children: [
      {
        path: 'sites',
        element: <SitesPage />,
      },
      {
        path: 'heat-map',
        element: <HeatMapPage />,
      },
      {
        path: 'visits',
        element: <VisitPage />,
        errorElement: <RouterErrorPage />,
      },
      {
        path: 'visits-detailed',
        element: <VisitDetailedPage />,
        errorElement: <RouterErrorPage />,
      },
    ],
  },
  {
    path: '/admin',
    element: <BaseAdminPage />,
    children: [
      {
        path: 'organizations',
        element: <OrganizationList />,
      },
      {
        path: 'roles',
        element: <RoleList />,
      },
      {
        path: 'users',
        element: <UserList />,
      },
      {
        path: 'users/:id/edit',
        element: <LoadUser />,
      },
      {
        path: 'cities',
        element: <CityList />,
      },
      {
        path: 'cities/:id/edit',
        element: <LoadCity />,
      },
      {
        path: 'special-places',
        element: <SpecialPlaceList />,
      },
      {
        path: 'brigades',
        element: <TeamList />,
      },
      {
        path: 'brigades/:id/members',
        element: <TeamMembersPage />,
      },
      {
        path: 'teams',
        loader: () => redirect('/admin/brigades'),
      },
      {
        path: 'teams/:id/members',
        loader: ({ params }) => redirect(`/admin/brigades/${params.id}/members`),
      },
      {
        path: 'house-blocks',
        element: <HouseBlockList />,
      },
    ],
    errorElement: <RouterErrorPage />,
  },
  {
    path: '/login',
    element: (
      <BaseLayout auth={false}>
        <SignInPage />
      </BaseLayout>
    ),
    errorElement: <RouterErrorPage />,
  },
  {
    path: '/register',
    element: (
      <BaseLayout>
        <CreateAccountPage />
      </BaseLayout>
    ),
    errorElement: <RouterErrorPage />,
  },
  {
    path: '/register-success',
    element: (
      <BaseLayout>
        <CreateSuccessPage />
      </BaseLayout>
    ),
    errorElement: <RouterErrorPage />,
  },
  {
    path: '/reset-password',
    element: (
      <BaseLayout auth={false}>
        <ResetPasswordPage />
      </BaseLayout>
    ),
    errorElement: <RouterErrorPage />,
  },
  {
    path: '/validate-code',
    element: (
      <BaseLayout auth={false}>
        <ValidateCodePage />
      </BaseLayout>
    ),
    errorElement: <RouterErrorPage />,
  },
  {
    path: '/new-password',
    element: (
      <BaseLayout auth={false}>
        <NewPasswordPage />
      </BaseLayout>
    ),
    errorElement: <RouterErrorPage />,
  },
]);

export function AppRouter() {
  return (
    <MuiTheme>
      <Suspense fallback={<Loader />}>
        <StateContextProvider>
          <LangContextProvider>
            <QueryClientProvider client={queryClient}>
              <RouterProvider router={router} />
              {/* <ReactQueryDevtools initialIsOpen={false} /> */}
            </QueryClientProvider>
          </LangContextProvider>
        </StateContextProvider>
      </Suspense>
    </MuiTheme>
  );
}

export default AppRouter;
