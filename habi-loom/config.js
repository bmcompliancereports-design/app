/* Everything that changes from one couple to the next lives in this file. */
window.CONFIG = {
  sample: true,                       // false on a real wedding: removes the sample guests and the "sample" line
  slug: 'habi-loom',
  api: { url: 'https://ybpsttrlbnopmnohnsib.supabase.co', key: 'sb_publishable_PZxlL7bG5HhH-Apmcq0N6w_P1l3VNv-' },
  couple: ['Tala', 'Elias'],
  date: '2028-02-19', start: '16:00', end: '23:30', tz: '+08:00',
  venue: { name: 'Casa Sinulid', map: 'Vigan, Ilocos Sur' },
  music: 'assets/old-letter.mp3',
  seats: { fallback: 2, max: 10 },
  /* Photos: small and large file, true size, and words for guests who cannot see them. Leave one out and its place closes up. */
  photos: {
    portrait: { src: 'portrait', w: 1360, h: 2048, en: ['{a} and {b} laughing beside tall capiz windows. Her ivory terno gown and his piña barong each carry one slim woven band.'], fil: ['Tumatawa sina {a} at {b} sa tabi ng matataas na bintanang capiz. May tig-isang makitid na habi ang ternong garing niya at ang barong na piña.'] },
    street: { src: 'street', w: 3, h: 2, en: ['{a} and {b} walking hand in hand past a very old wooden door in Vigan', 'The right street, this time.'], fil: ['Magkahawak-kamay sina {a} at {b} sa harap ng lumang pintong kahoy sa Vigan', 'Tama na ang kalye ngayon.'] },
    detail: { src: 'detail', w: 4, h: 5, en: ['Close view of the woven band at the waist of the gown and down the front of the barong'], fil: ['Malapitang tingin sa habi sa baywang ng terno at sa harap ng barong'] },
    cord: { src: 'cord', w: 4, h: 5, en: ['{a} and {b} kneeling under one veil and one cord, with two godparents behind them', 'One veil, one cord, then dinner.'], fil: ['Nakaluhod sina {a} at {b} sa ilalim ng iisang belo at iisang tali, nasa likod ang ninong at ninang', 'Isang belo, isang tali, saka hapunan.'] },
    table: { src: 'table', w: 3, h: 2, en: ['Both families at one long candlelit table in the courtyard', 'There is a chair here for you.'], fil: ['Dalawang pamilya sa iisang mahabang mesang may kandila sa patyo', 'May upuan ka rito.'] }
  },
  hours: [
    { time: '15:30', en: ['The doors open', 'Come early. The courtyard is shaded and the tsokolate is hot.'], fil: ['Bukas na ang pinto', 'Agahan mo. Malilim ang patyo at mainit ang tsokolate.'] },
    { time: '16:00', en: ['The vows', 'Phones away, please. Eyes up.'], fil: ['Ang panata', 'Itabi muna ang telepono. Tumingin sa kanila.'] },
    { time: '18:00', en: ['Drinks in the courtyard', 'Basi, calamansi, and a brass band from down the street.'], fil: ['Inuman sa patyo', 'Basi, kalamansi, at bandang mula sa kabilang kalye.'] },
    { time: '19:00', en: ['The long table', 'One table, both families, no seating chart.'], fil: ['Ang mahabang mesa', 'Iisang mesa, dalawang pamilya, walang nakatakdang upuan.'] },
    { time: '21:00', en: ['Dancing', 'Shoes off is fine.'], fil: ['Sayawan', 'Puwedeng magtanggal ng sapatos.'] }
  ],
  dyes: [ // dye = colour number in loom.js
    { dye: 3, en: ['Ecru', 'An undyed terno, or a plain piña shawl over a long dress.', 'A classic barong, left the colour of the thread.'], fil: ['Ekru', 'Ternong hindi kinulayan, o payak na alampay na piña sa mahabang bestida.', 'Klasikong barong, sa sariling kulay ng sinulid.'] },
    { dye: 1, en: ['Indigo', 'Butterfly sleeves in deep navy, with an inabel shawl if it gets cool.', 'A navy suit, or a barong over dark trousers.'], fil: ['Indigo', 'Manggas na paruparo sa malalim na asul, may alampay na inabel kung lumamig.', 'Asul na terno, o barong sa maitim na pantalon.'] },
    { dye: 2, en: ['Terracotta', 'A long dress in brick or rust. Gold earrings are enough.', 'An ecru barong with rust trousers.'], fil: ['Teracota', 'Mahabang bestida sa kulay ladrilyo. Sapat na ang gintong hikaw.', 'Barong na ekru at pantalong kulay ladrilyo.'] },
    { dye: 6, en: ['Stone', 'Soft grey linen or jusi, cut simply.', 'A light grey suit with an open collar.'], fil: ['Bato', 'Malambot na abuhing lino o jusi, simple ang tabas.', 'Mapusyaw na abuhing terno, bukas ang kuwelyo.'] },
    { dye: 5, en: ['Moss', 'Deep green, long, and easy to dance in.', 'A barong with moss trousers.'], fil: ['Lumot', 'Malalim na berde, mahaba, at madaling isayaw.', 'Barong at pantalong berdeng lumot.'] }
  ],
  rowDyes: [{ dye: 2, en: 'Terracotta', fil: 'Teracota' }, { dye: 7, en: 'Indigo', fil: 'Indigo' }, { dye: 5, en: 'Moss', fil: 'Lumot' }, { dye: 4, en: 'Turmeric', fil: 'Luyang dilaw' }],
  gifts: [{ to: 'GCash, {a}', value: '0900 000 0000' }, { to: 'Bank transfer, {b}', value: '0000 0000 1212' }],
  faqs: [
    { en: ['Can I bring someone?', 'Your invitation shows how many seats are yours. If you need one more, ask {a} or {b} directly.'], fil: ['Puwede ba akong magsama?', 'Nakasulat sa imbitasyon kung ilan ang upuan mo. Kung kulang ng isa, kausapin mismo si {a} o si {b}.'] },
    { en: ['Are children welcome?', 'Yes. There will be a quiet room upstairs, and someone to watch them during the vows.'], fil: ['Puwede ba ang mga bata?', 'Oo. May tahimik na silid sa itaas, at may magbabantay sa kanila habang may panata.'] },
    { en: ['How do I get there?', 'Fly to Laoag and take the road south, or take the night bus from Manila. Parking is free by the gate.'], fil: ['Paano pumunta roon?', 'Lumipad pa-Laoag at bumiyahe pa-timog, o sumakay ng bus sa gabi mula Maynila. Libre ang paradahan sa may tarangkahan.'] },
    { en: ['Will it be hot?', 'February evenings are kind. Bring a shawl for after nine.'], fil: ['Mainit ba?', 'Banayad ang gabi ng Pebrero. Magdala ng alampay para sa pagkatapos ng alas-nuwebe.'] }
  ],
  /* Sample rows, shown only while sample is true */
  guests: [
    { name: 'Lola Ising', dye: 2, msg: 'Higpitan ninyo ang sinulid, pero huwag hanggang maputol.' },
    { name: 'Kuya Dante', dye: 7, msg: 'I drove eleven hours for this. Save me the crispy part.' },
    { name: 'Mia and Paolo', dye: 5, msg: 'May you always have one more chair at the table.' },
    { name: 'Tito Ramon', dye: 4, msg: 'Seventy percent patience, thirty percent good rice.' },
    { name: 'Bea', dye: 7, msg: 'You taught me what kind looks like. I am crying already.' },
    { name: 'The Bautistas', dye: 2, msg: 'Six of us are coming and all six intend to dance.' }
  ],
  text: {
    en: {
      title: 'Habí. {a} and {b}, 19 February 2028', skip: 'Skip to the details', lang: 'Language', reply: 'Reply', son: 'Turn music off', soff: 'Turn music on', serr: 'The music did not load. Tap to try again.',
      for: 'Reserved for', guest: 'Our guest', n1: 'One seat', nn: '{n} seats', pull: 'Pull the thread', pullnote: 'Music plays when it opens', gate: 'Pull the thread to open your invitation. Reserved for {g}, {n}.',
      day: 'Saturday, 19 February 2028', s0: 'Two threads', s0p: '{a} and {b} are getting married in Vigan. Scroll, and watch their day being woven.', s9: 'The cloth is ready', s9p: 'Only your row is missing.', hours: 'The day, hour by hour', drag: 'Or drag the shuttle',
      how: 'How it began', howp: '{a}’s grandmother wove. {b} came to Vigan to photograph doors, and stopped at hers to ask the way. {a} sent him down the wrong street on purpose, so he would have to come back. He did. That was six years ago.',
      where: 'Where', wherep: 'A stone house near the old centre of Vigan, Ilocos Sur.', when: 'When', whenp: 'Doors at 15:30. The vows begin at 16:00, on time.', left: '{d} days to go', left1: 'One day to go', left0: 'It is today', past: 'Thank you for being there', map: 'Open the map', ics: 'Add to calendar', icsok: 'Calendar file saved',
      dress: 'Choose your dye', dressp: 'Filipiniana or barong if you have one. Five colours from the loom set the tone, so wear one of them or something that sits well beside it.', terno: 'Terno or dress', barong: 'Barong or suit', cloth: '{c}, in this couple’s own pattern',
      worn: 'What they will wear', wornp: 'Her gown is ivory silk with terno sleeves. His barong is piña. Each has one narrow band, handwoven in the pattern of their two names.', ask: 'Good to know', gifts: 'What about gifts?', giftp: 'Having you there is the gift. If you would still like to send something, the details open here once you have replied.', giftopen: 'Tap a line to copy it.', copy: 'Copy', copied: 'Copied', nocopy: 'Copy failed. Press and hold the number instead.',
      rh: 'Weave your row', rp: 'Your reply becomes a row in their cloth. Please send it by 8 January 2028.', name: 'Your name', yes: 'I will be there', no: 'I can’t make it', going: 'Are you coming?', seats: 'Seats', more: 'One more seat', less: 'One seat fewer', cap: 'Your invitation holds {n}.', cap1: 'Your invitation holds one.', diet: 'Anything you can’t eat', opt: 'optional', dye: 'The colour of your row', msg: 'A few words for {a} and {b}', msgn: 'Other guests can read this once the couple says yes.', left_c: '{n} left', send: 'Weave my row', sending: 'Weaving…', change: 'Update my row',
      ename: 'Please write your name, so they know whose row this is.', egoing: 'Please choose one.', enet: 'Your row did not reach them. What you wrote is still here. Check your connection and send it again.', ebusy: 'Many guests are replying right now. Please try again in a few minutes.',
      cloth_h: 'Everyone’s cloth', cloth_p: 'Each band is one guest. Scroll, or touch a band to read it.', prev: 'Earlier row', next: 'Later row', hidden: 'A guest’s row', hiddenp: 'Their words are with the couple.', nowords: 'No words, just the thread.', you: '{g} (you)',
      done: 'You are in the cloth, {g}.', donen: 'We will miss you, {g}. Your row stays with them.', cardp: 'This is your piece. Show it at the gate.', cardn: 'Changed your mind? You can update your reply any time before 8 January.', save: 'Save my card', saved: 'Card saved', edit: 'Change my reply', cardalt: 'Admit card for {g}, {n}, 19 February 2028, Casa Sinulid', admit: 'Admit',
      sample: 'A sample invitation. The couple, the guests and Casa Sinulid are fictional.', credit: 'The pattern is drawn from the couple’s two names. Its structure looks to Ilocano inabel, with respect to the weavers who keep it.', host: 'Host Desk', clear: 'Remove my reply from this phone', cleared: 'Removed from this phone', top: 'Back to the first thread',
      hh: 'Host Desk', hp: 'Every reply, and the words waiting for your yes.', pass: 'Host passcode', open: 'Open', peek: 'See a sample desk', bad: 'That passcode is not right.', wait: 'Too many tries. Please wait ten minutes.', hnet: 'The desk could not be reached. Please try again.', hy: 'Coming', hn: 'Not coming', hs: 'Seats', find: 'Find a guest', none: 'No replies yet. They will appear here as guests answer.', nof: 'No guest by that name.', csv: 'Download the list', refresh: 'Refresh', close: 'Close', show: 'Show these words in the cloth', cant: 'Can’t eat', hsample: 'Sample guests, not real replies.'
    },
    fil: {
      title: 'Habí. {a} at {b}, 19 Pebrero 2028', skip: 'Dumiretso sa detalye', lang: 'Wika', reply: 'Sumagot', son: 'Ihinto ang tugtog', soff: 'Patugtugin', serr: 'Hindi nag-load ang tugtog. Pindutin para subukan muli.',
      for: 'Nakalaan kay', guest: 'Aming panauhin', n1: 'Isang upuan', nn: '{n} upuan', pull: 'Hilahin ang sinulid', pullnote: 'Tutugtog ang musika pagbukas', gate: 'Hilahin ang sinulid para buksan ang imbitasyon. Nakalaan kay {g}, {n}.',
      day: 'Sabado, ika-19 ng Pebrero 2028', s0: 'Dalawang sinulid', s0p: 'Ikakasal sina {a} at {b} sa Vigan. Mag-scroll, at panoorin ang paghabi ng araw nila.', s9: 'Handa na ang tela', s9p: 'Ang hanay mo na lang ang kulang.', hours: 'Ang araw, oras-oras', drag: 'O hilahin ang lansadera',
      how: 'Paano nagsimula', howp: 'Manghahabi ang lola ni {a}. Pumunta si {b} sa Vigan para kunan ng litrato ang mga pinto, at sa pinto nila siya nagtanong ng daan. Sinadya ni {a} na mali ang ituro, para kailangan niyang bumalik. Bumalik nga siya. Anim na taon na iyon.',
      where: 'Saan', wherep: 'Isang bahay na bato malapit sa lumang sentro ng Vigan, Ilocos Sur.', when: 'Kailan', whenp: 'Bukas ang pinto nang 15:30. Magsisimula ang panata nang 16:00, sakto sa oras.', left: '{d} araw na lang', left1: 'Isang araw na lang', left0: 'Ngayon na', past: 'Salamat sa pagdalo', map: 'Buksan ang mapa', ics: 'Ilagay sa kalendaryo', icsok: 'Na-save ang kalendaryo',
      dress: 'Pumili ng tina', dressp: 'Filipiniana o barong kung mayroon ka. Limang kulay mula sa habihan ang tono ng araw, kaya isuot ang isa o anumang babagay rito.', terno: 'Terno o bestida', barong: 'Barong o amerikana', cloth: '{c}, sa sariling disenyo ng magkasintahan',
      worn: 'Ang isusuot nila', wornp: 'Sedang garing na may manggas na terno ang sa kanya. Piña ang barong. May tig-isang makitid na habi, sa disenyo ng dalawang pangalan nila.', ask: 'Mabuting malaman', gifts: 'Paano ang regalo?', giftp: 'Ang pagdating mo ang regalo. Kung gusto mo pa ring magpadala, lalabas dito ang detalye pagkasagot mo.', giftopen: 'Pindutin ang linya para kopyahin.', copy: 'Kopyahin', copied: 'Nakopya', nocopy: 'Hindi nakopya. Pindutin nang matagal ang numero.',
      rh: 'Ihabi ang hanay mo', rp: 'Magiging hanay sa tela nila ang sagot mo. Pakipadala bago mag-8 Enero 2028.', name: 'Pangalan mo', yes: 'Dadalo ako', no: 'Hindi ako makakadalo', going: 'Makakadalo ka ba?', seats: 'Upuan', more: 'Dagdagan ng isang upuan', less: 'Bawasan ng isang upuan', cap: 'May {n} upuan ang imbitasyon mo.', cap1: 'May isang upuan ang imbitasyon mo.', diet: 'Mga bawal mong kainin', opt: 'kung mayroon', dye: 'Kulay ng hanay mo', msg: 'Ilang salita para kina {a} at {b}', msgn: 'Mababasa ito ng ibang panauhin kapag pumayag ang magkasintahan.', left_c: '{n} pa', send: 'Ihabi ang hanay ko', sending: 'Hinahabi…', change: 'Baguhin ang hanay ko',
      ename: 'Pakisulat ang pangalan mo, para alam nila kung kanino ang hanay.', egoing: 'Pumili ng isa.', enet: 'Hindi umabot sa kanila ang hanay mo. Narito pa ang isinulat mo. Tingnan ang koneksiyon at ipadala muli.', ebusy: 'Maraming sumasagot ngayon. Subukan muli makalipas ang ilang minuto.',
      cloth_h: 'Tela ng lahat', cloth_p: 'Isang panauhin ang bawat hanay. Mag-scroll, o pindutin ang hanay para basahin.', prev: 'Naunang hanay', next: 'Sunod na hanay', hidden: 'Hanay ng isang panauhin', hiddenp: 'Nasa magkasintahan ang mga salita nila.', nowords: 'Walang salita, sinulid lang.', you: '{g} (ikaw)',
      done: 'Nasa tela ka na, {g}.', donen: 'Mami-miss ka namin, {g}. Mananatili sa kanila ang hanay mo.', cardp: 'Ito ang piraso mo. Ipakita sa tarangkahan.', cardn: 'Nagbago ang isip? Puwede mong baguhin ang sagot bago mag-8 Enero.', save: 'I-save ang card ko', saved: 'Na-save ang card', edit: 'Baguhin ang sagot ko', cardalt: 'Admit card ni {g}, {n}, 19 Pebrero 2028, Casa Sinulid', admit: 'Para kay',
      sample: 'Halimbawang imbitasyon. Kathang-isip ang magkasintahan, ang mga panauhin at ang Casa Sinulid.', credit: 'Hango ang disenyo sa dalawang pangalan ng magkasintahan. Tumitingala ang estruktura nito sa inabel ng mga Ilokano, nang may paggalang sa mga manghahabing nag-iingat nito.', host: 'Host Desk', clear: 'Alisin ang sagot ko sa teleponong ito', cleared: 'Naalis sa teleponong ito', top: 'Bumalik sa unang sinulid',
      hh: 'Host Desk', hp: 'Lahat ng sagot, at ang mga salitang naghihintay ng oo ninyo.', pass: 'Passcode ng host', open: 'Buksan', peek: 'Tingnan ang halimbawa', bad: 'Mali ang passcode.', wait: 'Napakaraming subok. Maghintay ng sampung minuto.', hnet: 'Hindi maabot ang desk. Subukan muli.', hy: 'Dadalo', hn: 'Hindi dadalo', hs: 'Upuan', find: 'Hanapin ang panauhin', none: 'Wala pang sagot. Lalabas dito ang mga sasagot.', nof: 'Walang panauhin sa pangalang iyan.', csv: 'I-download ang listahan', refresh: 'I-refresh', close: 'Isara', show: 'Ipakita ang mga salitang ito sa tela', cant: 'Bawal', hsample: 'Halimbawang panauhin, hindi totoong sagot.'
    }
  }
};
