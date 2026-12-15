/** Which sheet (bottom drawer / dialog) is open. */
export const ui = $state({ settings: false, legend: false, picker: false });

export const anySheetOpen = () => ui.settings || ui.legend || ui.picker;

/** The floor on screen right now (in "All floors" it follows your scrolling); shown in the top bar. */
export const here = $state({ floor: 0 });
