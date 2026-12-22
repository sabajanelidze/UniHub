const EMIS_BASE = "https://emis.campus.edu.ge";

// Allowed EMIS endpoints (whitelist to prevent abuse)
export const ALLOWED_ENDPOINTS = [
  // Profile & student data
  "/student/students/getDetails",
  "/student/chancellery/getUserInfo",
  "/student/registration/getStudentData",
  "/student/registration/getRegistrationBooks",
  "/student/registration/getProgram",
  "/student/registration/groupOption",
  // Grades & results
  "/student/result/get",
  "/student/card",
  "/student/getCardDetails",
  "/student/tables/getAcTables",
  // Program & registration
  "/student/arch/getProgram",
  "/student/program/get",
  "/student/arch/getStudentData",
  "/student/arch/getMyChoosdBooks",
  "/student/arch/getChooseBooks",
  "/student/arch/getRecoveryBooks",
  // Billing & finance
  "/student/billing/getActiveYearList",
  "/student/billing/getDetails",
  "/student/billing/getStudentGrants",
  "/student/billing/getStudentEvents",
  // Dashboard
  "/student/dashboardInfo",
];

/**
 * Full EMIS address for an endpoint, or null if it is not on the list.
 * The path is compared after the URL parser has cleaned it up, and must match
 * exactly. So the address we check is the address we call.
 */
export function resolveEmisUrl(endpoint: string): string | null {
  let url: URL;
  try {
    url = new URL(endpoint, EMIS_BASE);
  } catch {
    return null;
  }
  if (url.origin !== EMIS_BASE || url.username || url.password) return null;
  const path = url.pathname.replace(/\/$/, "");
  return ALLOWED_ENDPOINTS.includes(path) ? url.href : null;
}
