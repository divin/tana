import { createTracker } from "./tracker.mjs";

const appRoot = document.getElementById("media-list");
if (appRoot) {
  const tracker = createTracker({ document });
  void tracker.start();
}
