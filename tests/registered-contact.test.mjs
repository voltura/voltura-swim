import test from "node:test";
import assert from "node:assert/strict";
import { receptionContact } from "../scripts/registered-contact.mjs";

test("reception collects contact text within the selected facility block", () => {
  const page = '<main><p>Telefon: 0451-26 82 25</p><p>info@pool.se</p></main><footer><a href="tel:08123456">08123456</a></footer>';
  const contact = receptionContact(page, "main", "https://example.org/pool");
  assert.equal(contact.phone, "0451-26 82 25");
  assert.equal(contact.email, "info@pool.se");
  assert.equal(receptionContact(page, ".missing", "https://example.org/pool"), undefined);
  assert.equal(receptionContact("<main><p>info@pool.se</p><p>other@pool.se</p></main>", "main", "https://example.org/pool"), undefined);
});
