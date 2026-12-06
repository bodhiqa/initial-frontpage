import { mountAssessmentArt } from "./assessment-art.js";
import { defaultFrontpageAppearance, parseFrontpageAppearance } from "./frontpage-appearance-settings.js";

const publishedAppearanceUrl = "https://work.bodhiqa.com/api/frontpage/appearance";
const storageKey = "bodhiqa:public-site-theme";
const modes = [
    { value: "system", label: "System mode", icon: '<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8m-4-4v4"/>' },
    { value: "light", label: "Light mode", icon: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4m0-14.2-1.4 1.4M6.3 17.7l-1.4 1.4"/>' },
    { value: "dark", label: "Dark mode", icon: '<path d="M20.9 13.35A9 9 0 0 1 10.65 3.1 9 9 0 1 0 20.9 13.35Z"/>' },
];
const root = document.documentElement;
const canvas = document.querySelector("canvas.assessment-art");
const art = canvas ? mountAssessmentArt(canvas) : null;
const systemMode = matchMedia("(prefers-color-scheme: dark)");
let appearance = defaultFrontpageAppearance;
let preference = readPreference();

function readPreference() {
    try {
        const stored = localStorage.getItem(storageKey);
        return modes.some(({ value }) => value === stored) ? stored : null;
    } catch {
        return null;
    }
}

function mountThemePicker() {
    const header = document.querySelector(".site-header");
    if (!header) return [];
    const actions = document.createElement("div");
    actions.className = "header-actions";
    const picker = document.createElement("div");
    picker.className = "theme-picker";
    picker.setAttribute("role", "group");
    picker.setAttribute("aria-label", "Appearance");
    const buttons = modes.map(({ value, label, icon }) => {
        const button = document.createElement("button");
        button.type = "button";
        button.value = value;
        button.title = value === "system" ? "System mode (follows your device)" : label;
        button.setAttribute("aria-label", label);
        button.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + icon + "</svg>";
        button.addEventListener("click", () => {
            preference = value;
            try {
                localStorage.setItem(storageKey, value);
            } catch {
                // Keep the selection for this page when browser storage is unavailable.
            }
            render();
        });
        return button;
    });
    picker.append(...buttons);
    actions.append(picker);
    const link = header.querySelector(".header-link");
    if (link) actions.append(link);
    header.append(actions);
    return buttons;
}

const buttons = mountThemePicker();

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
