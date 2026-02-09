const ROLES = [
  "ADMIN",
  "BUSINESS_APPROVER",
  "BUSINESS_USER",
  "FINANCE_MANAGER",
  "HIRING_MANAGER",
  "IT_VENDOR",
  "PROCUREMENT_MANAGER",
  "RESOURCE_MANAGER",
  "VENDOR_MANAGER"
] as const;
type Role = (typeof ROLES)[number];

export const isValidRole = (role: string): boolean => {
  return ROLES.includes(role as Role);
};
