import type { PropsWithChildren } from 'react';
import { useTranslation } from 'react-i18next';
import { Navigate } from 'react-router';

import type { UserTypes } from '../constants';
import useUser from '../hooks/useUser';
import type { IUser } from '../schemas/auth';

export interface ProtectedRouteProps extends PropsWithChildren {
  requiredUserType?: UserTypes;
  requiredPermission?: string;
}

const isOfType = (_user: IUser, _requiredUserType: UserTypes) => true;

export default function ProtectedRoute({ children, requiredUserType, requiredPermission }: ProtectedRouteProps) {
  const user = useUser();
  const { t } = useTranslation('translation');

  if (!user) return <Navigate to="/login" replace />;
  if (requiredPermission && !user.permissions?.includes(requiredPermission)) return <Navigate to="/" replace />;
  if (requiredUserType && isOfType(user, requiredUserType)) {
    throw new Error(t('errors.unauthorized'));
  }

  return <>{children}</>;
}
