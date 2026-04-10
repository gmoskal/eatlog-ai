export const demoApiQuotaLimit = 200
const clientIdStorageKey = "eatlog.demo.client.id"
const usedStorageKeyPrefix = "eatlog.demo.api.used."

export type DemoApiQuota = {
    clientId: string
    limit: number
    used: number
    remaining: number
}

type DemoApiQuotaDecision = {
    canRequest: boolean
    quota: DemoApiQuota
}

const readStorage = (key: string): string | null => {
    if (typeof window === "undefined") return null
    try {
        return window.localStorage.getItem(key)
    } catch {
        return null
    }
}

const writeStorage = (key: string, value: string) => {
    if (typeof window === "undefined") return
    try {
        window.localStorage.setItem(key, value)
    } catch {
        return
    }
}

const createClientId = () => {
    if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
        return crypto.randomUUID()
    }
    return `demo-${Date.now()}-${Math.random().toString(16).slice(2)}`
}

const getClientId = () => {
    const fromStorage = readStorage(clientIdStorageKey)
    if (fromStorage) return fromStorage
    const created = createClientId()
    writeStorage(clientIdStorageKey, created)
    return created
}

const usedStorageKey = (clientId: string) => `${usedStorageKeyPrefix}${clientId}`

const readUsed = (clientId: string) => {
    const fromStorage = readStorage(usedStorageKey(clientId))
    if (!fromStorage) return 0
    const parsed = Number.parseInt(fromStorage, 10)
    if (Number.isNaN(parsed) || parsed < 0) return 0
    return parsed
}

const writeUsed = (clientId: string, used: number) =>
    writeStorage(usedStorageKey(clientId), String(used))

const toQuota = (clientId: string, used: number): DemoApiQuota => {
    const normalizedUsed = Math.min(Math.max(used, 0), demoApiQuotaLimit)
    return {
        clientId,
        limit: demoApiQuotaLimit,
        used: normalizedUsed,
        remaining: demoApiQuotaLimit - normalizedUsed,
    }
}

export const getDemoApiQuota = (): DemoApiQuota => {
    const clientId = getClientId()
    return toQuota(clientId, readUsed(clientId))
}

export const consumeDemoApiQuotaRequest = (): DemoApiQuotaDecision => {
    const current = getDemoApiQuota()
    if (current.remaining <= 0) {
        return { canRequest: false, quota: current }
    }
    const nextUsed = current.used + 1
    writeUsed(current.clientId, nextUsed)
    return { canRequest: true, quota: toQuota(current.clientId, nextUsed) }
}

export const getDemoQuotaReachedMessage = (limit: number) =>
    `Demo limit reached (${limit} requests).`

export const resetDemoApiQuota = () => {
    const clientId = readStorage(clientIdStorageKey)
    if (!clientId) return
    if (typeof window === "undefined") return
    try {
        window.localStorage.removeItem(usedStorageKey(clientId))
    } catch {
        return
    }
}
