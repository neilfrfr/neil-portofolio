import { firebaseConfig } from "./firebase-config.js";
import { cloudinaryConfig } from "./cloudinary-config.js";
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  getAuth,
  signInWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  signOut,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {
  getFirestore,
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  onSnapshot,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

// ---------- Firebase setup (Auth + Firestore only — no Storage, no billing needed) ----------
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const recordsCol = collection(db, "records");
const projectsCol = collection(db, "projects");

// ---------- Shared UI helpers from site.js ----------
const { showToast, openModal, closeModal } = window.Site || {
  showToast: () => {},
  openModal: (el) => el && el.classList.add("active"),
  closeModal: (el) => el && el.classList.remove("active")
};

// ---------- Local state ----------
let allRecords = [];      // everything currently in the "records" collection, kept in sync live
let allProjects = [];     // everything currently in the "projects" collection, kept in sync live
let isAdmin = false;
let activeCategory = "all";

// ---------- DOM refs that exist on every page (nav + login modal) ----------
const adminNavBtn = document.getElementById("adminNavBtn");
const loginModal = document.getElementById("loginModal");
const loginForm = document.getElementById("loginForm");
const loginError = document.getElementById("loginError");
const googleLoginBtn = document.getElementById("googleLoginBtn");

// Only these addresses are allowed to act as admin. This is a convenience
// check for a clear error message — the real enforcement is in your
// Firestore security rules (see README), since a client-side check alone
// can't stop someone from writing to the database directly.
const ADMIN_EMAILS = ["neilfrancis736@gmail.com", "neilfrancis.espinosa@cvsu.edu.ph"];

// ---------- Documents page refs (documents.html only) ----------
const recordModal = document.getElementById("recordModal");
const recordForm = document.getElementById("recordForm");
const recordModalTitle = document.getElementById("recordModalTitle");
const recordError = document.getElementById("recordError");
const recordSubmitBtn = document.getElementById("recordSubmitBtn");
const currentFileNote = document.getElementById("currentFileNote");

const viewerModal = document.getElementById("viewerModal");
const viewerTitle = document.getElementById("viewerTitle");
const viewerMeta = document.getElementById("viewerMeta");
const viewerBody = document.getElementById("viewerBody");
const viewerDownloadBtn = document.getElementById("viewerDownloadBtn");
const viewerOpenBtn = document.getElementById("viewerOpenBtn");

// ---------- Projects page refs (projects.html only) ----------
const projectModal = document.getElementById("projectModal");
const projectForm = document.getElementById("projectForm");
const projectModalTitle = document.getElementById("projectModalTitle");
const projectError = document.getElementById("projectError");
const projectSubmitBtn = document.getElementById("projectSubmitBtn");
const currentProjectImageNote = document.getElementById("currentProjectImageNote");
const caseStudyList = document.getElementById("caseStudyList");
const projectsEmptyState = document.getElementById("projectsEmptyState");
const addProjectBtns = document.querySelectorAll(".add-project-btn");

// ---------- Home page refs (index.html only) ----------
const featuredProjectsGrid = document.getElementById("featuredProjectsGrid");
const featuredEmptyState = document.getElementById("featuredEmptyState");

const toastEl = document.getElementById("toast");

// ================================================================
// Auth
// ================================================================
if (adminNavBtn) {
  adminNavBtn.addEventListener("click", async () => {
    if (isAdmin) {
      const sure = confirm("Log out of admin mode?");
      if (sure) {
        await signOut(auth);
        showToast("Logged out.");
      }
    } else {
      loginError.classList.remove("active");
      loginForm.reset();
      openModal(loginModal);
    }
  });
}

if (googleLoginBtn) {
  googleLoginBtn.addEventListener("click", async () => {
    loginError.classList.remove("active");
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      if (!ADMIN_EMAILS.includes(result.user.email)) {
        await signOut(auth);
        loginError.textContent = "That Google account isn't authorized for admin access.";
        loginError.classList.add("active");
        return;
      }
      closeModal(loginModal);
      showToast("Logged in as admin.");
    } catch (err) {
      console.error("Google login failed:", err.code, err.message);
      if (err.code !== "auth/popup-closed-by-user") {
        loginError.textContent = "Couldn't sign in with Google.";
        loginError.classList.add("active");
      }
    }
  });
}

