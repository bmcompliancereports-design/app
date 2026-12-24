/**
 * Keeps cruelty out of the greetings. Three outcomes:
 *   refuse  insults, threats, curses, slurs and sexual words never reach the queue
 *   care    signs of self-harm get a helpline, not a scolding
 *   doubt   could be a joke or a fair complaint, so a person decides
 * A word list cannot catch every unkind meaning. The moderator still reads everything before it is shown.
 */
const LEET: Record<string, string> = { "0": "o", "1": "i", "3": "e", "4": "a", "5": "s", "7": "t", "@": "a", $: "s", "!": "i" };

/** Every spelling worth checking: plain, with stretched letters shortened, and with s p a c e d letters joined. */
function readings(text: string): string[] {
  const base = text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase()
    .replace(/[^\s]+/g, (w) => (/\p{L}/u.test(w) ? w.replace(/[013457@$]|!(?=\p{L})/gu, (c) => LEET[c]!) : w));
  const joined = base.replace(/(?<![\p{L}])\p{L}(?:[\s.\-_*,|]+\p{L}(?![\p{L}])){2,}/gu, (m) => m.replace(/[^\p{L}]/gu, ""));
  const inside = base.replace(/(?<=\p{L})[._*|-](?=\p{L})/gu, "");
  return [base, joined, inside].flatMap((s) => [s, s.replace(/(\p{L})\1+/gu, "$1")]);
}
const words = (list: string) => new RegExp(`(?<![\\p{L}])(?:${list})(?![\\p{L}])`, "u");

