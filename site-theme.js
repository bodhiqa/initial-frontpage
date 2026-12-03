(() => {
    const storageKey = "bodhiqa:public-site-theme";
    const modes = [
        { value: "system", label: "System mode", icon: '<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8m-4-4v4"/>' },
        { value: "light", label: "Light mode", icon: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4m0-14.2-1.4 1.4M6.3 17.7l-1.4 1.4"/>' },
        { value: "dark", label: "Dark mode", icon: '<path d="M20.9 13.35A9 9 0 0 1 10.65 3.1 9 9 0 1 0 20.9 13.35Z"/>' },
    ];
    const root = document.documentElement;

    try {
        const stored = window.localStorage.getItem(storageKey);
        if (modes.some(({ value }) => value === stored)) root.dataset.siteMode = stored;
    } catch {
        // A blocked storage preference still allows changes on the current page.
    }

    document.addEventListener("DOMContentLoaded", () => {
        const header = document.querySelector(".site-header");
        if (!header) return;

        const actions = document.createElement("div");
        actions.className = "header-actions";
        const picker = document.createElement("div");
        picker.className = "theme-picker";
        picker.setAttribute("role", "group");
        picker.setAttribute("aria-label", "Appearance");

        function select(mode) {
            root.dataset.siteMode = mode;
            for (const button of picker.querySelectorAll("button")) {
                button.setAttribute("aria-pressed", String(button.value === mode));
            }
        }

        for (const { value, label, icon } of modes) {
            const button = document.createElement("button");
            button.type = "button";
            button.value = value;
            button.title = value === "system" ? "System mode (follows your device)" : label;
            button.setAttribute("aria-label", label);
            button.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + icon + "</svg>";
            button.addEventListener("click", () => {
                select(value);
                try { window.localStorage.setItem(storageKey, value); } catch { /* Page-only choice. */ }
            });
            picker.append(button);
        }

        select(root.dataset.siteMode || "system");
        actions.append(picker);
        const link = header.querySelector(".header-link");
        if (link) actions.append(link);
        header.append(actions);
    });
})();
