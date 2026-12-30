// Every live-product still the campaign uses. One entry = one PNG in captures/.
// Steps run in order. n values are animation frames at 60 fps on a hand-stepped clock, so each state is repeatable.
//   close sel (dismiss promo bar) | frac sel f (scroll a tall section to fraction f) | click sel | wait ms (real time) | jump sel offsetPx | freeze | tick n | down sel | moveBy dx dy | path [[fx,fy]..] n (viewport fractions, pointer stays down) | up
export const M = { w: 390, h: 844, dpr: 2 }, D = { w: 1440, h: 900, dpr: 2 };
export const URLS = {
  habi: 'https://habi-loom.vercel.app/?guest=Ninang+Cora&seats=3',
  hamog: 'https://hamog-gstudio.vercel.app/',
  escolta: 'https://escolta-nocturne-dial.vercel.app/',
  amalfi: 'https://amalfi-beach-club.vercel.app/?demo=clean',
  hardin: 'https://hardin-gstudio.vercel.app/',
  intramuros: 'https://casa-intramuros-gstudio.vercel.app/',
  piedra: 'https://casa-de-piedra-nine.vercel.app/?guest=Ninang+Cora&seats=3',
};
const open = ['click', '#open'], shut = ['close', '#s-x'];
export const SHOTS = {
  'habi-mobile-2x':          { suite: 'habi', view: M, state: 'loaded, reservation visible', measure: '#gate .who', steps: [] },
  'habi-pull40-mobile-2x':   { suite: 'habi', view: M, state: 'thread pulled 40% (89 px drag; pull = 89/200*0.9)', steps: [['freeze'], ['down', '#open'], ['moveBy', 0, 89], ['tick', 2]] },
  'habi-desktop-2x':         { suite: 'habi', view: D, state: 'loaded, reservation visible', measure: '#gate .who', steps: [] },
  'habi-pull40-desktop-2x':  { suite: 'habi', view: D, state: 'thread pulled 40% (89 px drag)', steps: [['freeze'], ['down', '#open'], ['moveBy', 0, 89], ['tick', 2]] },
  'habi-name-tala-desktop-2x':  { suite: 'habi', view: D, state: 'opened, first name woven', steps: [open, ['wait', 5000], ['frac', '#run', 0.30], shut] },
  'habi-name-elias-desktop-2x': { suite: 'habi', view: D, state: 'opened, second name woven', steps: [open, ['wait', 5000], ['frac', '#run', 0.85], shut] },
  'habi-venue-mobile-2x':    { suite: 'habi', view: M, state: 'opened, venue facts', steps: [open, ['wait', 6000], ['jump', '.facts', 90], shut] },
  'habi-attire-mobile-2x':   { suite: 'habi', view: M, state: 'opened, dye chooser', steps: [open, ['wait', 6000], ['jump', '.dress', 60], shut] },
  'habi-reply-mobile-2x':    { suite: 'habi', view: M, state: 'opened, reply form (never submitted)', steps: [open, ['wait', 6000], ['jump', '#form', 90], shut] },
  'amalfi-desktop-2x':       { suite: 'amalfi', view: D, state: 'film rolled', steps: [['click', '#seal'], ['wait', 6000]] },
  'amalfi-mobile-2x':        { suite: 'amalfi', view: M, state: 'film rolled, coastal frame', steps: [['click', '#seal'], ['wait', 6000]] },
  'amalfi-attire-mobile-2x': { suite: 'amalfi', view: M, state: 'film rolled, attire page', steps: [['click', '#seal'], ['wait', 5000], ['jump', '#attire', 0]] },
  'amalfi-gate-mobile-2x':  { suite: 'amalfi', query: '?demo=clean&guest=Ninang+Cora&seats=3', view: M, state: 'closed cover, real film button', steps: [] },
  'amalfi-gate-variant-mobile-2x': { suite: 'amalfi', query: '?demo=clean&brand=Miguel+%26+Clara&accent=5C101C&guest=Ninang+Cora&seats=3', view: M, state: 'same suite, names and accent changed by the product\'s own preview link', steps: [] },
  'amalfi-weekend-mobile-2x': { suite: 'amalfi', view: M, state: 'film rolled, Saturday tab of the weekend schedule', steps: [['click', '#seal'], ['wait', 5000], ['jump', '#weekend', 60], ['click', '#tab-1'], ['wait', 1500]] },
  'escolta-gate-mobile-2x': { suite: 'escolta', query: '?guest=Ninang+Cora&seats=3', view: M, state: 'doors closed, brass dial', steps: [] },
  'habi-reply-two-mobile-2x': { suite: 'habi', query: '?brand=Tala+%26+Elias&guest=Ninang+Cora&seats=3&demo=clean', view: M, state: 'preview mode: Cora says yes, 2 of 3 seats, not yet sent', steps: [open, ['wait', 5000], shut, ['jump', '#form', 90], ['js', "document.querySelector('input[name=going][value=\"1\"]').click(); document.querySelector('#less').click()"], ['wait', 600], ['jump', '#going', 200]] },
  'habi-desk-cora-mobile-2x': { suite: 'habi', query: '?brand=Tala+%26+Elias&guest=Ninang+Cora&seats=3&demo=clean', view: M, state: 'preview mode: Host Desk after Cora replies. Preview replies stay on the page and are never sent', steps: [open, ['wait', 5000], shut, ['jump', '#form', 90], ['js', "document.querySelector('input[name=going][value=\"1\"]').click(); document.querySelector('#less').click()"], ['wait', 600], ['js', "document.querySelector('#send').click()"], ['wait', 3500], ['js', "document.querySelector('#host').click()"], ['wait', 1500]] },
  'habi-desk-mobile-2x':    { suite: 'habi', view: M, state: 'Host Desk, product sample data', steps: [open, ['wait', 5000], shut, ['js', "document.querySelector('#host').click()"], ['wait', 1200], ['js', "document.querySelector('#peek').click()"], ['wait', 1500]] },
  'escolta-turned-mobile-2x': { suite: 'escolta', view: M, state: 'doors open, inner dial turned once, walking couple', steps: [['click', '#knob'], ['wait', 5000], ['close', '#b-x'], ['freeze'], ['path', [[.88,.84],[.12,.80]], 64], ['up'], ['tick', 60], ['close', '#b-x'], ['tick', 40]] },
  'hamog-midwipe-mobile-2x': { suite: 'hamog', view: M, state: 'mid-wipe, pointer still down', steps: [['click', '[data-w=en]'], ['wait', 2600], ['freeze'], ['tick', 12], ['path', [[.14,.66],[.45,.52],[.84,.38]], 40]] },
  'hardin-parting-mobile-2x': { suite: 'hardin', view: M, state: 'flowers parting', steps: [['freeze'], ['tap', '#openQuiet'], ['tick', 24]] },
  'intramuros-open-mobile-2x': { suite: 'intramuros', view: M, state: 'doors opening', steps: [['freeze'], ['tap', '#openBtn'], ['tick', 75]] },
  'piedra-broken-mobile-2x': { suite: 'piedra', view: M, state: 'seal broken by one press', steps: [['freeze'], ['tap', '#seal'], ['tick', 6]] },
};
