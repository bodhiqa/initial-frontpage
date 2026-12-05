import { assessmentPalettes, assessmentScenes, defaultAccent, defaultAssessmentScene } from "./assessment-art.js";

const colors = new Set(assessmentPalettes.map(([hex]) => "#" + hex));
export const defaultFrontpageAppearance = Object.freeze({
    accent: defaultAccent,
    scene: defaultAssessmentScene,
    mode: "system",
    motion: true,
});

export function parseFrontpageAppearance(value) {
    if (!value || typeof value !== "object" || Object.keys(value).length !== 4) return null;
    const { accent, scene, mode, motion } = value;
    if (!colors.has(accent) || typeof scene !== "string" || !Object.hasOwn(assessmentScenes, scene)
        || !["system", "light", "dark"].includes(mode) || typeof motion !== "boolean") return null;
    return { accent, scene, mode, motion };
}
