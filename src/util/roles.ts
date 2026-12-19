import type { TFunction } from 'i18next';

export const ROLES_BY_RANK = ['admin', 'facilitador', 'brigadista'] as const;

type KnownRole = (typeof ROLES_BY_RANK)[number];

const isKnownRole = (name: string): name is KnownRole => ROLES_BY_RANK.includes(name as KnownRole);

const rankOf = (name: string) => {
  const rank = ROLES_BY_RANK.indexOf(name as KnownRole);
  return rank === -1 ? ROLES_BY_RANK.length : rank;
};

export const sortRolesByRank = <T extends { name: string }>(roles: T[]): T[] =>
  roles.toSorted((a, b) => rankOf(a.name) - rankOf(b.name) || a.name.localeCompare(b.name));

export const roleLabel = (name: string, t: TFunction<'translation'>): string =>
  isKnownRole(name) ? t(`roles.${name}`) : name;
