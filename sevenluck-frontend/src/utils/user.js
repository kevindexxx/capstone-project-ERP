export const USER_ROLES = ["admin", "superadmin"];

/**
 * Menyeragamkan bentuk user dari respons backend (`data.user`, `data`, atau
 * objek user langsung) agar seluruh aplikasi memakai kontrak yang sama.
 * Role tidak dikenal selalu jatuh ke "admin" demi keamanan.
 */
export function normalizeUser(value) {
  const user = value?.user ?? value ?? {};
  const rawRole = typeof user.role === "string" ? user.role.toLowerCase() : "";
  const name = typeof user.name === "string" ? user.name.trim() : "";
  const email = typeof user.email === "string" ? user.email : "";

  return {
    id: user.id ?? null,
    name: name || "Pengguna Sevenluck",
    email,
    role: USER_ROLES.includes(rawRole) ? rawRole : "admin",
    is_active: user.is_active !== false,
    created_at: user.created_at ?? null,
  };
}

export function getUserRoleLabel(role) {
  return role === "superadmin" ? "Superadmin" : "Admin";
}

export function getUserInitials(user) {
  const source = String(user?.name || user?.email || "").trim();
  const parts = source.split(/\s+/).filter(Boolean);

  if (parts.length === 0) return "SL";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();

  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function getUserContact(user) {
  return user?.email || "Akun internal Sevenluck";
}
