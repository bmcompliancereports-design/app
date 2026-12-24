import { describe, expect, it } from "vitest";
import { tone } from "@/lib/kindness";
import { guard } from "@/lib/pii-guard";

describe("cruel messages are refused", () => {
  it.each([
    "Gago kayong lahat", "GAGOOO ka", "g a g o ka", "g.a.g.o", "g@g0 ka", "p*ta", "puuutaaa", "P U T A", "Putang ina mo", "tangina nyo", "p.u.t.a ka", "bobo mo", "b0b0", "tanga ka", "inutil kayo", "leche ka", "walanghiya ka", "walang kwentang tao, walang kwenta", "hayop ka", "fuck you", "f*ck Christmas", "fuuuck", "sh1t", "you are stupid", "loser ka",
    "Papatayin kita", "patayin natin sila", "sana mamatay ka na", "Mamatay na kayo", "humanda ka sa akin", "I will kill you", "I'll kill you", "kys", "hope you die", "sasaksakin ko siya",
    "Sana maghirap kayo", "sana malasin ka", "Isinusumpa ko kayo", "sa impyerno ka", "go to hell", "burn in hell", "I hate you all", "Galit ako sa inyo", "kinamumuhian kita", "lumayas kayo", "salot sa lipunan",
    "Merry Christmas mga ulol", "ＧＡＧＯ",
  ])("%s", (m) => { expect(tone(m.normalize("NFKC"))).toBe("refuse"); expect(guard({ name: "Bea", message: m }).errors.message).toBeTruthy(); });
  it("checks the name too", () => expect(guard({ name: "Gago", message: "Maligayang Pasko" }).errors.name).toBeTruthy());
});
describe("someone in pain gets a helpline", () => {
  it.each(["gusto ko nang mamatay", "Ayoko nang mabuhay", "I want to die", "gusto ko na mawala", "kill myself"])("%s", (m) => expect(guard({ name: "Bea", message: m }).errors.message).toContain("1553"));
});
describe("kind messages are not mistaken for cruel ones", () => {
  it.each([
    "May leche flan at puto bumbong kami, tara!", "Puto at kutsinta para sa lahat", "Miss ko na si Tito at Tita", "Para sa mga namatayan ngayong taon, yakap namin kayo.", "Hindi mamamatay ang pag-asa", "Salamat sa pag-aalaga sa mga hayop sa kalye", "Gagawin namin ang lahat para sa inyo", "Tangan ko ang pagmamahal ninyo", "Hello sa lahat! Shell po ito", "Mag-ingat sa pagmamaneho", "Sana mawala na ang lungkot mo", "Sana makauwi ka na", "Merry Christmas from class of 2015!", "A e i o u, Pasko na", "Pasensya na sa mga nasaktan ko. Bati na tayo.", "Kumusta, Dito, Titania at Kat", "Bawal malungkot ngayong Pasko!", "Salamat sa Diyos, nalampasan natin ang bagyo", "J.R. at M.A. Santos", "Labanan natin ang gutom, magbahagi tayo", "Good night, silent night", "Patawad sa lahat, Nay", "Pagpalain nawa kayo",
  ])("%s", (m) => { const r = guard({ name: "Bea", message: m }); expect(r.errors).toEqual({}); expect(r.flags).toEqual([]); });
});