if (loginForm) {
  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    loginError.classList.remove("active");
    const email = document.getElementById("loginEmail").value.trim();
    const password = document.getElementById("loginPassword").value;
    try {
      await signInWithEmailAndPassword(auth, email, password);
      closeModal(loginModal);
      showToast("Logged in as admin.");
    } catch (err) {
      console.error("Email/password login failed:", err.code, err.message);
      loginError.textContent = "Couldn't log in — check your email and password.";
      loginError.classList.add("active");
    }
  });
}

onAuthStateChanged(auth, (user) => {
  isAdmin = !!user;
  if (adminNavBtn) {
    adminNavBtn.textContent = isAdmin ? "Log out" : "Admin";
    adminNavBtn.classList.toggle("is-logged-in", isAdmin);
  }
  document.querySelectorAll(".admin-only").forEach((el) => {
    el.style.display = isAdmin ? "" : "none";
  });
  renderActiveTab();
  renderProjects();
});

// ================================================================
// Escaping helpers
// ================================================================
function escapeHtml(str) {
  return String(str || "").replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[c]));
}
function escapeAttr(str) {
  return escapeHtml(str);
}

// ================================================================
// File type detection (for the document viewer)
// ================================================================
function detectFileType(fileName, url) {
  const source = (fileName || url || "").split(/[?#]/)[0].toLowerCase();
  const ext = source.includes(".") ? source.split(".").pop() : "";
  if (ext === "pdf") return "pdf";
  if (["jpg", "jpeg", "png", "webp", "gif"].includes(ext)) return "image";
  if (["doc", "docx"].includes(ext)) return "doc";
  return "unknown";
}

const CATEGORY_LABELS = {
  activities: "Activity",
  "short-quiz": "Short quiz",
  "long-quiz": "Long quiz",
  exams: "Exam",
  certificates: "Certificate"
};
const FOLDER_TITLES = {
  all: "All documents",
  activities: "Activities",
  "short-quiz": "Short quizzes",
  "long-quiz": "Long quizzes",
  exams: "Exams",
  certificates: "Certificates"
};
const FOLDERS = Object.keys(FOLDER_TITLES);

// ================================================================
// Small shared helpers
// ================================================================
const ICONS = {
  edit: '<svg class="icon" aria-hidden="true" viewBox="0 0 24 24"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>',
  trash: '<svg class="icon" aria-hidden="true" viewBox="0 0 24 24"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/></svg>',
  file: '<svg class="icon" aria-hidden="true" viewBox="0 0 24 24"><path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8Z"/><path d="M14 3v5h5"/><path d="M9 13h6M9 17h4"/></svg>',
  external: '<svg class="icon" aria-hidden="true" viewBox="0 0 24 24"><path d="M14 4h6v6"/><path d="M20 4 10 14"/><path d="M19 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h5"/></svg>'
};

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
function formatDate(iso, style = "short") {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || "");
  if (!m) return iso || "";
  const month = MONTHS[Number(m[2]) - 1];
  return style === "stamp" ? `${Number(m[3])} ${month.toUpperCase()} ${m[1]}` : `${month} ${Number(m[3])}, ${m[1]}`;
}

// Cloudinary renders a PDF's first page (or a smaller image) on the fly.
function thumbnailFor(record) {
  const url = record.fileURL || "";
  const type = detectFileType(record.fileName, url);
  const isCloudinary = /res\.cloudinary\.com\/[^/]+\/image\/upload\//.test(url);
  if (type === "pdf" && isCloudinary) {
    return url.replace("/image/upload/", "/image/upload/pg_1,w_520,c_limit,q_auto/").replace(/\.pdf(\?.*)?$/i, ".jpg");
  }
  if (type === "image") {
    return isCloudinary ? url.replace("/image/upload/", "/image/upload/w_520,c_limit,q_auto,f_auto/") : url;
  }
  return null;
}
function fileKind(record) {
  if (!record.fileURL) return "No file";
  const type = detectFileType(record.fileName, record.fileURL);
  return { pdf: "PDF", image: "Image", doc: "Word document" }[type] || "File";
}

// ================================================================
// Documents directory (documents.html): folders, search, sort
// ================================================================
const sheetGrid = document.getElementById("sheetGrid");
const docSearch = document.getElementById("docSearch");
const docSort = document.getElementById("docSort");
const folderTitle = document.getElementById("folderTitle");
const folderNote = document.getElementById("folderNote");
let recordsLoaded = false;
let stampPress = false;

if (sheetGrid) {
  const params = new URLSearchParams(location.search);
  const startFolder = params.get("folder");
  if (FOLDERS.includes(startFolder)) activeCategory = startFolder;
  else activeCategory = "all";
  if (docSearch && params.get("q")) docSearch.value = params.get("q");

  document.querySelectorAll(".folder-tab[data-folder]").forEach((tab) => {
    tab.addEventListener("click", () => setFolder(tab.dataset.folder));
    tab.addEventListener("keydown", (e) => {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      const tabs = [...document.querySelectorAll(".folder-tab[data-folder]")];
      const i = tabs.indexOf(tab) + (e.key === "ArrowRight" ? 1 : -1);
      const next = tabs[(i + tabs.length) % tabs.length];
      next.focus();
      setFolder(next.dataset.folder);
    });
  });
  if (docSearch) {
    docSearch.addEventListener("input", () => { syncUrl(); renderDirectory(); });
    document.addEventListener("keydown", (e) => {
      const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName || "");
      if (e.key === "/" && !typing && !document.querySelector(".modal-overlay.active")) {
        e.preventDefault();
        docSearch.focus();
      }
    });
  }
  if (docSort) docSort.addEventListener("change", renderDirectory);
  sheetGrid.addEventListener("click", (e) => {
    const clear = e.target.closest("[data-clear-search]");
    if (clear) { docSearch.value = ""; syncUrl(); renderDirectory(); docSearch.focus(); }
    const all = e.target.closest("[data-search-all]");
    if (all) setFolder("all");
  });
  markActiveTab();
}

