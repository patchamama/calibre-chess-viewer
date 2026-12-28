/** While something is dragged, the frame of the text lets the pointer go over it. */
export const held = (on: boolean) => { if (on) document.documentElement.dataset.drag = ''; else delete document.documentElement.dataset.drag }
