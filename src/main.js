
import "./style.css";
import { initPixiEffects } from "./effects.js";

const container = document.getElementById("game-container");

await initPixiEffects(container);

await import("./game.js");
