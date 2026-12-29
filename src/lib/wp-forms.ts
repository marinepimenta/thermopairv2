/**
 * Sends the site's forms to WordPress (Flywheel), where the free plugin
 * Contact Form 7 emails each submission to Thermopair and sends the customer
 * an automatic "we received your message" reply (its "Mail (2)").
 *
 * Configured at build time (GitHub Actions variables):
 *   NEXT_PUBLIC_WORDPRESS_API_URL        same REST root as the blog
 *   NEXT_PUBLIC_CF7_REQUEST_FORM_ID      numeric id of the "Service request" form
 *   NEXT_PUBLIC_CF7_CAREERS_FORM_ID      numeric id of the "Job application" form
 * Until they are set the forms behave as before (thank-you message only).
 * The form setup to paste into WordPress is in cms/contact-form-7/.
 */
const API = process.env.NEXT_PUBLIC_WORDPRESS_API_URL?.replace(/\/+$/, "");
const IDS = {
  request: process.env.NEXT_PUBLIC_CF7_REQUEST_FORM_ID,
  careers: process.env.NEXT_PUBLIC_CF7_CAREERS_FORM_ID,
};
/** Contact Form 7 version the hidden field reports; any recent value works. */
const CF7_VERSION = "6.2.7";

export type FormKind = keyof typeof IDS;
export type SendResult = "sent" | "not-configured" | "failed";

export const formsConnected = (kind: FormKind) => Boolean(API && IDS[kind]);

/** Works for both …/wp-json and …/?rest_route= roots: the route is appended as is. */
const endpoint = (id: string) => `${API}/contact-form-7/v1/contact-forms/${id}/feedback`;

/** WordPress reserves some names ("name"), so these fields go under another one. */
const RENAME: Record<string, string> = { name: "full-name", role: "job-role" };

export async function sendForm(kind: FormKind, fields: Record<string, string | boolean>): Promise<SendResult> {
  const id = IDS[kind];
  if (!API || !id) return "not-configured";
  const body = new FormData();
  for (const [k, v] of Object.entries(fields)) body.append(RENAME[k] ?? k, typeof v === "boolean" ? (v ? "Yes" : "No") : v);
  body.append("_wpcf7", id);
  body.append("_wpcf7_version", CF7_VERSION);
  body.append("_wpcf7_locale", "en_US");
  body.append("_wpcf7_unit_tag", `wpcf7-f${id}-o1`);
  body.append("_wpcf7_container_post", "0");
  try {
    const res = await fetch(endpoint(id), { method: "POST", body });
    const data = (await res.json().catch(() => ({}))) as { status?: string };
    return res.ok && data.status === "mail_sent" ? "sent" : "failed";
  } catch {
    return "failed";
  }
}
