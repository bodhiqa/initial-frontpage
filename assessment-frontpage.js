import {
    assessmentPalettes,
    assessmentScenes,
    defaultAccent,
    defaultAssessmentScene,
    mountAssessmentArt,
} from "./assessment-art.js";

const page = document.querySelector(".assessment-frontpage");
const panel = page.querySelector(".assessment-appearance");
const colour = panel.querySelector("[data-theme-colour]");
const animation = panel.querySelector("[data-theme-animation]");
const motion = panel.querySelector("[data-theme-motion]");
const systemMode = window.matchMedia("(prefers-color-scheme: dark)");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const art = mountAssessmentArt(page.querySelector("canvas.assessment-art"));
const preferenceKey = "bodhiqa:frontpage-assessment-theme";
const accentedOptions = new Map(assessmentPalettes.map(([hex, name]) => ["#" + hex, name]));
let playing = true;

for (const [hex, name] of accentedOptions) colour.add(new Option(name + " " + hex, hex));
for (const [id, name] of Object.entries(assessmentScenes)) animation.add(new Option(name, id));

function currentMode() {
    const preference = document.documentElement.dataset.siteMode;
    return preference === "dark" || (preference !== "light" && systemMode.matches) ? "dark" : "light";
}

function render() {
    page.style.setProperty("--assessment-tone", colour.value);
    motion.disabled = reducedMotion.matches;
    motion.textContent = reducedMotion.matches ? "Reduced motion" : playing ? "Pause animation" : "Play animation";
    art.update({ accent: colour.value, scene: animation.value, playing, mode: currentMode() });
}

function save() {
    try {
        localStorage.setItem(preferenceKey, JSON.stringify({ accent: colour.value, scene: animation.value, playing }));
    } catch {
        // The current view still supports appearance changes.
    }
}

let saved;
try { saved = JSON.parse(localStorage.getItem(preferenceKey) ?? "null"); } catch { saved = null; }
colour.value = accentedOptions.has(saved?.accent) ? saved.accent : defaultAccent;
animation.value = Object.hasOwn(assessmentScenes, saved?.scene) ? saved.scene : defaultAssessmentScene;
playing = saved?.playing !== false;

function update() { render(); save(); }
colour.addEventListener("change", update);
animation.addEventListener("change", update);
motion.addEventListener("click", () => { playing = !playing; update(); });
systemMode.addEventListener("change", render);
reducedMotion.addEventListener("change", render);
new MutationObserver(render).observe(document.documentElement, { attributeFilter: ["data-site-mode"] });
render();
panel.hidden = false;
