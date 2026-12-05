import { mountAssessmentArt } from "./assessment-art.js";
import { defaultFrontpageAppearance, parseFrontpageAppearance } from "./frontpage-appearance-settings.js";

const publishedAppearanceUrl = "https://work.bodhiqa.com/api/frontpage/appearance";
const root = document.documentElement;
const canvas = document.querySelector("canvas.assessment-art");
const art = canvas ? mountAssessmentArt(canvas) : null;
const systemMode = matchMedia("(prefers-color-scheme: dark)");
let appearance = defaultFrontpageAppearance;

function render() {
    root.dataset.siteMode = appearance.mode;
    root.style.setProperty("--published-frontpage-tone", appearance.accent);
    const mode = appearance.mode === "dark" || (appearance.mode === "system" && systemMode.matches)
        ? "dark" : "light";
    art?.update({ accent: appearance.accent, scene: appearance.scene, mode, playing: appearance.motion });
}

async function refreshPublishedAppearance() {
    try {
        const response = await fetch(publishedAppearanceUrl, {
            credentials: "omit",
            redirect: "error",
            referrerPolicy: "no-referrer",
            signal: AbortSignal.timeout(2200),
        });
        if (!response.ok) return;
        const published = parseFrontpageAppearance((await response.json()).appearance);
        if (published) {
            appearance = published;
            render();
        }
    } catch {
        // Keep the last validated appearance during a publication outage.
    }
}

systemMode.addEventListener("change", render);
addEventListener("pageshow", event => {
    if (event.persisted) void refreshPublishedAppearance();
});
render();
void refreshPublishedAppearance();
