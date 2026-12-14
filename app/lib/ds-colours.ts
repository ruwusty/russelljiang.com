// the handheld's sixteen system colours, in its own order: the ones its
// settings screen let you pick a favourite from. the values are ds.css's
// (--color-ds-slate … --color-ds-fuschia). russell asked whether the start
// screen's five were "accurate/correct" (14 dec 2026): two were, three were
// not, so everything that wants "the ds colours" reads this list.
export const DS_COLOURS = [
  "#61829a", "#ba4900", "#fb0018", "#fb8afb", "#fb9200", "#f3e300", "#aafb00", "#00fb00",
  "#00a238", "#49db8a", "#30baf3", "#0059f3", "#000092", "#8a00d3", "#d300eb", "#fb0092",
];

// the same, without the three too pale to read as text on white
export const DS_INKS = DS_COLOURS.filter((c) => !["#f3e300", "#aafb00", "#00fb00"].includes(c));
