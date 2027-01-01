/** Whether the chapter editor holds text that has not been saved. Set by the editor, asked before leaving it. */
export const unsaved = { current: false };

export const mayLeave = () => !unsaved.current || window.confirm('You have changes that are not saved. Leave without saving them?');
