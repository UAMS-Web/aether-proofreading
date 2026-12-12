// All enabled fields on the page share one dictionary and one background worker.
let worker
let nextId = 0
const pending = new Map()

function stopWorker(failed) {
    if (failed !== worker) return
    failed.terminate()
    worker = undefined
    for (const { reject } of pending.values()) reject(new Error('Proofreading worker stopped'))
    pending.clear()
}

export function checkText(text) {
    if (!worker) {
        worker = new Worker(new URL('./harper-worker.js', import.meta.url), { type: 'module' })
        const current = worker
        worker.onerror = () => stopWorker(current)
        worker.onmessageerror = () => stopWorker(current)
        worker.onmessage = ({ data }) => {
            const request = pending.get(data.id)
            if (!request) return
            pending.delete(data.id)
            if (data.error) request.reject(new Error('Harper could not check the text'))
            else request.resolve(data.findings)
        }
    }

    const id = ++nextId
    return new Promise((resolve, reject) => {
        pending.set(id, { resolve, reject })
        try {
            worker.postMessage({ id, text })
        } catch (error) {
            pending.delete(id)
            reject(error)
        }
    })
}
