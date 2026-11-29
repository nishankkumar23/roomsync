export const permissionScopes = ["SELF", "ASSIGNED", "DEPARTMENT", "CITY", "ORGANIZATION"] as const;
export type PermissionScopeName = (typeof permissionScopes)[number];

export const permissionCatalogue = [
  { key: "account.read.self", category: "account", description: "View the signed-in account." },
  { key: "profile.update.self", category: "account", description: "Update the signed-in profile." },
  { key: "properties.read", category: "properties", description: "View non-public property records in the permitted scope." },
  { key: "properties.create.own", category: "properties", description: "Create a property owned by the signed-in user." },
  { key: "properties.update.own", category: "properties", description: "Edit a property owned by the signed-in user." },
  { key: "properties.manage", category: "properties", description: "Manage property records in the permitted scope." },
  { key: "properties.verify", category: "properties", description: "Verify or reject property records in the permitted scope." },
  { key: "users.read", category: "users", description: "View user records in the permitted scope." },
  { key: "users.manage", category: "users", description: "Suspend or reactivate user records in the permitted scope." },
  { key: "employees.read", category: "employees", description: "View employee records in the permitted scope." },
  { key: "employees.manage", category: "employees", description: "Invite, update or deactivate employees in the permitted scope." },
  { key: "roles.read", category: "access", description: "View roles and their grants." },
  { key: "roles.manage", category: "access", description: "Create roles and assign roles in the permitted scope." },
  { key: "permissions.read", category: "access", description: "View the permission catalogue." },
  { key: "audit.read", category: "audit", description: "View audit records in the permitted scope." },
  { key: "support.read", category: "support", description: "View support cases in the permitted scope." },
  { key: "support.manage", category: "support", description: "Manage support cases in the permitted scope." },
  { key: "marketing.read", category: "marketing", description: "View marketing work in the permitted scope." },
  { key: "marketing.manage", category: "marketing", description: "Manage campaigns in the permitted scope." },
  { key: "finance.read", category: "finance", description: "View financial records in the permitted scope." },
  { key: "finance.manage", category: "finance", description: "Manage financial records in the permitted scope." },
  { key: "analytics.read", category: "analytics", description: "View business analytics in the permitted scope." },
  { key: "tasks.read", category: "tasks", description: "View tasks in the permitted scope." },
  { key: "tasks.manage", category: "tasks", description: "Create and assign tasks in the permitted scope." },
  { key: "notifications.manage", category: "notifications", description: "Manage operational notifications in the permitted scope." },
  { key: "technical.manage", category: "technical", description: "Manage application technical operations." },
  { key: "organization.manage", category: "organization", description: "Manage organization-wide settings and founder-level controls." },
] as const;

export type PermissionKey = (typeof permissionCatalogue)[number]["key"];

type RoleGrant = { key: PermissionKey; scope: PermissionScopeName };
type SystemRoleDefinition = {
  slug: string;
  name: string;
  description: string;
  grants: readonly RoleGrant[];
};

const organization = (keys: readonly PermissionKey[]): readonly RoleGrant[] =>
  keys.map((key) => ({ key, scope: "ORGANIZATION" }));

const allPermissionKeys = permissionCatalogue.map((permission) => permission.key);
const nonFounderPermissionKeys = allPermissionKeys.filter((key) => key !== "organization.manage");

export const systemRoles: readonly SystemRoleDefinition[] = [
  {
    slug: "founder",
    name: "Founder / Super Admin",
    description: "Full organization control, including founder-only settings.",
    grants: organization(allPermissionKeys),
  },
  {
    slug: "cofounder",
    name: "Co-founder",
    description: "Organization-wide operating authority without founder-only settings.",
    grants: organization(nonFounderPermissionKeys),
  },
  {
    slug: "general-admin",
    name: "General Admin",
    description: "Organization-wide administrative operations.",
    grants: organization([
      "users.read", "users.manage", "employees.read", "employees.manage", "roles.read", "properties.read",
      "properties.manage", "properties.verify", "support.read", "support.manage", "analytics.read", "tasks.read",
      "tasks.manage", "notifications.manage", "audit.read",
    ]),
  },
  {
    slug: "operations-manager",
    name: "Operations Manager",
    description: "Property and operational task management.",
    grants: organization([
      "properties.read", "properties.manage", "properties.verify", "employees.read", "tasks.read", "tasks.manage",
      "analytics.read", "support.read",
    ]),
  },
  {
    slug: "property-verification-executive",
    name: "Property Verification Executive",
    description: "Assigned property verification work.",
    grants: [
      { key: "properties.read", scope: "ASSIGNED" },
      { key: "properties.verify", scope: "ASSIGNED" },
      { key: "tasks.read", scope: "ASSIGNED" },
      { key: "tasks.manage", scope: "ASSIGNED" },
    ],
  },
  {
    slug: "support-executive",
    name: "Support Executive",
    description: "Assigned customer and partner support work.",
    grants: [
      { key: "support.read", scope: "ASSIGNED" },
      { key: "support.manage", scope: "ASSIGNED" },
      { key: "tasks.read", scope: "ASSIGNED" },
      { key: "tasks.manage", scope: "ASSIGNED" },
    ],
  },
  {
    slug: "marketing-manager",
    name: "Marketing Manager",
    description: "Organization-wide marketing operations and reporting.",
    grants: organization(["marketing.read", "marketing.manage", "analytics.read", "tasks.read", "tasks.manage"]),
  },
  {
    slug: "finance-manager",
    name: "Finance Manager",
    description: "Organization-wide financial operations and reporting.",
    grants: organization(["finance.read", "finance.manage", "analytics.read", "tasks.read", "tasks.manage"]),
  },
  {
    slug: "technical-admin",
    name: "Technical Admin",
    description: "Technical operations and read-only access-control visibility.",
    grants: organization(["technical.manage", "roles.read", "permissions.read", "audit.read"]),
  },
  {
    slug: "property-owner",
    name: "Property Owner / Partner",
    description: "Own-property listing access.",
    grants: [
      { key: "account.read.self", scope: "SELF" },
      { key: "profile.update.self", scope: "SELF" },
      { key: "properties.create.own", scope: "SELF" },
      { key: "properties.read", scope: "SELF" },
      { key: "properties.update.own", scope: "SELF" },
    ],
  },
  {
    slug: "customer",
    name: "Customer",
    description: "Customer account access.",
    grants: [
      { key: "account.read.self", scope: "SELF" },
      { key: "profile.update.self", scope: "SELF" },
    ],
  },
];