function setFolder(folder) {
  if (!FOLDERS.includes(folder)) return;
  activeCategory = folder;
  stampPress = true;
  markActiveTab();
  syncUrl();
  renderDirectory();
}
function markActiveTab() {
  let active = null;
  document.querySelectorAll(".folder-tab[data-folder]").forEach((t) => {
    const on = t.dataset.folder === activeCategory;
    t.classList.toggle("active", on);
    t.setAttribute("aria-selected", String(on));
    t.tabIndex = on ? 0 : -1;
    if (on) active = t;
  });
  // Scroll only the tab row (never the page) so the joined tab is always visible.
  const row = active && active.parentElement;
  if (row && row.scrollWidth > row.clientWidth) {
    const left = active.offsetLeft - row.offsetLeft;
    const right = left + active.offsetWidth;
    if (left < row.scrollLeft) row.scrollLeft = left - 8;
    else if (right > row.scrollLeft + row.clientWidth) row.scrollLeft = right - row.clientWidth + 32;
  }
}
function syncUrl() {
  const params = new URLSearchParams();
  if (activeCategory !== "all") params.set("folder", activeCategory);
  const q = docSearch ? docSearch.value.trim() : "";
  if (q) params.set("q", q);
  const qs = params.toString();
  history.replaceState(null, "", qs ? `?${qs}` : location.pathname);
}

function matchesQuery(record, q) {
  if (!q) return true;
  const hay = [record.title, record.description, record.date, formatDate(record.date), CATEGORY_LABELS[record.category], record.fileName]
    .join(" ").toLowerCase();
  return q.toLowerCase().split(/\s+/).every((word) => hay.includes(word));
}
function sortRecords(items) {
  const mode = docSort ? docSort.value : "newest";
  const byTitle = (a, b) => (a.title || "").localeCompare(b.title || "", undefined, { numeric: true });
  return [...items].sort((a, b) => {
    if (mode === "title") return byTitle(a, b);
    const d = (a.date || "").localeCompare(b.date || "");
    return (mode === "oldest" ? d : -d) || byTitle(a, b);
  });
}

