// Game-wide events between the hub and the UI overlay scene. dialogOpen carries a list of i18n keys.
export const UI_EVENTS = {
  dialogOpen: 'dialog:open',
  dialogAdvance: 'dialog:advance',
  dialogClosed: 'dialog:closed',
} as const;
