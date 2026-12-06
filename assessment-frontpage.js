import { mountAssessmentArt } from "./assessment-art.js";
import { defaultFrontpageAppearance, parseFrontpageAppearance } from "./frontpage-appearance-settings.js";

const publishedAppearanceUrl = "https://work.bodhiqa.com/api/frontpage/appearance";
const storageKey = "bodhiqa:public-site-theme";
const modes = new Set(["system", "light", "dark"]);
const root = document.documentElement;
const canvas = document.querySelector("canvas.assessment-art");
const art = canvas ? mountAssessmentArt(canvas) : null;
const systemMode = matchMedia("(prefers-color-scheme: dark)");
let appearance = defaultFrontpageAppearance;
let preference = readPreference();

function readPreference() {
    try {
        const stored = localStorage.getItem(storageKey);
        return modes.has(stored) ? stored : null;
    } catch {
        return null;
    }
}

const buttons = [...document.querySelectorAll(".theme-picker button")];
for (const button of buttons) {
    button.addEventListener("click", () => {
        preference = button.value;
        try {
            localStorage.setItem(storageKey, preference);
        } catch {
            // Keep the selection for this page when browser storage is unavailable.
        }
        render();
    });
}

function render() {
    const selectedMode = preference ?? appearance.mode;
    root.dataset.siteMode = selectedMode;
    root.style.setProperty("--published-frontpage-tone", appearance.accent);
    for (const button of buttons) {
        button.setAttribute("aria-pressed", String(button.value === selectedMode));
    }
    const mode = selectedMode === "dark" || (selectedMode === "system" && systemMode.matches)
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
addEventListener("storage", event => {
    if (event.key === storageKey || event.key === null) {
        preference = readPreference();
        render();
    }
});
addEventListener("pageshow", event => {
    if (event.persisted) {
        preference = readPreference() ?? preference;
        render();
        void refreshPublishedAppearance();
    }
});
render();
void refreshPublishedAppearance();