// ================================================================
// Live data sync — records (documents.html + recent list on index.html)
// ================================================================
const recentDocs = document.getElementById("recentDocs");
if (sheetGrid || recentDocs) {
  onSnapshot(
    recordsCol,
    (snapshot) => {
      allRecords = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
      recordsLoaded = true;
      renderAllTabs();
    },
    (err) => {
      console.error("Failed to load records:", err);
      const msg = `<div class="empty-state compact"><h3>Documents couldn’t load.</h3><p>Check your connection and refresh the page.</p></div>`;
      if (sheetGrid) { sheetGrid.innerHTML = msg; folderNote.textContent = ""; }
      if (recentDocs) recentDocs.innerHTML = msg;
    }
  );
}

function renderAllTabs() {
  renderDirectory();
  renderRecent();
}
function renderActiveTab() {
  renderDirectory();
}

const EMPTY_COPY = {
  all: "No documents yet. Uploaded documents will appear here.",
  activities: "No activities yet. Uploaded activities will appear here.",
  "short-quiz": "No short quizzes yet. Uploaded quizzes will appear here.",
  "long-quiz": "No long quizzes yet. Uploaded quizzes will appear here.",
  exams: "No exams yet. Uploaded exams will appear here.",
  certificates: "No certificates yet. Uploaded certificates will appear here."
};

function renderDirectory() {
  if (!sheetGrid || !recordsLoaded) return;

  document.querySelectorAll("[data-count]").forEach((el) => {
    const key = el.dataset.count;
    const n = key === "all" ? allRecords.length : allRecords.filter((r) => r.category === key).length;
    el.textContent = n;
  });

  const q = docSearch ? docSearch.value.trim() : "";
  const inFolder = allRecords.filter((r) => activeCategory === "all" || r.category === activeCategory);
  const items = sortRecords(inFolder.filter((r) => matchesQuery(r, q)));

  folderTitle.textContent = FOLDER_TITLES[activeCategory];
  const noun = (n) => `${n} document${n === 1 ? "" : "s"}`;
  folderNote.textContent = q ? `${noun(items.length)} matching “${q}”` : noun(items.length);

  if (inFolder.length === 0) {
    sheetGrid.innerHTML = `<div class="empty-state compact"><p>${EMPTY_COPY[activeCategory]}</p></div>`;
    return;
  }
  if (items.length === 0) {
    const elsewhere = activeCategory !== "all" && allRecords.some((r) => matchesQuery(r, q));
    sheetGrid.innerHTML = `
      <div class="empty-state compact">
        <h3>Nothing in ${escapeHtml(FOLDER_TITLES[activeCategory])} matches “${escapeHtml(q)}”.</h3>
        <p>${elsewhere ? "There are matches in other folders." : "Try a shorter word, a topic, or a month like “Nov”."}</p>
        <div class="cta-row">
          ${elsewhere ? `<button class="btn btn-small" type="button" data-search-all>Search all folders</button>` : ""}
          <button class="btn btn-ghost btn-small" type="button" data-clear-search>Clear search</button>
        </div>
      </div>`;
    return;
  }

  sheetGrid.innerHTML = items.map((item, i) => renderSheet(item, i)).join("");
  if (stampPress) {
    sheetGrid.classList.remove("pressing");
    void sheetGrid.offsetWidth;
    sheetGrid.classList.add("pressing");
    stampPress = false;
  }
  sheetGrid.querySelectorAll("img[data-thumb]").forEach((img) => {
    img.addEventListener("error", () => img.closest(".sheet-preview").classList.add("no-thumb"), { once: true });
  });
}

