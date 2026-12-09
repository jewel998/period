/** The collection of every share. A share holds who it is for, and everything about it lives under its id. */
export const SHARES = "shares";
export const INVITES = "invites";

export const sharePath = (shareId: string) => `${SHARES}/${shareId}`;
export const grantsPath = (shareId: string) => `${SHARES}/${shareId}/grants`;
export const grantPath = (shareId: string, scope: string) => `${SHARES}/${shareId}/grants/${scope}`;
export const viewPath = (shareId: string, scope: string) => `${SHARES}/${shareId}/views/${scope}`;
export const auditPath = (shareId: string, entryId: string) =>
  `${SHARES}/${shareId}/audit/${entryId}`;
export const invitePath = (token: string) => `${INVITES}/${token}`;
