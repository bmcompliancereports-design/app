/* ==========================================================================
   WEDDING DATA. The only file that changes from one couple to the next.
   Nothing in here affects the design; nothing in the design holds couple data.
   ========================================================================== */
window.WEDDING = {
  groom: { short: 'Lorenzo', full: 'Lorenzo Miguel Dela Cruz', parents: 'Anak nina G. Ricardo at Gng. Elena Dela Cruz' },
  bride: { short: 'Clara', full: 'Clara Isabel Reyes', parents: 'Anak nina G. Eduardo at Gng. Luz Reyes' },
  hashtag: '#LorenzoAtClara2027',

  /* Philippine time (UTC+8) wherever the guest is. Add ?petsa=YYYY-MM-DD to the link to preview another date. */
  date: '2027-11-13', start: '14:00', end: '22:00',
  rsvpBy: '2027-10-13',

  events: [
    { name: 'Seremonya', time: '2:00', part: 'ng hapon', venue: 'San Agustin Church',
      address: 'General Luna St., Intramuros, Maynila',
      note: 'Mangyaring dumating nang 1:30 upang makaupo bago ang prusisyon.',
      query: 'San Agustin Church Intramuros Manila' },
    { name: 'Salu-Salo', time: '5:30', part: 'ng hapon', venue: 'Casa Manila Patio',
      address: 'Plaza San Luis Complex, General Luna St., Intramuros, Maynila',
      note: 'Katapat lamang ng simbahan; maaaring lakarin.',
      query: 'Casa Manila Museum Intramuros Manila' }
  ],

  /* Groups with no names are simply not printed. */
  entourage: {
    parents: [
      ['Mga magulang ng nobyo', ['G. Ricardo Dela Cruz', 'Gng. Elena Dela Cruz']],
      ['Mga magulang ng nobya', ['G. Eduardo Reyes', 'Gng. Luz Reyes']]
    ],
    principal: [
      ['G. Alfonso Villareal', 'Gng. Amparo Villareal'], ['G. Benedicto Lacson', 'Gng. Brigida Lacson'],
      ['G. Cesar Montenegro', 'Gng. Corazon Montenegro'], ['G. Demetrio Aquino', 'Gng. Dolores Aquino'],
      ['G. Emilio Zaragoza', 'Gng. Esperanza Zaragoza'], ['G. Fernando Castañeda', 'Gng. Felisa Castañeda'],
      ['G. Gregorio Valdez', 'Gng. Gloria Valdez'], ['G. Hilario Escudero', 'Gng. Herminia Escudero']
    ],
    honour: [['Best Man', ['Gabriel Dela Cruz']], ['Maid of Honor', ['Beatriz Reyes']]],
    secondary: [
      ['Kandila', ['G. Mateo Ramos', 'Gng. Lucia Ramos']], ['Belo', ['G. Andres Navarro', 'Gng. Pilar Navarro']],
      ['Yugal', ['G. Ramon Soriano', 'Gng. Teresita Soriano']]
    ],
    party: [
      ['Mga Abay', ['Paolo Alcantara', 'Miguel Soriano', 'Rafael Navarro', 'Katrina Lim', 'Isabel Ocampo', 'Patricia Tan']],
      ['Singsing at Aras', ['Nicolas Reyes', 'Tomas Santiago']], ['Mga Bulaklak', ['Isabella Dela Cruz']]
    ]
  },

  dress: [
    { name: 'Ecru', hex: '#F4EFE6', note: 'Piliin ang may burda o kulay na alampay, upang ang purong puti ay maiwan sa nobya.' },
    { name: 'Champagne', hex: '#D8C3A5', note: 'Bagay sa piña at jusi. Sa ginoo, barong na may burdang ka-tono.' },
    { name: 'Olive', hex: '#6B705C', note: 'Mahabang terno o Filipiniana. Sa ginoo, itim na pantalon at barong.' },
    { name: 'Narra', hex: '#5C3A21', note: 'Pinakamainam sa takipsilim, sa patio ng Casa Manila.' }
  ],

  /* STAND-INS (one stock couple, one shoot) until the real photographs arrive.
     Replace the files in assets/photos, or point `src` elsewhere. Two widths each: -800 and -1600. */
  album: [
    { src: '68', cap: 'Sa ilalim ng aranya', alt: 'Magkahawak-kamay sina Clara at Lorenzo sa ilalim ng aranya', pos: '50% 82%' },
    { src: '74', cap: 'Inaayos ang kuwelyo', alt: 'Inaayos ni Clara ang kuwelyo ni Lorenzo', pos: '55% 72%' },
    { src: '64', cap: 'Isang lingon', alt: 'Nakangiting lumilingon si Clara kay Lorenzo', pos: '50% 66%' },
    { src: '58', cap: 'Hindi mapigil ang tawa', alt: 'Tumatawa si Clara habang itinataas ni Lorenzo ang palumpon', pos: '60% 46%' },
    { src: '67', cap: 'Haplos sa pisngi', alt: 'Hawak ni Clara ang baba ni Lorenzo', pos: '50% 48%' },
    { src: '57', cap: 'Magkatabi, gaya ng dati', alt: 'Magkatabing nakangiti sina Clara at Lorenzo', pos: '50% 50%' },
    { src: '78', cap: 'Sa pagitan ng mga pinto', alt: 'Magkahawak-kamay ang magkasintahan sa pagitan ng dalawang pinto', pos: '50% 60%' }
  ],
  /* After the wedding, photographs listed here replace the album and the page becomes a keepsake. */
  keepsake: [],

  /* SAMPLE accounts, deliberately not real numbers. `qr`: path to the couple's own QR image. */
  gifts: [
    { bank: 'GCash', name: 'Lorenzo M. Dela Cruz', num: '0900 000 0000', qr: '' },
    { bank: 'Maya', name: 'Clara I. Reyes', num: '0900 000 0001', qr: '' },
    { bank: 'BPI', name: 'Lorenzo M. Dela Cruz', num: '0000 0000 00', qr: '' },
    { bank: 'BDO', name: 'Clara I. Reyes', num: '0000 0000 0001', qr: '' }
  ],
  giftsAreSamples: true,

  /* Sample greetings shown in the book until real ones arrive. */
  greetings: [
    { name: 'Tita Merly at Tito Boy', attend: 'yes', message: 'Noong bata pa si Clara, sabi niya hindi siya mag-aasawa. Buti na lang at sumilong si Lorenzo sa aklatan!' },
    { name: 'Bea Katigbak', attend: 'yes', message: 'Nakahanda na ang terno ko, bes. Pati ang panyo.' },
    { name: 'Kuya Jun Alcantara', attend: 'no', message: 'Nasa Dubai ako sa araw na iyon, pero gising ako at nakatutok sa video call. Mahalin ninyo ang isa’t isa.' }
  ],

  /* RSVP. With `url` and `key` set, replies go to the shared database (see backend/schema.sql).
     Left empty, the page runs in preview: replies stay on the device and the page says so. */
  rsvp: { url: 'https://ybpsttrlbnopmnohnsib.supabase.co', key: 'sb_publishable_PZxlL7bG5HhH-Apmcq0N6w_P1l3VNv-' },
  openLinkSeats: 4,   /* preview only: seats offered on a plain link or a ?to=Pangalan link */
  previewGuests: [    /* preview only: try ?g=SANTOS-7K2P */
    { code: 'SANTOS-7K2P', name: 'Ginoo at Ginang Santos', seats: 2 },
    { code: 'MARIA-3QX8', name: 'Maria', seats: 1 },
    { code: 'KATIGBAK-9D4M', name: 'Pamilya Katigbak', seats: 5 }
  ],

  /* Volume is the resting level under a reading guest, 0 to 1. */
  audio: { music: 'assets/audio/sa-pagbukas-ng-puso.mp3', volume: .55,
    fx: { latch: 'assets/audio/latch.mp3', door: 'assets/audio/door.mp3', paper: 'assets/audio/paper.mp3' } }
};