function renderSheet(item, i = 0) {
  const thumb = item.fileURL ? thumbnailFor(item) : null;
  const preview = thumb
    ? `<img data-thumb src="${escapeAttr(thumb)}" alt="" loading="lazy" decoding="async">`
    : "";
  const label = item.fileURL ? fileKind(item) : "No file attached";
  const meta = [CATEGORY_LABELS[item.category] || "Document", label].join(" · ");

  const inner = `
      <div class="sheet-preview${thumb ? "" : " no-thumb"}${detectFileType(item.fileName, item.fileURL) === "image" ? " is-image" : ""}">
        ${preview}
        <span class="sheet-placeholder">${ICONS.file}<span>${escapeHtml(label)}</span></span>
      </div>
      <div class="sheet-body">
        <h3 class="sheet-title">${escapeHtml(item.title)}</h3>
        ${item.description ? `<p class="sheet-desc">${escapeHtml(item.description)}</p>` : ""}
        <p class="sheet-meta">${escapeHtml(meta)}</p>
      </div>`;

  const body = item.fileURL
    ? `<button type="button" class="sheet-open" data-view-id="${item.id}" aria-label="Open ${escapeAttr(item.title)}">${inner}</button>`
    : `<div class="sheet-open is-static">${inner}</div>`;

  const stamp = item.date
    ? `<span class="stamp" style="--tilt:${[-7, -4, -9, -5][i % 4]}deg;--i:${Math.min(i, 12)}" aria-label="Received ${escapeAttr(formatDate(item.date))}"><span>Received</span>${escapeHtml(formatDate(item.date, "stamp"))}</span>`
    : "";

  const adminActions = isAdmin
    ? `<div class="sheet-actions">
         <button class="icon-btn" type="button" title="Edit" aria-label="Edit ${escapeAttr(item.title)}" data-edit-id="${item.id}">${ICONS.edit}</button>
         <button class="icon-btn danger" type="button" title="Delete" aria-label="Delete ${escapeAttr(item.title)}" data-delete-id="${item.id}">${ICONS.trash}</button>
       </div>`
    : "";

  return `<article class="sheet">${body}${stamp}${adminActions}</article>`;
}

// Home page: the four most recent documents
function renderRecent() {
  if (!recentDocs) return;
  const items = sortRecords(allRecords).slice(0, 4);
  if (items.length === 0) {
    recentDocs.innerHTML = `<div class="empty-state compact"><p>${EMPTY_COPY.all}</p></div>`;
    return;
  }
  recentDocs.innerHTML = items.map((item, i) => renderSheet(item, i)).join("");
  recentDocs.querySelectorAll("img[data-thumb]").forEach((img) => {
    img.addEventListener("error", () => img.closest(".sheet-preview").classList.add("no-thumb"), { once: true });
  });
  document.querySelectorAll("[data-home-count]").forEach((el) => {
    const key = el.dataset.homeCount;
    el.textContent = allRecords.filter((r) => r.category === key).length;
  });
}

// ================================================================
// Document viewer
// ================================================================
function openViewer(record) {
  if (!viewerModal || !record || !record.fileURL) return;

  viewerTitle.textContent = record.title || "Untitled";
  viewerMeta.textContent = `${CATEGORY_LABELS[record.category] || "Document"}${record.date ? " · " + formatDate(record.date) : ""}`;
  viewerDownloadBtn.href = record.fileURL;
  viewerDownloadBtn.setAttribute("download", record.fileName || "");
  viewerOpenBtn.href = record.fileURL;

  const type = detectFileType(record.fileName, record.fileURL);
  const url = escapeAttr(record.fileURL);
  const title = escapeAttr(record.title || "Document");

  if (type === "pdf") {
    viewerBody.innerHTML = `<iframe src="${url}" title="${title}" loading="lazy"></iframe>`;
  } else if (type === "image") {
    viewerBody.innerHTML = `<img src="${url}" alt="${title}">`;
  } else {
    viewerBody.innerHTML = `
      <div class="viewer-fallback">
        ${ICONS.file}
        <p>This file type can’t be previewed in the browser. Download it or open it in a new tab.</p>
      </div>`;
  }

  openModal(viewerModal);
}

document.addEventListener("click", (e) => {
  const trigger = e.target.closest("[data-view-id]");
  if (trigger) {
    const record = allRecords.find((r) => r.id === trigger.dataset.viewId);
    if (record) openViewer(record);
  }
});

// ================================================================
// Cloudinary upload (unsigned, no backend, no billing card)
// Shared by documents and project images.
// ================================================================
async function uploadToCloudinary(file) {
  const url = `https://api.cloudinary.com/v1_1/${cloudinaryConfig.cloudName}/auto/upload`;
  const formData = new FormData();
  formData.append("file", file);
  formData.append("upload_preset", cloudinaryConfig.uploadPreset);

  const res = await fetch(url, { method: "POST", body: formData });
  if (!res.ok) {
    const errBody = await res.json().catch(() => ({}));
    throw new Error(errBody.error?.message || "Upload failed");
  }
  const data = await res.json();
  return { url: data.secure_url, publicId: data.public_id };
}

