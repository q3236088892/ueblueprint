import { Blueprint } from "../../dist/ueblueprint.js"
import { analyzeBlueprint, suggestTitle } from "./analyzer.js"
import {
  allTags,
  createBlueprint,
  deleteBlueprint,
  exportAll,
  getBlueprint,
  importAll,
  listBlueprints,
  updateBlueprint,
} from "./store.js"
import { ensureSeedData } from "./seed.js"

const CATEGORIES = [
  { id: "", label: "全部" },
  { id: "projectile", label: "投掷/弹道" },
  { id: "combat", label: "战斗" },
  { id: "movement", label: "移动" },
  { id: "camera", label: "相机" },
  { id: "animation", label: "动画" },
  { id: "input", label: "输入" },
  { id: "gameplay", label: "玩法" },
  { id: "general", label: "通用" },
]

const state = {
  query: "",
  category: "",
  selectedId: null,
  rightTab: "summary",
  editingId: null,
}

const el = {
  list: document.getElementById("bp-list"),
  filters: document.getElementById("filters"),
  search: document.getElementById("search"),
  detailEmpty: document.getElementById("detail-empty"),
  detail: document.getElementById("detail"),
  title: document.getElementById("detail-title"),
  sub: document.getElementById("detail-sub"),
  stats: document.getElementById("stats"),
  viewer: document.getElementById("viewer"),
  summary: document.getElementById("auto-summary"),
  features: document.getElementById("features"),
  notes: document.getElementById("notes"),
  cpp: document.getElementById("cpp"),
  tags: document.getElementById("detail-tags"),
  toast: document.getElementById("toast"),
  modal: document.getElementById("modal"),
  formTitle: document.getElementById("form-title"),
  formCategory: document.getElementById("form-category"),
  formTags: document.getElementById("form-tags"),
  formNotes: document.getElementById("form-notes"),
  formText: document.getElementById("form-text"),
  formModalTitle: document.getElementById("modal-title"),
  count: document.getElementById("count-label"),
}

function toast(msg) {
  el.toast.textContent = msg
  el.toast.classList.add("show")
  clearTimeout(toast._t)
  toast._t = setTimeout(() => el.toast.classList.remove("show"), 2200)
}

