/**
 * MASTER BANGALORE LOCALITIES CATALOG (100+ Areas)
 * Wireframe Pages 1 & 2: "Add all Area of Bangalore at one time to Backend database.
 * It can be 100 to 200 Area It is one time Additions. As and whenever he want to add new area, He can add it here."
 * Wireframe Page 22: "Bangalore Premium Area - Only premium area listed here."
 */

export const BANGALORE_AREAS = [
  // Curated Premium Areas (Page 22)
  { name: 'Sadashivanagar', isPremium: true },
  { name: 'Indiranagar', isPremium: true },
  { name: 'Defence Colony (Indiranagar)', isPremium: true },
  { name: 'Yemlur', isPremium: true },
  { name: 'Domlur', isPremium: true },
  { name: 'Koramangala (Blocks 1 to 8)', isPremium: true },
  { name: 'Lavelle Road & Vittal Mallya Road', isPremium: true },
  { name: 'Richmond Town & Langford Town', isPremium: true },
  { name: 'Cunningham Road & High Grounds', isPremium: true },
  { name: 'Benson Town & Frazer Town', isPremium: true },
  { name: 'RMV Extension (1st & 2nd Stage)', isPremium: true },
  { name: 'Jayanagar (Blocks 3, 4, 7, 9)', isPremium: true },
  { name: 'HSR Layout (Sectors 1 to 7)', isPremium: true },
  { name: 'HRBR Layout & Kalyan Nagar', isPremium: true },
  { name: 'Banashankari (1st, 2nd, 3rd Stage)', isPremium: true },
  { name: 'Dollar Colony (RMV & BTM)', isPremium: true },

  // Commercial & Tech Hubs
  { name: 'Central Business District (CBD / MG Road)', isPremium: false },
  { name: 'Brigade Road & Residency Road', isPremium: false },
  { name: 'Outer Ring Road (Bellandur)', isPremium: false },
  { name: 'Outer Ring Road (Marathahalli)', isPremium: false },
  { name: 'Outer Ring Road (Kadubeesanahalli)', isPremium: false },
  { name: 'Whitefield (EPIP Zone & ITPL)', isPremium: false },
  { name: 'Whitefield (Channasandra & Hope Farm)', isPremium: false },
  { name: 'Electronic City (Phase 1)', isPremium: false },
  { name: 'Electronic City (Phase 2)', isPremium: false },
  { name: 'Manyata Tech Park & Nagawara', isPremium: false },
  { name: 'Domlur & Inner Ring Road', isPremium: false },

  // Residential & Emerging High-Value Belts
  { name: 'JP Nagar (Phases 1 to 9)', isPremium: false },
  { name: 'Sarjapur Road (Carmelaram & Doddakannelli)', isPremium: false },
  { name: 'Varthur & Gunjur Belt', isPremium: false },
  { name: 'Hebbal & Bellary Road (NH-44)', isPremium: false },
  { name: 'Devanahalli & Airport Corridor', isPremium: false },
  { name: 'Yelahanka (New Town & Old Town)', isPremium: false },
  { name: 'Jakkur & Kogilu', isPremium: false },
  { name: 'Thanisandra Main Road', isPremium: false },
  { name: 'Hennur Main Road & Bagalur', isPremium: false },
  { name: 'BTM Layout (Phases 1 & 2)', isPremium: false },
  { name: 'Basavanagudi & Shankarapuram', isPremium: false },
  { name: 'Malleshwaram & Vyalikaval', isPremium: false },
  { name: 'Rajajinagar & West of Chord Road', isPremium: false },
  { name: 'Bannerghatta Road (Arekere & Hulimavu)', isPremium: false },
  { name: 'Kanakapura Road (Konanakunte to Thalaghattapura)', isPremium: false },
  { name: 'Mysore Road & Kengeri', isPremium: false },
  { name: 'Bidadi Industrial Area', isPremium: false },
  { name: 'Peenya Industrial Area (Stages 1 to 4)', isPremium: false },
  { name: 'Nelamangala & Tumkur Road NH-48', isPremium: false },
  { name: 'Doddaballapur Industrial Corridor', isPremium: false },
  { name: 'Hosur Road & Bommasandra Industrial', isPremium: false },
  { name: 'Chandapura & Anekal Belt', isPremium: false },
  { name: 'Attibele Industrial Zone', isPremium: false },
  { name: 'Jigani Industrial Area', isPremium: false },
  { name: 'Harlur Road & Kasavanahalli', isPremium: false },
  { name: 'Panathur & Balagere', isPremium: false },
  { name: 'Brookefield & Kundalahalli', isPremium: false },
  { name: 'Hoodi & Mahadevapura', isPremium: false },
  { name: 'KR Puram & Ramamurthy Nagar', isPremium: false },
  { name: 'Kasturi Nagar & OMBR Layout', isPremium: false },
  { name: 'Banaswadi & Cooke Town', isPremium: false },
  { name: 'Cox Town & Richards Town', isPremium: false },
  { name: 'Ulsoor & Cambridge Layout', isPremium: false },
  { name: 'Austin Town & Victoria Layout', isPremium: false },
  { name: 'Wilson Garden & Shanti Nagar', isPremium: false },
  { name: 'Seshadripuram & Kumara Park', isPremium: false },
  { name: 'Yeshwanthpur & Goraguntepalya', isPremium: false },
  { name: 'Mathikere & Sanjaynagar', isPremium: false },
  { name: 'Sahakara Nagar & Vidyaranyapura', isPremium: false },
  { name: 'Jalahalli (East & West)', isPremium: false },
  { name: 'Nagarbhavi & Chandra Layout', isPremium: false },
  { name: 'Vijayanagar & RPC Layout', isPremium: false },
  { name: 'Mahalakshmi Layout & Nandini Layout', isPremium: false },
  { name: 'Girinagar & Hanumantha Nagar', isPremium: false },
  { name: 'Padmanabhanagar & Uttarahalli', isPremium: false },
  { name: 'Gottigere & Begur', isPremium: false },
  { name: 'Hulimavu & Akshayanagar', isPremium: false },
  { name: 'Singasandra & Kudlu Gate', isPremium: false },
  { name: 'Hosa Road & Parappana Agrahara', isPremium: false },
  { name: 'Electronic City Phase 2 & Doddathoguru', isPremium: false },
  { name: 'Kadugodi & Belathur', isPremium: false },
  { name: 'Hoskote & Old Madras Road (NH-75)', isPremium: false },
  { name: 'Budigere Cross & Mandur', isPremium: false },
  { name: 'Kannuru & Chikkajala', isPremium: false },
  { name: 'Bagalur & Hardware Park', isPremium: false },
  { name: 'STRR Corridor (North & South)', isPremium: false },
  { name: 'Magadi Road & Tavarekere', isPremium: false }
];