// ================================================================
// Add / edit record (documents.html)
// ================================================================
document.querySelectorAll(".add-record-btn").forEach((btn) => {
  btn.addEventListener("click", () => openRecordModal({ category: activeCategory === "all" ? "activities" : activeCategory }));
});

document.addEventListener("click", (e) => {
  const editId = e.target.closest("[data-edit-id]")?.dataset.editId;
  const deleteId = e.target.closest("[data-delete-id]")?.dataset.deleteId;
  if (editId) {
    const record = allRecords.find((r) => r.id === editId);
    if (record) openRecordModal(record);
  }
  if (deleteId) {
    handleDeleteRecord(deleteId);
  }
});

function openRecordModal(record) {
  if (!recordModal) return;
  recordError.classList.remove("active");
  recordForm.reset();
  document.getElementById("recordId").value = record.id || "";
  document.getElementById("recordCategory").value = record.category;
  document.getElementById("recordExistingFileURL").value = record.fileURL || "";
  document.getElementById("recordExistingFilePath").value = record.publicId || "";
  document.getElementById("recordTitle").value = record.title || "";
  document.getElementById("recordDesc").value = record.description || "";
  document.getElementById("recordDate").value = record.date || "";

  const isEdit = !!record.id;
  recordModalTitle.textContent = isEdit ? "Edit document" : "Add document";
  recordSubmitBtn.textContent = isEdit ? "Save changes" : "Save document";
  currentFileNote.textContent = isEdit && record.fileName
    ? `Current file: ${record.fileName} (choose a new file only if you want to replace it)`
    : "";

  openModal(recordModal);
}

if (recordForm) {
  recordForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    recordError.classList.remove("active");
    recordSubmitBtn.disabled = true;
    recordSubmitBtn.textContent = "Saving…";

    try {
      const id = document.getElementById("recordId").value;
      const category = document.getElementById("recordCategory").value;
      const title = document.getElementById("recordTitle").value.trim();
      const description = document.getElementById("recordDesc").value.trim();
      const date = document.getElementById("recordDate").value;
      const fileInput = document.getElementById("recordFile");
      const existingFileURL = document.getElementById("recordExistingFileURL").value;
      const existingPublicId = document.getElementById("recordExistingFilePath").value;

      let fileURL = existingFileURL || null;
      let publicId = existingPublicId || null;
      let fileName = null;

      const file = fileInput.files[0];
      if (file) {
        recordSubmitBtn.textContent = "Uploading file…";
        const uploaded = await uploadToCloudinary(file);
        fileURL = uploaded.url;
        publicId = uploaded.publicId;
        fileName = file.name;
        recordSubmitBtn.textContent = "Saving…";
        // Note: the previous file (if any) is left in Cloudinary rather than
        // deleted, since safely deleting Cloudinary assets from the browser
        // needs a signed request. Free tier storage is generous enough that
        // this is fine for a personal portfolio's worth of quizzes.
      } else if (id) {
        const existing = allRecords.find((r) => r.id === id);
        fileName = existing ? existing.fileName : null;
      }

      const payload = { category, title, description, date, fileURL, publicId, fileName };

      if (id) {
        await updateDoc(doc(db, "records", id), payload);
        showToast("Document updated.");
      } else {
        payload.createdAt = serverTimestamp();
        await addDoc(recordsCol, payload);
        showToast("Document added.");
      }

      closeModal(recordModal);
    } catch (err) {
      console.error(err);
      recordError.textContent = "Couldn’t save this document. Check your connection and try again.";
      recordError.classList.add("active");
    } finally {
      recordSubmitBtn.disabled = false;
    }
  });
}

async function handleDeleteRecord(id) {
  const record = allRecords.find((r) => r.id === id);
  if (!record) return;
  const sure = confirm(`Delete "${record.title}"? This can't be undone.`);
  if (!sure) return;

  try {
    await deleteDoc(doc(db, "records", id));
    showToast("Document deleted.");
  } catch (err) {
    console.error(err);
    showToast("Couldn’t delete this document. Try again.");
  }
}

// ================================================================
// Live data sync — projects (index.html + projects.html)
// ================================================================
const needsProjects = !!(featuredProjectsGrid || caseStudyList);
if (needsProjects) {
  onSnapshot(
    projectsCol,
    (snapshot) => {
      allProjects = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
      renderProjects();
    },
    (err) => {
      console.error("Failed to load projects:", err);
      if (caseStudyList) {
        caseStudyList.innerHTML = `<p class="empty-state compact">Couldn't load projects. Check your Firebase config and Firestore rules.</p>`;
      }
    }
  );
}