function escapeHtml(s) {
  return String(s ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
}

function formatTime(iso) {
  if (!iso) return ""
  try {
    const d = new Date(iso)
    return d.toLocaleString()
  } catch {
    return iso
  }
}

function renderFilters() {
  el.filters.innerHTML = CATEGORIES.map(
    (c) =>
      `<button class="chip ${state.category === c.id ? "active" : ""}" data-cat="${c.id}">${c.label}</button>`
  ).join("")
}

function renderList() {
  const items = listBlueprints({ query: state.query, category: state.category })
  el.count.textContent = `${items.length} 条`
  if (!items.length) {
    el.list.innerHTML = `<div class="empty-list">没有匹配的蓝图。<br/>点击右上角「新建」添加。</div>`
    return
  }
  el.list.innerHTML = items
    .map((it) => {
      const active = it.id === state.selectedId ? "active" : ""
      const tags = (it.tags || [])
        .slice(0, 3)
        .map((t) => `<span class="tag">${escapeHtml(t)}</span>`)
        .join("")
      return `
      <button class="list-item ${active}" data-id="${it.id}">
        <div class="title">${escapeHtml(it.title)}</div>
        <div class="meta">
          <span class="tag cat">${escapeHtml(it.category || "general")}</span>
          ${tags}
        </div>
        <p class="snippet">${escapeHtml((it.notes || it.autoSummary || "").replace(/\n/g, " "))}</p>
      </button>`
    })
    .join("")
}

function setViewerText(text) {
  // Recreate ueb-blueprint so parser re-reads template content
  el.viewer.innerHTML = ""
  const host = document.createElement("ueb-blueprint")
  host.style.setProperty("--ueb-height", "100%")
  const tpl = document.createElement("template")
  tpl.innerHTML = text && text.trim() ? text : ""
  host.appendChild(tpl)
  el.viewer.appendChild(host)
}

function renderDetail() {
  const item = state.selectedId ? getBlueprint(state.selectedId) : null
  if (!item) {
    el.detail.classList.add("hidden")
    el.detailEmpty.classList.remove("hidden")
    el.viewer.innerHTML = ""
    return
  }
  el.detailEmpty.classList.add("hidden")
  el.detail.classList.remove("hidden")

  el.title.textContent = item.title
  el.sub.textContent = `更新于 ${formatTime(item.updatedAt)} · ${item.category || "general"}`
  el.tags.innerHTML = (item.tags || [])
    .map((t) => `<span class="tag">${escapeHtml(t)}</span>`)
    .join("")

  const st = item.stats || {}
  el.stats.innerHTML = [
    ["节点", st.nodes ?? "-"],
    ["调用", st.calls ?? "-"],
    ["事件", st.events ?? "-"],
    ["分支", st.branches ?? "-"],
  ]
    .map(
      ([k, v]) => `<div class="stat"><b>${escapeHtml(v)}</b><span>${k}</span></div>`
    )
    .join("")

  el.summary.textContent = item.autoSummary || "暂无自动分析"
  el.features.innerHTML = (item.features || [])
    .map((f) => `<li>${escapeHtml(f)}</li>`)
    .join("") || "<li>无</li>"
  el.notes.value = item.notes || ""
  el.cpp.textContent = item.autoCpp || "// 无"

  document.querySelectorAll(".tab").forEach((t) => {
    t.classList.toggle("active", t.dataset.tab === state.rightTab)
  })
  document.querySelectorAll("[data-pane]").forEach((p) => {
    p.classList.toggle("hidden", p.dataset.pane !== state.rightTab)
  })

  setViewerText(item.blueprintText || "")
}

function selectItem(id) {
  state.selectedId = id
  renderList()
  renderDetail()
}

function openModal(editItem = null) {
  state.editingId = editItem?.id || null
  el.formModalTitle.textContent = editItem ? "编辑蓝图" : "新建蓝图"
  el.formTitle.value = editItem?.title || ""
  el.formCategory.value = editItem?.category || "general"
  el.formTags.value = (editItem?.tags || []).join(", ")
  el.formNotes.value = editItem?.notes || ""
  el.formText.value = editItem?.blueprintText || ""
  el.modal.classList.add("open")
  el.formText.focus()
}

function closeModal() {
  el.modal.classList.remove("open")
  state.editingId = null
}

function analyzeAndFillForm() {
  const text = el.formText.value
  if (!text.trim()) {
    toast("请先粘贴蓝图文本")
    return
  }
  const title = el.formTitle.value.trim() || suggestTitle(text)
  const analysis = analyzeBlueprint(text, title)
  if (!el.formTitle.value.trim()) el.formTitle.value = title
  if (!el.formTags.value.trim()) el.formTags.value = analysis.tags.join(", ")
  toast(`已分析：${analysis.stats.nodes} 个节点`)
}

function saveForm() {
  const blueprintText = el.formText.value.trim()
  if (!blueprintText) {
    toast("蓝图文本不能为空")
    return
  }
  let title = el.formTitle.value.trim()
  if (!title) title = suggestTitle(blueprintText)

  const analysis = analyzeBlueprint(blueprintText, title)
  const manualTags = el.formTags.value
    .split(/[,，\s]+/)
    .map((t) => t.trim())
    .filter(Boolean)
  const tags = [...new Set([...(manualTags.length ? manualTags : analysis.tags), ...analysis.tags])]

  const payload = {
    title,
    category: el.formCategory.value || analysis.tags[0] || "general",
    tags,
    notes: el.formNotes.value,
    blueprintText,
    autoSummary: analysis.summary,
    autoCpp: analysis.cpp,
    features: analysis.features,
    stats: analysis.stats,
  }

  let item
  if (state.editingId) {
    item = updateBlueprint(state.editingId, payload)
    toast("已更新")
  } else {
    item = createBlueprint(payload)
    toast("已创建")
  }
  closeModal()
  selectItem(item.id)
  renderFilters()
}

function reanalyzeCurrent() {
  const item = getBlueprint(state.selectedId)
  if (!item) return
  const analysis = analyzeBlueprint(item.blueprintText, item.title)
  updateBlueprint(item.id, {
    autoSummary: analysis.summary,
    autoCpp: analysis.cpp,
    features: analysis.features,
    stats: analysis.stats,
    tags: [...new Set([...(item.tags || []), ...analysis.tags])],
  })
  toast("已重新生成说明与伪代码")
  renderList()
  renderDetail()
}

function saveNotes() {
  if (!state.selectedId) return
  updateBlueprint(state.selectedId, { notes: el.notes.value })
  toast("备注已保存")
  renderList()
}

function removeCurrent() {
  if (!state.selectedId) return
  const item = getBlueprint(state.selectedId)
  if (!item) return
  if (!confirm(`确定删除「${item.title}」？`)) return
  deleteBlueprint(item.id)
  state.selectedId = null
  toast("已删除")
  renderList()
  renderDetail()
}

function doExport() {
  const blob = new Blob([exportAll()], { type: "application/json" })
  const a = document.createElement("a")
  a.href = URL.createObjectURL(blob)
  a.download = `ueblueprint-library-${new Date().toISOString().slice(0, 10)}.json`
  a.click()
  URL.revokeObjectURL(a.href)
  toast("已导出 JSON")
}

function doImport(file) {
  const reader = new FileReader()
  reader.onload = () => {
    try {
      const n = importAll(String(reader.result), { merge: true })
      toast(`已导入，当前共 ${n} 条`)
      renderList()
      renderDetail()
    } catch (e) {
      toast("导入失败：" + e.message)
    }
  }
  reader.readAsText(file)
}

function copyCpp() {
  const text = el.cpp.textContent || ""
  navigator.clipboard?.writeText(text).then(
    () => toast("C++ 伪代码已复制"),
    () => toast("复制失败，请手动选择")
  )
}

function bindEvents() {
  el.search.addEventListener("input", () => {
    state.query = el.search.value
    renderList()
  })

  el.filters.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-cat]")
    if (!btn) return
    state.category = btn.dataset.cat
    renderFilters()
    renderList()
  })

  el.list.addEventListener("click", (e) => {
    const item = e.target.closest("[data-id]")
    if (!item) return
    selectItem(item.dataset.id)
  })

  document.getElementById("btn-new").addEventListener("click", () => openModal(null))
  document.getElementById("btn-edit").addEventListener("click", () => {
    const item = getBlueprint(state.selectedId)
    if (item) openModal(item)
  })
  document.getElementById("btn-delete").addEventListener("click", removeCurrent)
  document.getElementById("btn-reanalyze").addEventListener("click", reanalyzeCurrent)
  document.getElementById("btn-save-notes").addEventListener("click", saveNotes)
  document.getElementById("btn-copy-cpp").addEventListener("click", copyCpp)
  document.getElementById("btn-export").addEventListener("click", doExport)
  document.getElementById("btn-import").addEventListener("click", () => {
    document.getElementById("import-file").click()
  })
  document.getElementById("import-file").addEventListener("change", (e) => {
    const f = e.target.files?.[0]
    if (f) doImport(f)
    e.target.value = ""
  })

  document.getElementById("btn-modal-close").addEventListener("click", closeModal)
  document.getElementById("btn-modal-cancel").addEventListener("click", closeModal)
  document.getElementById("btn-modal-analyze").addEventListener("click", analyzeAndFillForm)
  document.getElementById("btn-modal-save").addEventListener("click", saveForm)
  el.modal.addEventListener("click", (e) => {
    if (e.target === el.modal) closeModal()
  })

  document.querySelectorAll(".tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      state.rightTab = tab.dataset.tab
      renderDetail()
    })
  })

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && el.modal.classList.contains("open")) closeModal()
  })
}

function init() {
  // Ensure Blueprint custom element is registered via side-effect import
  void Blueprint
  ensureSeedData()
  bindEvents()
  renderFilters()
  renderList()
  const first = listBlueprints()[0]
  if (first) selectItem(first.id)
  else renderDetail()
}

init()
