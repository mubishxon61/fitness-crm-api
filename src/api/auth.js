/**
 * Auth API (Mocked Locally)
 */

import { setToken, getToken } from "./client.js";

/**
 * Login qilish.
 * Muvaffaqiyatli bo'lsa token saqlanadi va user ob'ekti qaytariladi.
 */
export async function loginApi(phone, password) {
  // Simulate network latency
  await new Promise((resolve) => setTimeout(resolve, 800));

  if (phone === "+998901112233" && password === "admin123") {
    const user = { id: "admin-id", fullName: "SuperAdmin", role: "superadmin", phone };
    setToken("mock-token-superadmin");
    return user;
  } else if (phone === "+998907778899" && password === "reception123") {
    const user = { id: "reception-id", fullName: "Receptionist", role: "reception", phone };
    setToken("mock-token-reception");
    return user;
  } else {
    throw new Error("Telefon raqami yoki parol noto'g'ri");
  }
}

/**
 * Logout
 */
export async function logoutApi() {
  setToken(null);
}