function renderProjects() {
  const sorted = [...allProjects].sort((a, b) => (b.date || "").localeCompare(a.date || ""));

  if (featuredProjectsGrid) {
    const featured = sorted.slice(0, 3);
    if (featured.length === 0) {
      featuredProjectsGrid.style.display = "none";
      if (featuredEmptyState) featuredEmptyState.style.display = "";
    } else {
      featuredProjectsGrid.style.display = "";
      if (featuredEmptyState) featuredEmptyState.style.display = "none";
      featuredProjectsGrid.innerHTML = featured.map(renderFeaturedCard).join("");
    }
  }

  if (caseStudyList) {
    if (sorted.length === 0) {
      caseStudyList.style.display = "none";
      if (projectsEmptyState) projectsEmptyState.style.display = "";
    } else {
      caseStudyList.style.display = "";
      if (projectsEmptyState) projectsEmptyState.style.display = "none";
      caseStudyList.innerHTML = sorted.map((p) => renderCaseStudy(p)).join("");
    }
  }
}

function techList(project) {
  return Array.isArray(project.technologies) ? project.technologies : [];
}

function statusClass(status) {
  const s = (status || "").toLowerCase();
  if (s.includes("progress")) return "is-progress";
  if (s.includes("complete")) return "is-done";
  return "is-archived";
}

function renderFeaturedCard(project) {
  const techs = techList(project).slice(0, 4)
    .map((t) => `<li>${escapeHtml(t)}</li>`).join("");
  return `
    <article class="project-file">
      <div class="project-file-head">
        <h3>${escapeHtml(project.title)}</h3>
        ${project.status ? `<span class="status-mark ${statusClass(project.status)}">${escapeHtml(project.status)}</span>` : ""}
      </div>
      <p>${escapeHtml(project.description || "")}</p>
      ${techs ? `<ul class="tech-row">${techs}</ul>` : ""}
      ${projectLinks(project)}
    </article>`;
}

function projectLinks(project) {
  const links = [
    project.link ? `<a class="btn btn-small" href="${escapeAttr(project.link)}" target="_blank" rel="noreferrer">View live site ${ICONS.external}</a>` : "",
    project.repoLink ? `<a class="btn btn-ghost btn-small" href="${escapeAttr(project.repoLink)}" target="_blank" rel="noreferrer">Source on GitHub ${ICONS.external}</a>` : ""
  ].join("");
  return links ? `<div class="case-links">${links}</div>` : "";
}

function renderCaseStudy(project) {
  const techs = techList(project)
    .map((t) => `<li>${escapeHtml(t)}</li>`).join("");

  const thumb = project.imageURL
    ? `<div class="case-thumb"><img src="${escapeAttr(project.imageURL)}" alt="${escapeAttr(project.title)} screenshot" loading="lazy"></div>`
    : "";

  const adminActions = isAdmin
    ? `<div class="sheet-actions">
         <button class="icon-btn" type="button" title="Edit" aria-label="Edit ${escapeAttr(project.title)}" data-edit-project-id="${project.id}">${ICONS.edit}</button>
         <button class="icon-btn danger" type="button" title="Delete" aria-label="Delete ${escapeAttr(project.title)}" data-delete-project-id="${project.id}">${ICONS.trash}</button>
       </div>`
    : "";

  const facts = [project.category, project.date ? formatDate(project.date) : ""].filter(Boolean)
    .map((f) => `<span>${escapeHtml(f)}</span>`).join("");

  return `
    <article class="case-study${thumb ? " has-thumb" : ""}">
      <div class="case-body">
        <div class="case-facts">${facts}</div>
        <h3>${escapeHtml(project.title)}</h3>
        <p class="case-desc">${escapeHtml(project.description || "")}</p>
        ${techs ? `<ul class="tech-row">${techs}</ul>` : ""}
        ${projectLinks(project)}
      </div>
      ${thumb}
      ${project.status ? `<span class="stamp stamp-status ${statusClass(project.status)}" style="--tilt:-6deg"><span>Status</span>${escapeHtml(project.status.toUpperCase())}</span>` : ""}
      ${adminActions}
    </article>`;
}

