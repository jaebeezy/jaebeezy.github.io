import { events as createPointerEvents } from "@react-three/fiber";

/**
 * R3F's built-in pointer math assumes the canvas fills the window when events come
 * from another element. This measures against the canvas's live position instead,
 * so hit-testing stays accurate for a small canvas and while the page scrolls.
 */
export const canvasEvents: typeof createPointerEvents = (store) => ({
  ...createPointerEvents(store),
  compute(event, state) {
    const rect = state.gl.domElement.getBoundingClientRect();
    state.pointer.set(
      ((event.clientX - rect.left) / rect.width) * 2 - 1,
      -((event.clientY - rect.top) / rect.height) * 2 + 1,
    );
    state.raycaster.setFromCamera(state.pointer, state.camera);
  },
});
