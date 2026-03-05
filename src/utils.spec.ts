import { changeOpacity, formatDate, getColor, getDate } from "./utils"
describe("utils", () => {
    describe("getColor", () => {
        it("throws when colors has less than two entries", () => {
            expect(() =>
                getColor({
                    value: 10,
                    goal: 100,
                    step: 50,
                    colors: ["#ff0000"],
                })
            ).toThrow()
        })
        it("returns pre-goal grayscale with 0 opacity at value 0", () => {
            const color = getColor({
                value: 0,
                goal: 100,
                step: 50,
                colors: ["#ff0000", "#00ff00"],
            })
            expect(color).toBe("rgba(128,128,128,0.00)")
        })
        it("returns base color with target pre-goal opacity at goal", () => {
            const color = getColor({
                value: 100,
                goal: 100,
                step: 50,
                colors: ["#ff0000", "#00ff00"],
            })
            expect(color).toBe("rgba(255,0,0,0.65)")
        })
        it("interpolates color inside post-goal segments", () => {
            const color = getColor({
                value: 150,
                goal: 100,
                step: 100,
                colors: ["#000000", "#ffffff"],
            })
            expect(color).toBe("rgba(128,128,128,0.95)")
        })
        it("returns last color with fixed opacity when saturation increase is disabled", () => {
            const color = getColor({
                value: 1000,
                goal: 100,
                step: 100,
                colors: ["#000000", "#ff0000"],
                saturationIncrease: false,
            })
            expect(color).toBe("rgba(255,0,0,0.45)")
        })
    })
    describe("changeOpacity", () => {
        it("changes opacity in rgba string", () => {
            expect(changeOpacity("rgba(10,20,30,0.4)", 0.9)).toBe(
                "rgba(10,20,30,0.9)"
            )
        })
        it("throws on invalid color string", () => {
            expect(() => changeOpacity("#ffffff", 0.3)).toThrow()
        })
    })
    describe("getDate", () => {
        it("returns next day in YYYY-MM-DD", () => {
            expect(getDate("2025-03-31", "next")).toBe("2025-04-01")
        })
        it("returns previous day in YYYY-MM-DD", () => {
            expect(getDate("2025-04-01", "prev")).toBe("2025-03-31")
        })
        it("throws on invalid date string", () => {
            expect(() => getDate("not-a-date", "next")).toThrow()
        })
    })
    describe("formatDate", () => {
        it("formats date to YYYY-MM-DD", () => {
            const date = new Date(2025, 0, 5)
            expect(formatDate(date)).toBe("2025-01-05")
        })
    })})