// ================================================================
// Add / edit project (projects.html)
// ================================================================
addProjectBtns.forEach((btn) => {
  btn.addEventListener("click", () => openProjectModal({}));
});

document.addEventListener("click", (e) => {
  const editId = e.target.closest("[data-edit-project-id]")?.dataset.editProjectId;
  const deleteId = e.target.closest("[data-delete-project-id]")?.dataset.deleteProjectId;
  if (editId) {
    const project = allProjects.find((p) => p.id === editId);
    if (project) openProjectModal(project);
  }
  if (deleteId) {
    handleDeleteProject(deleteId);
  }
});

function openProjectModal(project) {
  if (!projectModal) return;
  projectError.classList.remove("active");
  projectForm.reset();
  document.getElementById("projectId").value = project.id || "";
  document.getElementById("projectExistingImageURL").value = project.imageURL || "";
  document.getElementById("projectExistingImagePublicId").value = project.imagePublicId || "";
  document.getElementById("projectTitle").value = project.title || "";
  document.getElementById("projectDescription").value = project.description || "";
  document.getElementById("projectTech").value = techList(project).join(", ");
  document.getElementById("projectCategory").value = project.category || "";
  document.getElementById("projectStatus").value = project.status || "In progress";
  document.getElementById("projectDate").value = project.date || "";
  document.getElementById("projectLink").value = project.link || "";
  document.getElementById("projectRepoLink").value = project.repoLink || "";

  const isEdit = !!project.id;
  projectModalTitle.textContent = isEdit ? "Edit project" : "Add project";
  projectSubmitBtn.textContent = isEdit ? "Save changes" : "Save project";
  currentProjectImageNote.textContent = isEdit && project.imageURL
    ? "An image is already attached (choose a new one only to replace it)."
    : "";

  openModal(projectModal);
}

if (projectForm) {
  projectForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    projectError.classList.remove("active");
    projectSubmitBtn.disabled = true;
    projectSubmitBtn.textContent = "Saving…";

    try {
      const id = document.getElementById("projectId").value;
      const title = document.getElementById("projectTitle").value.trim();
      const description = document.getElementById("projectDescription").value.trim();
      const technologies = document.getElementById("projectTech").value
        .split(",").map((t) => t.trim()).filter(Boolean);
      const category = document.getElementById("projectCategory").value.trim();
      const status = document.getElementById("projectStatus").value;
      const date = document.getElementById("projectDate").value;
      const link = document.getElementById("projectLink").value.trim();
      const repoLink = document.getElementById("projectRepoLink").value.trim();
      const imageInput = document.getElementById("projectImage");
      const existingImageURL = document.getElementById("projectExistingImageURL").value;
      const existingImagePublicId = document.getElementById("projectExistingImagePublicId").value;

      let imageURL = existingImageURL || null;
      let imagePublicId = existingImagePublicId || null;

      const file = imageInput.files[0];
      if (file) {
        projectSubmitBtn.textContent = "Uploading image…";
        const uploaded = await uploadToCloudinary(file);
        imageURL = uploaded.url;
        imagePublicId = uploaded.publicId;
        projectSubmitBtn.textContent = "Saving…";
      }

      const payload = { title, description, technologies, category, status, date, link, repoLink, imageURL, imagePublicId };

      if (id) {
        await updateDoc(doc(db, "projects", id), payload);
        showToast("Project updated.");
      } else {
        payload.createdAt = serverTimestamp();
        await addDoc(projectsCol, payload);
        showToast("Project added.");
      }

      closeModal(projectModal);
    } catch (err) {
      console.error(err);
      projectError.textContent = "Couldn't save this project. Please try again.";
      projectError.classList.add("active");
    } finally {
      projectSubmitBtn.disabled = false;
    }
  });
}

async function handleDeleteProject(id) {
  const project = allProjects.find((p) => p.id === id);
  if (!project) return;
  const sure = confirm(`Delete "${project.title}"? This can't be undone.`);
  if (!sure) return;

  try {
    await deleteDoc(doc(db, "projects", id));
    showToast("Project deleted.");
  } catch (err) {
    console.error(err);
    showToast("Couldn't delete this project.");
  }
}