const REFUSE = [
  // insults and swearing ("leche flan" is food)
  words("pu+ta+(?:ng\\w*|\\s*ina\\w*)?|p[*#]+ta|(?:pu)?tang\\s*ina\\w*|tangina\\w*|anak\\s+ng\\s+puta|amputa|ampota|g[*#]go|gag[oa]|kagaguhan|tarantad[oa]|ulol|ul[*]l|bobo|boba|kabobohan|tanga|katangahan|inutil|leche(?!\\s*(?:flan|plan))|letse|punyeta|pun?yemas|pak\\s*yu|pakshet|lintik|buwisit|bwisit|bwiset|peste|walang\\s*hiya|walanghiya|walang\\s+(?:kwenta|kuwenta|silbi)|hayop\\s+(?:ka|kayo|na\\s+(?:to|yan|iyan|ito))|mga\\s+hayop\\s+kayo|patay\\s*gutom|hampas\\s*lupa|salot|basura\\s+(?:ka|kayo)|mukhang?\\s+(?:unggoy|baboy|aso|pera)|pokpok|malandi|kupal|hindot|hinayupak|gunggong|engot|abnoy|mongoloid|retard(?:ed)?"),
  words("f+[u*#]+c?k\\w*|wtf|stfu|sh[i*#]+t\\w*|bullshit|b[i*#]tch\\w*|as+hole\\w*|bastard\\w*|cunt|whore|slut\\w*|moron|idiot\\w*|stupid\\w*|loser\\w*|nigg\\w*|fag+ot\\w*"),
  // sexual
  words("kantot\\w*|iyot\\w*|jakol\\w*|puke|pekpek|titi|burat|bayag|tamod|chupa\\w*|porn\\w*|nudes?|gahas\\w*|ginahasa|rape\\w*"),
  // threats and violence
  words("pap?atayin\\w*|pinapatay|patayin\\s+(?:ka|kita|ko|kayo|natin|namin|sya|siya|sila)|saksakin\\w*|sasaksakin|barilin|babarilin|bugbugin|bubugbugin|sasaktan\\s+(?:ka|kita|ko|kayo|sya|siya)|susunugin|sunugin\\s+(?:ka|kayo|ko|natin|ang\\s+bahay)|bobombahin|humanda\\s+(?:ka|kayo)|lagot\\s+kayo|may\\s+kalalagyan\\s+(?:ka|kayo)|babalikan\\s+kita|ipapakulam|kukulamin"),
  words("(?:i(?:'?l+| wil+)?|we(?:'?l+| wil+)?|gon+a|going to)\\s+(?:kil+|hurt|shoot|stab|burn)\\s+(?:you|u|them|him|her)|kil+\\s+(?:you|yourself|yourselves|them|him|her)|kys|(?:hope|wish)\\s+(?:you|u|they|he|she)(?:\\s+al+)?\\s+(?:die|sufer|suffer|rot)|(?:go|just)\\s+die|drop\\s+dead"),
  // curses, ill will, hate
  words("(?:sana|dapat)\\s+(?:ay\\s+)?(?:mamatay|mawala|maghirap|malasin|masunog|maaksidente|magkasakit|makulong|mabulok)\\s+(?:ka|kayo|na\\s+(?:ka|kayo|sila|siya|sya)|sila|siya|sya|lahat)|mamatay\\s+(?:ka|kayo|na\\s+(?:ka|kayo|sila|siya|sya))|(?:i)?sinusumpa\\s+(?:ko|kita|kayo)|isumpa|sumpain\\s+(?:ka|kayo|nawa)|sa\\s+impy?erno|go\\s+to\\s+hel+|burn\\s+in\\s+hel+|rot\\s+in\\s+hel+|damn\\s+you|(?:i\\s+)?hate\\s+(?:you|u|them|this|christmas|al+)|kinamumuhian|kinasusuklaman|nasusuklam|galit\\s+(?:ako|kami)\\s+sa\\s+(?:iyo|inyo|yo|kanila|lahat)|lumayas\\s+(?:ka|kayo)|hail\\s+satan"),
];
const CARE = words("(?:gusto|nais)\\s+(?:ko|kong)(?:\\s+na(?:ng)?)?\\s+(?:mamatay|mawala|magpakamatay)|magpapakamatay|magpakamatay|ayaw?\\s*(?:ko)?\\s*(?:na|nang)\\s+(?:nang\\s+)?mabuhay|ayoko\\s+(?:na|nang)\\s+(?:nang\\s+)?mabuhay|tatapusin\\s+ko\\s+na\\s+(?:ang\\s+)?(?:buhay|lahat)|suicid\\w*|kil+\\s+my\\s*self|kil+ing\\s+my\\s*self|want\\s+to\\s+die|wana\\s+die|end\\s+my\\s+life");
const DOUBT = words("galit|inis|naiinis|pangit|panget|plastik|sinungaling|magnanakaw|kurakot|corrupt\\w*|korap|kapal\\s+ng\\s+mukha|makapal\\s+ang\\s+mukha|epal|chismos[oa]|tsismos[oa]|karma|demonyo\\w*|satanas|malas|mamatay|patayin|barilin|impy?erno|hel+|hate|ayoko\\s+sa|bayaran\\s+mo|kabit|manloloko|lumayas|layas|tae|ew+|yuck|ugly|gun|baril|bomba|droga|shabu");

export type Tone = "kind" | "refuse" | "care" | "doubt";
export function tone(text: string): Tone {
  const all = readings(text), any = (r: RegExp) => all.some((s) => r.test(s));
  return any(CARE) ? "care" : REFUSE.some(any) ? "refuse" : any(DOUBT) ? "doubt" : "kind";
}
export const TONE_SAY = {
  refuse: "Mabubuting salita lang ang tinatanggap natin dito. Pakipalitan ang masakit o masamang bahagi, tapos ipadala ulit.",
  care: "Mukhang mabigat ang dinadala mo ngayon. Hindi ka nag-iisa. Puwede kang tumawag sa NCMH Crisis Hotline, 1553. Bukas 24 oras, at libre kung landline ang gamit.",
  name: "Pakipalitan ang pangalan. Mabubuting salita lang ang tinatanggap natin dito.",
} as const;
