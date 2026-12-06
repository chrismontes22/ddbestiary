/** Which sheet (bottom drawer / dialog) is open. */
export const ui = $state({ settings: false, legend: false, picker: false });

export const anySheetOpen = () => ui.settings || ui.legend || ui.picker;
