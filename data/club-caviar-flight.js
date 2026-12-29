// Club Caviar flight lineup. build.mjs renders this into /club-caviar (<!--@ccflight-->).
// name / note: null keeps the pearl bar on the page. To reveal one, fill in that field and
// rebuild. Never write a real name here, even in a comment, before it is announced.
// bar: width of the name bar. noteBar: width of the note bar, used when note is null.
export default [
  { type: "Caviar", name: "Royal Ossetra", note: "Nutty, dried fruit" },
  { type: "Caviar", name: null, note: null,             bar: 11, noteBar: 12 },
  { type: "Caviar", name: null, note: "Buttery, nutty", bar: 17 },
  { type: "Roe",    name: null, note: null,             bar: 9,  noteBar: 8 },
  { type: "Roe",    name: null, note: null,             bar: 13, noteBar: 13 },
  { type: "Roe",    name: null, note: "Smoked",         bar: 10 },
  { type: "Caviar", name: null, note: "Nutty, mineral", bar: 14 },
];
