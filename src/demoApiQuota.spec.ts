import {
    consumeDemoApiQuotaRequest,
    demoApiQuotaLimit,
    getDemoApiQuota,
    resetDemoApiQuota,
} from "./demoApiQuota"

describe("demoApiQuota", () => {
    beforeEach(() => {
        localStorage.clear()
    })

    it("starts with full quota", () => {
        const quota = getDemoApiQuota()
        expect(quota.limit).toBe(demoApiQuotaLimit)
        expect(quota.used).toBe(0)
        expect(quota.remaining).toBe(demoApiQuotaLimit)
        expect(quota.clientId.length).toBeGreaterThan(0)
    })

    it("allows exactly 200 requests and blocks 201st", () => {
        for (let i = 0; i < demoApiQuotaLimit; i++) {
            const decision = consumeDemoApiQuotaRequest()
            expect(decision.canRequest).toBe(true)
        }

        const blocked = consumeDemoApiQuotaRequest()
        expect(blocked.canRequest).toBe(false)
        expect(blocked.quota.used).toBe(demoApiQuotaLimit)
        expect(blocked.quota.remaining).toBe(0)
    })

    it("persists usage for the same client", () => {
        consumeDemoApiQuotaRequest()
        consumeDemoApiQuotaRequest()
        const quota = getDemoApiQuota()
        expect(quota.used).toBe(2)
        expect(quota.remaining).toBe(demoApiQuotaLimit - 2)
    })

    it("can reset usage for current client", () => {
        consumeDemoApiQuotaRequest()
        resetDemoApiQuota()
        const quota = getDemoApiQuota()
        expect(quota.used).toBe(0)
        expect(quota.remaining).toBe(demoApiQuotaLimit)
    })
})
