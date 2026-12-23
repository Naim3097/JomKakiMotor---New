import type { Access, FieldAccess } from "payload";

/**
 * Two roles. An Admin can do everything, including inviting and removing
 * other users. An Editor can change content and stock but cannot manage
 * users. The first account created through /admin is always an Admin.
 */
export type Role = "admin" | "editor";

type WithRole = { role?: Role | null } | null | undefined;

export const isAdmin: Access = ({ req: { user } }) => (user as WithRole)?.role === "admin";

export const isAdminField: FieldAccess = ({ req: { user } }) =>
  (user as WithRole)?.role === "admin";

export const isLoggedIn: Access = ({ req: { user } }) => Boolean(user);

/** Hides one field from the public API; the admin still shows it. */
export const isLoggedInField: FieldAccess = ({ req: { user } }) => Boolean(user);

export const isAdminOrSelf: Access = ({ req: { user } }) => {
  if (!user) return false;
  if ((user as WithRole)?.role === "admin") return true;
  return { id: { equals: user.id } };
};

export const anyone: Access = () => true;

/**
 * For collections with drafts: the public site only ever sees published
 * documents, while anyone signed in to the admin can see drafts as well.
 */
export const publishedOrLoggedIn: Access = ({ req: { user } }) => {
  if (user) return true;
  return { _status: { equals: "published" } };
};
