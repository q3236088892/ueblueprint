const STORAGE_KEY = "ueblueprint_library_v1"

function uid() {
  return "bp_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 8)
}

function now() {
  return new Date().toISOString()
}

function readAll() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const data = JSON.parse(raw)
    return Array.isArray(data) ? data : []
  } catch {
    return []
  }
}

function writeAll(items) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
}

export function listBlueprints({ query = "", tag = "", category = "" } = {}) {
  let items = readAll()
  const q = query.trim().toLowerCase()
  if (q) {
    items = items.filter((it) => {
      const hay = [
        it.title,
        it.notes,
        it.autoSummary,
        it.category,
        ...(it.tags || []),
      ]
        .join(" ")
        .toLowerCase()
      return hay.includes(q)
    })
  }
  if (tag) {
    items = items.filter((it) => (it.tags || []).includes(tag))
  }
  if (category) {
    items = items.filter((it) => it.category === category)
  }
  return items.sort((a, b) => (b.updatedAt || "").localeCompare(a.updatedAt || ""))
}

export function getBlueprint(id) {
  return readAll().find((it) => it.id === id) || null
}

export function createBlueprint(payload) {
  const items = readAll()
  const item = {
    id: uid(),
    title: payload.title || "未命名",
    category: payload.category || "general",
    tags: payload.tags || [],
    notes: payload.notes || "",
    blueprintText: payload.blueprintText || "",
    autoSummary: payload.autoSummary || "",
    autoCpp: payload.autoCpp || "",
    features: payload.features || [],
    stats: payload.stats || {},
    createdAt: now(),
    updatedAt: now(),
  }
  items.unshift(item)
  writeAll(items)
  return item
}

export function updateBlueprint(id, patch) {
  const items = readAll()
  const idx = items.findIndex((it) => it.id === id)
  if (idx < 0) return null
  items[idx] = {
    ...items[idx],
    ...patch,
    id,
    updatedAt: now(),
  }
  writeAll(items)
  return items[idx]
}

export function deleteBlueprint(id) {
  const items = readAll().filter((it) => it.id !== id)
  writeAll(items)
  return true
}

export function exportAll() {
  return JSON.stringify(readAll(), null, 2)
}

export function importAll(jsonText, { merge = true } = {}) {
  const incoming = JSON.parse(jsonText)
  if (!Array.isArray(incoming)) throw new Error("导入数据必须是数组")
  if (!merge) {
    writeAll(incoming)
    return incoming.length
  }
  const map = new Map(readAll().map((it) => [it.id, it]))
  for (const it of incoming) {
    if (!it || !it.id) continue
    map.set(it.id, { ...map.get(it.id), ...it })
  }
  const merged = [...map.values()]
  writeAll(merged)
  return merged.length
}

export function countBlueprints() {
  return readAll().length
}

export function allTags() {
  const set = new Set()
  for (const it of readAll()) {
    for (const t of it.tags || []) set.add(t)
  }
  return [...set].sort()
}

export function clearAll() {
  writeAll([])
}