export const DEFAULT_AREA_NAMES = BANGALORE_AREAS.map(a => a.name);

export const PREMIUM_AREA_NAMES = BANGALORE_AREAS.filter(a => a.isPremium).map(a => a.name);

export const BANGALORE_ZONES = [
  {
    key: 'zone-b-central',
    code: 'b-central',
    title: 'B-Central',
    fullName: 'BANGALORE CENTRAL',
    areas: [
      'Sadashivanagar',
      'Central Business District (CBD / MG Road)',
      'Brigade Road & Residency Road',
      'Lavelle Road & Vittal Mallya Road',
      'Richmond Town & Langford Town',
      'Cunningham Road & High Grounds',
      'Benson Town & Frazer Town',
      'Seshadripuram & Kumara Park',
      'Wilson Garden & Shanti Nagar',
      'Austin Town & Victoria Layout'
    ]
  },
  {
    key: 'zone-b-east',
    code: 'b-east',
    title: 'B-East',
    fullName: 'BANGALORE EAST',
    areas: [
      'Indiranagar',
      'Defence Colony (Indiranagar)',
      'Old Airport Road',
      'KR Puram',
      'KR Puram & Ramamurthy Nagar',
      'Brookefield',
      'Brookefield & Kundalahalli',
      'Mahadevapura',
      'Hoodi & Mahadevapura',
      'CV Raman Nagar',
      'Whitefield',
      'Whitefield (EPIP Zone & ITPL)',
      'Whitefield (Channasandra & Hope Farm)',
      'Marathahalli',
      'Outer Ring Road (Marathahalli)',
      'HRBR Layout',
      'HRBR Layout & Kalyan Nagar',
      'Kalyan Nagar',
      'Jeevan Bima Nagar',
      'Domlur',
      'Domlur & Inner Ring Road',
      'Yemlur',
      'Kasturi Nagar & OMBR Layout',
      'Banaswadi & Cooke Town',
      'Cox Town & Richards Town',
      'Ulsoor & Cambridge Layout',
      'Panathur & Balagere',
      'Kadugodi & Belathur',
      'Hoskote & Old Madras Road (NH-75)',
      'Budigere Cross & Mandur'
    ]
  },
  {
    key: 'zone-b-north',
    code: 'b-north',
    title: 'B-North',
    fullName: 'BANGALORE NORTH',
    areas: [
      'RMV Extension (1st & 2nd Stage)',
      'Dollar Colony (RMV & BTM)',
      'Hebbal & Bellary Road (NH-44)',
      'Devanahalli & Airport Corridor',
      'Yelahanka (New Town & Old Town)',
      'Jakkur & Kogilu',
      'Thanisandra Main Road',
      'Hennur Main Road & Bagalur',
      'Sahakara Nagar & Vidyaranyapura',
      'Manyata Tech Park & Nagawara',
      'Bagalur & Hardware Park',
      'Kannuru & Chikkajala',
      'Mathikere & Sanjaynagar'
    ]
  },
  {
    key: 'zone-b-south',
    code: 'b-south',
    title: 'B-South',
    fullName: 'BANGALORE SOUTH',
    areas: [
      'Koramangala (Blocks 1 to 8)',
      'HSR Layout (Sectors 1 to 7)',
      'Jayanagar (Blocks 3, 4, 7, 9)',
      'JP Nagar (Phases 1 to 9)',
      'BTM Layout (Phases 1 & 2)',
      'Bannerghatta Road (Arekere & Hulimavu)',
      'Kanakapura Road (Konanakunte to Thalaghattapura)',
      'Basavanagudi & Shankarapuram',
      'Sarjapur Road (Carmelaram & Doddakannelli)',
      'Outer Ring Road (Bellandur)',
      'Outer Ring Road (Kadubeesanahalli)',
      'Electronic City (Phase 1)',
      'Electronic City (Phase 2)',
      'Gottigere & Begur',
      'Hulimavu & Akshayanagar',
      'Harlur Road & Kasavanahalli',
      'Banashankari (1st, 2nd, 3rd Stage)',
      'Singasandra & Kudlu Gate',
      'Hosa Road & Parappana Agrahara'
    ]
  },
  {
    key: 'zone-b-west',
    code: 'b-west',
    title: 'B-West',
    fullName: 'BANGALORE WEST',
    areas: [
      'Malleshwaram & Vyalikaval',
      'Rajajinagar & West of Chord Road',
      'Yeshwanthpur & Goraguntepalya',
      'Peenya Industrial Area (Stages 1 to 4)',
      'Vijayanagar & RPC Layout',
      'Nagarbhavi & Chandra Layout',
      'Mahalakshmi Layout & Nandini Layout',
      'Mysore Road & Kengeri',
      'Nelamangala & Tumkur Road NH-48',
      'Bidadi Industrial Area',
      'Girinagar & Hanumantha Nagar',
      'Padmanabhanagar & Uttarahalli',
      'Magadi Road & Tavarekere'
    ]
  }
];

export function getZoneByCode(code) {
  return BANGALORE_ZONES.find(z => z.code === code || z.key === code);
}

