export const ADMIN_COOKIE_NAME = "admin_token";
export const ADMIN_COOKIE_VALUE = "authenticated";

export const ADMIN_TRIBES = ["VOID COLLECTIVE", "SOLAR REBELS", "EARTH NOMADS"] as const;
export const ADMIN_SIZES = ["XS", "S", "M", "L", "XL", "XXL"] as const;

export function isAdminAuthenticated(token: string | undefined) {
  return token === ADMIN_COOKIE_VALUE;
}
