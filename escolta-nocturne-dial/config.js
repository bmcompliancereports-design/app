/* Everything that changes from one couple to the next lives in this file. */
window.INVITE = {
  sample: true,
  slug: 'escolta-nocturne',
  api: { url: 'https://ybpsttrlbnopmnohnsib.supabase.co', key: 'sb_publishable_PZxlL7bG5HhH-Apmcq0N6w_P1l3VNv-' },
  couple: ['Isabela', 'Mateo'],
  date: '2027-12-12', tz: '+08:00', reply_by: '2027-11-01',
  venue: { name: 'Salón Estrella', map: 'Escolta Street, Binondo, Manila' },
  music: 'assets/evening.mp3', music_loop: [4.01, 82.01], // seconds; both points sit on a bar line
  /* The studio bar. Set show to false on a site that has been sold. */
  studio: { show: true, intake: 'https://tally.so/r/rDEQ6R' },
  seats: { fallback: 2, max: 10 },
  /* t = minutes after midnight */
  evening: [
    { t: 960,  en: ['Doors and champagne', 'Your name is on the door.'], fil: ['Bukas ang pinto, may champagne', 'Nasa pinto ang pangalan mo.'] },
    { t: 1020, en: ['The vows', 'Phones away, hearts open.'], fil: ['Ang panata', 'Itabi ang telepono, buksan ang puso.'] },
    { t: 1080, en: ['Cocktails on the Escolta', 'Oysters, and a kundiman quartet.'], fil: ['Kaktel sa Escolta', 'Talaba, at isang kundiman quartet.'] },
    { t: 1170, en: ['The gala dinner', 'Seven courses, seated.'], fil: ['Ang hapunang gala', 'Pitong putahe, may nakatakdang upuan.'] },
    { t: 1260, en: ['First dance', 'Then the toasts.'], fil: ['Unang sayaw', 'Susundan ng mga toast.'] },
    { t: 1290, en: ['The floor opens', 'Swing, boleros, one very good DJ.'], fil: ['Bukas na ang sayawan', 'Swing, bolero, at napakahusay na DJ.'] },
    { t: 1410, en: ['Last carriages', 'Get home safely.'], fil: ['Huling kalesa', 'Ingat sa pag-uwi.'] }
  ],
  fabrics: [
    { id: 'champagne', hex: '#C6A878', weave: 'satin',  en: ['Champagne', 'duchess satin', 'piña-silk'], fil: ['Champagne', 'duchess satin', 'piña-seda'] },
    { id: 'jade',      hex: '#1D5A4C', weave: 'crepe',  en: ['Jade', 'silk crêpe', 'jusi'], fil: ['Jade', 'seda na crêpe', 'jusi'] },
    { id: 'obsidian',  hex: '#1B1B1F', weave: 'velvet', en: ['Obsidian', 'velvet', 'piña-seda'], fil: ['Obsidian', 'pelus', 'piña-seda'] },
    { id: 'ivory',     hex: '#E9E0CF', weave: 'pina',   en: ['Ivory', 'embroidered callado', 'hand-woven piña'], fil: ['Garing', 'burdadong callado', 'piñang hinabi sa kamay'] }
  ],
  gifts: [
    { en: 'GCash', fil: 'GCash', to: '{a}', value: '0900 000 0000' },
    { en: 'Bank transfer', fil: 'Bank transfer', to: '{b}', value: '0000 0000 1212' }
  ],
  faqs: [
    { en: ['Can I bring someone?', 'Your invitation shows how many seats are yours, and the reply form follows that number. If you need one more, ask {a} or {b} directly.'],
      fil: ['Puwede ba akong magsama?', 'Nakalagay sa imbitasyon kung ilan ang upuan mo, at iyon ang susundin ng reply form. Kung kulang ng isa, kausapin mismo sina {a} o {b}.'] },
    { en: ['Are children welcome?', 'We love them, but this is an evening for adults. Children in the entourage are the exception.'],
      fil: ['Puwede ba ang mga bata?', 'Mahal namin sila, pero para sa matatanda ang gabing ito. Maliban ang mga batang kasama sa entourage.'] },
    { en: ['Where do I park?', 'Valet is free at the main doors from 15:30. Ride-hailing cars drop off at the same place.'],
      fil: ['Saan ako magpa-park?', 'May libreng valet sa pangunahing pinto simula 15:30. Doon din ang babaan ng ride-hailing.'] },
    { en: ['May I take photographs?', 'Please put phones away during the vows. From cocktails onward, take as many as you like.'],
      fil: ['Puwede ba akong kumuha ng litrato?', 'Pakitabi ang telepono habang may panata. Mula sa kaktel, kumuha kayo hangga’t gusto.'] },
    { en: ['What if it rains?', 'The whole evening is indoors. Bring an umbrella for the walk in; that is how this story started anyway.'],
      fil: ['Paano kung umulan?', 'Nasa loob ang buong gabi. Magdala ng payong sa pagdating; doon naman nagsimula ang kuwentong ito.'] }
  ],
  telegrams: [
    { from: 'Tita Lolit', city: 'Cebu', msg: 'May your marriage outlast every tranvia in Manila. Eat something before the vows.' },
    { from: 'Kuya Arnel', city: 'Dubai', msg: 'Cannot be there in person. Raising a glass from the Gulf. Save me one dance.' },
    { from: 'The Cousins', city: 'Davao', msg: 'We have rehearsed the toast eleven times. It is still terrible. See you on the floor.' }
  ],
  /* Used instead of the wedding wording when the name is a company or a venue */
  event_text: {
    en: { invite: 'invites you to one evening on the Escolta', place_p: 'One evening that keeps time with the old Escolta: a welcome at five, a long dinner, and a band that knows every bolero. Come early for the champagne and stay for the last carriage.', when_v: 'Doors at 16:00. The welcome at 17:00, and we start on time.', left_l: 'Until the evening', tg_p: 'The best ones are read aloud at dinner.' },
    fil: { invite: 'ang nag-aanyaya sa iyo sa isang gabi sa Escolta', place_p: 'Isang gabing sumasabay sa lumang Escolta: pagtanggap nang alas-singko, mahabang hapunan, at bandang alam ang bawat bolero. Dumating nang maaga para sa champagne at manatili hanggang sa huling kalesa.', when_v: 'Bukas ang pinto nang 16:00. Ang pagtanggap ay 17:00, at sakto kaming magsisimula.', left_l: 'Bago ang gabi', tg_p: 'Babasahin sa hapunan ang pinakamaganda.' },
    evening: { 1: { en: ['The welcome', 'Phones away for ten minutes.'], fil: ['Ang pagtanggap', 'Itabi muna ang telepono nang sampung minuto.'] }, 4: { en: ['The toast', 'Then the band takes over.'], fil: ['Ang toast', 'Susunod na ang banda.'] } },
    faqs: {
      0: { en: ['Can I bring someone?', 'Your invitation shows how many seats are yours, and the reply form follows that number. If you need one more, ask your host.'], fil: ['Puwede ba akong magsama?', 'Nakalagay sa imbitasyon kung ilan ang upuan mo, at iyon ang susundin ng reply form. Kung kulang ng isa, kausapin ang host.'] },
      1: { en: ['Are children welcome?', 'This is an evening for adults.'], fil: ['Puwede ba ang mga bata?', 'Para sa matatanda ang gabing ito.'] },
      3: { en: ['May I take photographs?', 'Please put phones away during the welcome. From cocktails onward, take as many as you like.'], fil: ['Puwede ba akong kumuha ng litrato?', 'Pakitabi ang telepono habang may pagtanggap. Mula sa kaktel, kumuha kayo hangga’t gusto.'] },
      4: { en: ['What if it rains?', 'The whole evening is indoors. Bring an umbrella for the walk in.'], fil: ['Paano kung umulan?', 'Nasa loob ang buong gabi. Magdala ng payong sa pagdating.'] }
    },
    telegrams: [
      { from: 'Arnel', city: 'Cebu', msg: 'Barong is pressed. Please keep one oyster aside for me.' },
      { from: 'Bianca', city: 'Makati', msg: 'Arriving at four sharp. I intend to dance until the last carriage.' },
      { from: 'The Villanuevas', city: 'Iloilo', msg: 'Six of us and one umbrella. Save the table nearest the band.' }
    ]
  },
  text: {
    en: {
      claim: 'Claim your ticket', peek: 'See what the hosts receive', p_kept: 'This is a preview, so your reply stays on this phone.', p_desk: 'A preview desk. If you have replied, you are at the top. The other guests are samples.', p_sample: 'A preview made for {c}. The date, the venue and the story are samples.',
      bar_p: 'Want this for your own evening? Ready in 3 to 5 days.', bar_b: 'G. Studio can have this ready for {c} in 3 to 5 days.', bar_go: 'Start yours', bar_try: 'Try your names', bar_x: 'Hide this bar', made: 'Made by G. Studio',
      try_h: 'Put your names on the doors', try_a: 'First name', try_b: 'Second name', try_n: 'For a company or venue, fill in the first box only.', try_g: 'A guest to invite', try_c: 'Colour of the evening', try_own: 'Your own colour', try_go: 'Open my doors', try_copy: 'Copy the link', try_e: 'Please write at least one name.', try_ok: 'Link copied',
      skip: 'Skip to the invitation', tag: 'Escolta Nocturne', reply: 'Reply', sound_on: 'Pause music', sound_off: 'Play music', sound_err: 'Music did not load. Tap to try again.',
      gate_for: 'Reserved for', gate_guest: 'Our guest', gate_admit: 'Admit {n}', gate_cta: 'Touch the dial to enter', gate_note: 'Music begins as the doors open', gate_aria: 'Open the doors. Reserved for {g}, admit {n}.',
      invite: 'invite you to one evening on the Escolta', day: 'Sunday, 12 December 2027', hint: 'Scroll, or turn the dial', dial: 'Evening dial', list_h: 'The evening',
      place_p: 'They met on a rainy evening under the Escolta’s old arcades. {b} offered an umbrella. {a} suggested the long way round instead, down to the river and back. Seven years later, walk it with them.',
      where: 'Where', where_v: 'Second floor, Escolta Street, Manila', when: 'When', when_v: 'Doors at 16:00. The vows at 17:00, and we start on time.', left_l: 'Until the vows', left_v: '{d} days', left_one: 'One day', left_0: 'Tonight',
      map: 'Directions', ics: 'Add to calendar', ics_ok: 'Calendar file saved',
      dress_h: 'Dress for the night', dress_p: 'Black tie, terno or formal barong. Four cloths set the tone. Wear one, or something that sits well beside them.', terno: 'Terno or gown', barong: 'Barong or tuxedo', cloth: 'Cloth',
      rsvp_h: 'Will you join us?', rsvp_p: 'Please reply by 1 November 2027. Your ticket is punched the moment you do.', name: 'Your name', yes: 'I’ll be there', no: 'I can’t make it', seats: 'Seats', seats_n: 'Your invitation holds {n}.', seats_1: 'Your invitation holds one.', more: 'One more seat', less: 'One seat fewer', diet: 'Anything you can’t eat', song: 'A song you’d dance to', opt: 'optional', send: 'Send my reply', sending: 'Sending…',
      e_name: 'Please write your name so we can find your seat.', e_net: 'Your reply did not reach us, but it is saved on this phone. Check your connection, then send it again.', e_busy: 'The desk is very busy. Please try again in a few minutes.', retry: 'Send again', saved_yes: 'You’re on the list, {g}.', saved_no: 'Thank you for telling us, {g}. We’ll miss you.', change: 'Change my reply', ticket: 'Save my ticket', ticket_ok: 'Ticket saved', ticket_alt: 'Ticket for {g}, admit {n}, 12 December 2027', where_kept: 'We keep your reply for the hosts only.',
      tg_h: 'Send a telegram', tg_p: '{a} and {b} will read these aloud at dinner.', tg_msg: 'Your message', tg_city: 'City', tg_send: 'Send telegram', tg_e: 'Please add your name and a message.', tg_ok: 'Telegram sent.', tg_e_net: 'The line dropped. Your message is still here, so please send it again.', tg_left: '{n} left', tg_from: 'From', tg_you: 'You',
      ask_h: 'Before you ask', gift_h: 'Gifts', gift_p: 'Having you there is the gift. If you would still like to send something, the details appear here once you have replied.', gift_open: 'If you would like to send something, tap a line to copy it.', copied: 'Copied', copy_no: 'Copy failed. Press and hold the number instead.', copy: 'Copy',
      end: 'See you at the doors.', sample: 'A sample invitation. Isabela, Mateo and the Salón Estrella are fictional.', host: 'Host Desk', clear: 'Clear my reply from this phone', cleared: 'Cleared from this phone', top: 'Turn back to 16:00',
      h_h: 'Host Desk', h_p: 'Replies and telegrams from every guest.', h_pass: 'Host passcode', h_open: 'Open the desk', h_sample: 'Look at a sample desk', h_bad: 'That passcode is not right.', h_wait: 'Too many tries. Wait ten minutes.', h_net: 'The desk could not be reached. Please try again.', h_seats: 'Seats taken', h_yes: 'Coming', h_no: 'Not coming', h_find: 'Find a guest', h_none: 'No replies yet. They will appear here as guests answer.', h_nof: 'No guest by that name.', h_csv: 'Download the list', h_tg: 'Telegrams', h_tg0: 'No telegrams yet.', h_close: 'Close', h_refresh: 'Refresh', h_is: 'Sample guests, not real replies.', guest_c: 'Guest', reply_c: 'Reply', diet_c: 'Can’t eat', song_c: 'Song'
    },
    fil: {
      claim: 'Kunin ang ticket mo', peek: 'Tingnan ang natatanggap ng host', p_kept: 'Preview lang ito, kaya sa teleponong ito lang mananatili ang sagot mo.', p_desk: 'Halimbawang desk. Kung sumagot ka na, nasa itaas ka. Halimbawa lang ang ibang panauhin.', p_sample: 'Preview na ginawa para kay {c}. Halimbawa lang ang petsa, lugar at kuwento.',
      bar_p: 'Gusto mo rin ng ganito? Handa sa loob ng 3 hanggang 5 araw.', bar_b: 'Para sa {c}, handa ng G. Studio sa 3 hanggang 5 araw.', bar_go: 'Magsimula', bar_try: 'Ilagay ang pangalan', bar_x: 'Itago ito', made: 'Gawa ng G. Studio',
      try_h: 'Ilagay ang pangalan ninyo sa pinto', try_a: 'Unang pangalan', try_b: 'Ikalawang pangalan', try_n: 'Kung kompanya o venue, unang kahon lang ang sagutan.', try_g: 'Panauhing iimbitahan', try_c: 'Kulay ng gabi', try_own: 'Sariling kulay', try_go: 'Buksan ang pinto ko', try_copy: 'Kopyahin ang link', try_e: 'Maglagay ng kahit isang pangalan.', try_ok: 'Nakopya ang link',
      skip: 'Dumiretso sa imbitasyon', tag: 'Escolta Nocturne', reply: 'Sumagot', sound_on: 'Ihinto ang tugtog', sound_off: 'Patugtugin', sound_err: 'Hindi nag-load ang tugtog. Pindutin para subukan muli.',
      gate_for: 'Nakalaan kay', gate_guest: 'Aming panauhin', gate_admit: 'Para sa {n}', gate_cta: 'Pindutin para pumasok', gate_note: 'Tutugtog ang musika pagbukas ng pinto', gate_aria: 'Buksan ang pinto. Nakalaan kay {g}, para sa {n}.',
      invite: 'inaanyayahan ka sa isang gabi sa Escolta', day: 'Linggo, ika-12 ng Disyembre 2027', hint: 'Mag-scroll, o pihitin ang orasan', dial: 'Orasan ng gabi', list_h: 'Ang gabi',
      place_p: 'Nagkakilala sila isang maulang gabi sa ilalim ng matatandang arko ng Escolta. Inalok ni {b} ang kanyang payong. Si {a} naman ang nagyayang umikot muna, pababa sa ilog at pabalik. Makalipas ang pitong taon, samahan mo silang maglakad muli.',
      where: 'Saan', where_v: 'Ikalawang palapag, Kalye Escolta, Maynila', when: 'Kailan', when_v: 'Bukas ang pinto nang 16:00. Ang panata ay 17:00, at sakto kaming magsisimula.', left_l: 'Bago ang panata', left_v: '{d} araw', left_one: 'Isang araw', left_0: 'Ngayong gabi',
      map: 'Direksiyon', ics: 'Ilagay sa kalendaryo', ics_ok: 'Na-save ang kalendaryo',
      dress_h: 'Magbihis para sa gabi', dress_p: 'Black tie, terno o pormal na barong. Apat na tela ang tono ng gabi. Isuot ang isa, o anumang babagay sa mga ito.', terno: 'Terno o gown', barong: 'Barong o tuxedo', cloth: 'Tela',
      rsvp_h: 'Makakasama ka ba?', rsvp_p: 'Pakisagot bago mag-1 Nobyembre 2027. Bubutasan agad ang ticket mo pagkasagot.', name: 'Pangalan mo', yes: 'Dadalo ako', no: 'Hindi ako makakadalo', seats: 'Upuan', seats_n: 'May {n} upuan ang imbitasyon mo.', seats_1: 'May isang upuan ang imbitasyon mo.', more: 'Dagdagan ng isang upuan', less: 'Bawasan ng isang upuan', diet: 'Mga bawal mong kainin', song: 'Kantang isasayaw mo', opt: 'kung mayroon', send: 'Ipadala ang sagot', sending: 'Ipinapadala…',
      e_name: 'Pakisulat ang pangalan mo para mahanap namin ang upuan mo.', e_net: 'Hindi umabot sa amin ang sagot mo, pero naka-save ito sa teleponong ito. Tingnan ang koneksiyon, saka ipadala muli.', e_busy: 'Maraming sumasagot ngayon. Subukan muli makalipas ang ilang minuto.', retry: 'Ipadala muli', saved_yes: 'Nasa listahan ka na, {g}.', saved_no: 'Salamat sa pagsabi, {g}. Mami-miss ka namin.', change: 'Baguhin ang sagot', ticket: 'I-save ang ticket', ticket_ok: 'Na-save ang ticket', ticket_alt: 'Ticket ni {g}, para sa {n}, 12 Disyembre 2027', where_kept: 'Para sa mga host lang ang sagot mo.',
      tg_h: 'Magpadala ng telegrama', tg_p: 'Babasahin ito nina {a} at {b} sa hapunan.', tg_msg: 'Mensahe mo', tg_city: 'Lungsod', tg_send: 'Ipadala ang telegrama', tg_e: 'Pakilagay ang pangalan mo at isang mensahe.', tg_ok: 'Naipadala ang telegrama.', tg_e_net: 'Naputol ang linya. Narito pa ang mensahe mo, kaya pakipadala muli.', tg_left: '{n} pa', tg_from: 'Mula kay', tg_you: 'Ikaw',
      ask_h: 'Bago ka magtanong', gift_h: 'Regalo', gift_p: 'Ang pagdating mo ang regalo. Kung gusto mo pa ring magpadala, lalabas dito ang detalye pagkasagot mo.', gift_open: 'Kung gusto mong magpadala, pindutin ang linya para kopyahin.', copied: 'Nakopya', copy_no: 'Hindi nakopya. Pindutin nang matagal ang numero.', copy: 'Kopyahin',
      end: 'Magkita tayo sa pinto.', sample: 'Halimbawang imbitasyon. Kathang-isip sina Isabela, Mateo at ang Salón Estrella.', host: 'Host Desk', clear: 'Burahin ang sagot ko sa teleponong ito', cleared: 'Nabura sa teleponong ito', top: 'Ibalik sa 16:00',
      h_h: 'Host Desk', h_p: 'Mga sagot at telegrama ng lahat ng panauhin.', h_pass: 'Passcode ng host', h_open: 'Buksan', h_sample: 'Tingnan ang halimbawa', h_bad: 'Mali ang passcode.', h_wait: 'Napakaraming subok. Maghintay ng sampung minuto.', h_net: 'Hindi maabot ang desk. Subukan muli.', h_seats: 'Upuang nakuha', h_yes: 'Dadalo', h_no: 'Hindi dadalo', h_find: 'Hanapin ang panauhin', h_none: 'Wala pang sagot. Lalabas dito ang mga sasagot.', h_nof: 'Walang panauhin sa pangalang iyan.', h_csv: 'I-download ang listahan', h_tg: 'Mga telegrama', h_tg0: 'Wala pang telegrama.', h_close: 'Isara', h_refresh: 'I-refresh', h_is: 'Halimbawang panauhin, hindi totoong sagot.', guest_c: 'Panauhin', reply_c: 'Sagot', diet_c: 'Bawal', song_c: 'Kanta'
    }
  }
};
