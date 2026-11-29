import assert from "node:assert/strict";
import test from "node:test";
import { permissionCatalogue, systemRoles } from "../src/lib/rbac/catalogue";

test("system roles use unique names and only declared permissions", () => {
  const permissionKeys = new Set(permissionCatalogue.map((permission) => permission.key));
  const roleSlugs = systemRoles.map((role) => role.slug);

  assert.equal(new Set(roleSlugs).size, roleSlugs.length);
  assert.equal(systemRoles.length, 11);

  for (const role of systemRoles) {
    for (const grant of role.grants) assert.ok(permissionKeys.has(grant.key), `${role.slug} has an unknown permission`);
  }
});

test("founder receives the entire current permission catalogue", () => {
  const founder = systemRoles.find((role) => role.slug === "founder");
  assert.ok(founder);
  assert.equal(founder.grants.length, permissionCatalogue.length);
  assert.ok(founder.grants.every((grant) => grant.scope === "ORGANIZATION"));
});
