import { describe, expect, it } from "vitest";
import { guard } from "@/lib/pii-guard";
const g = (message: string, o = {}) => guard({ name: "Aling Nena", message, ...o });

describe("pii-guard blocks private details", () => {
  it.each([
    "Tawag kayo 09171234567", "text mo ako 0917 123 4567", "+63 917-123-4567", "(049) 536 1234", "０９１７１２３４５６７",
    "0917\u200b123\u200b4567", "juan@example.com po", "punta kayo sa https://fb.com/x", "tingnan bit.ly/abc", "follow @juan_dc",
    "Nakatira kami sa Blk 3 Lot 12", "123 Opal Street", "House no. 45 kami",
  ])("%s", (m) => expect(g(m).errors.message).toBeTruthy());
  it("checks every field", () => {
    expect(g("Maligayang Pasko po", { name: "09171234567" }).errors.name).toBeTruthy();
  });
});
describe("pii-guard lets real greetings through", () => {
  it.each([
    "Maligayang Pasko po sa lahat ng taga-Batong Malake!", "Salamat sa 2026. Sana masagana ang 2027!", "Paskong 2026-2027 na!",
    "Mahal ko kayo, Nanay at Tatay. 25 taon na tayo rito.", "Pagbati mula sa Opal Street!", "Para sa kapitbahay: salamat sa ulam. ❤️ 👨‍👩‍👧",
    "Merry Christmas po.Salamat sa lahat", "Kita tayo 12/25/2026!", "Ingat sa kalsada, mga ka-barangay.",
  ])("%s", (m) => { const r = g(m); expect(r.errors).toEqual({}); expect(r.flags).toEqual([]); });
  it("keeps the writer's words, only tidying spaces", () => expect(g("  Maligayang   Pasko\n\n\n\npo  ").clean.message).toBe("Maligayang Pasko\n\npo"));
  it("counts characters the way people do", () => {
    expect(g("❤".repeat(240)).errors.message).toBeUndefined();
    expect(g("a".repeat(241)).errors.message).toBeTruthy();
  });
  it("rejects empty", () => expect(g("  ").errors.message).toBeTruthy());
});
describe("pii-guard flags for the moderator", () => {
  it.each([["Pa-GCash naman po", "pera o donasyon"], ["Iboto si Juan!", "pampulitika"], ["Kurakot ang iba diyan", "baka negatibo"], ["Galit pa rin ako kay Jun", "baka negatibo"]])("%s", (m, f) => {
    expect(g(m).errors).toEqual({}); expect(g(m).flags).toContain(f);
  });
});
describe("every greeting has a sender", () => {
  it.each(["", "  ", "Anonymous", "anon", "Walang pangalan", "❤️", "123"])("refuses %j", (name) => expect(g("Maligayang Pasko po", { name }).errors.name).toBeTruthy());
  it.each(["Aling Nena", "Ñeca", "Kuya J.R.", "Pamilya Santos", "Lola", "Anonas Family"])("accepts %s", (name) => expect(g("Maligayang Pasko po", { name }).errors.name).toBeUndefined());
});
