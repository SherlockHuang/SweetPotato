const $ = (selector) => document.querySelector(selector);
const dialog = $("#wallpaper");
const input = $("#image-file");
const dim = $("#dim");
const error = $("#image-error");
const apply = $("#apply-image");
const original = { image: null, dim: 0 };
let saved = original;
let draft = original;
let revision = 0;
let warning = "";
let saving = false;

// Keep large image data separate from the session history and its storage quota.
function store(value) {
  return new Promise((resolve, reject) => {
    const open = indexedDB.open("sweetpotato-appearance", 1);
    open.onupgradeneeded = () => open.result.createObjectStore("settings");
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const db = open.result;
      const tx = db.transaction("settings", value ? "readwrite" : "readonly");
      const settings = tx.objectStore("settings");
      const request = !value
        ? settings.get("background")
        : value.image || value.dim
          ? settings.put(value, "background")
          : settings.delete("background");
      tx.oncomplete = () => resolve(request.result);
      tx.onabort = () => reject(tx.error);
      db.close();
    };
  });
}

async function decode(bytes, type) {
  const url = URL.createObjectURL(new Blob([bytes], { type }));
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    return { bytes, type, url };
  } catch (cause) {
    URL.revokeObjectURL(url);
    throw cause;
  }
}

function paint(element, setting) {
  const path = setting.image?.url ?? "fern.png";
  element.style.setProperty("--wallpaper", `url("${path}")`);
  element.style.setProperty("--dim", setting.dim + "%");
}

function preview(next) {
  if (draft.image && draft.image !== saved.image && draft.image !== next.image)
    URL.revokeObjectURL(draft.image.url);
  draft = next;
  dim.value = draft.dim;
  $("#wallpaper output").value = draft.dim + "%";
  paint($("#preview"), draft);
}

function busy(pending) {
  apply.disabled =
    $("#choose-image").disabled =
    $("#restore-image").disabled =
    dim.disabled =
      pending;
}

$("#background").onclick = () => {
  error.textContent = warning;
  $("#preview span").textContent = $("time").textContent;
  preview(saved);
  dialog.showModal();
};
$("#cancel-wallpaper").onclick = () => dialog.close();
dialog.onclose = () => {
  revision++;
  if (saving) return;
  preview(saved);
  busy(false);
};
$("#restore-image").onclick = () => {
  error.textContent = "";
  preview(original);
};
dim.oninput = () => preview({ ...draft, dim: dim.valueAsNumber });
$("#choose-image").onclick = () => input.click();
input.onchange = async () => {
  const file = input.files[0];
  input.value = "";
  if (!file) return;
  if (
    !["image/png", "image/jpeg", "image/webp"].includes(file.type) ||
    file.size > 20 * 1024 * 1024
  ) {
    error.textContent = "Choose a PNG, JPEG or WebP file up to 20 MB.";
    return;
  }
  const token = ++revision;
  busy(true);
  error.textContent = "";
  try {
    const image = await decode(await file.arrayBuffer(), file.type);
    if (token !== revision || !dialog.open) URL.revokeObjectURL(image.url);
    else
      preview({
        image,
        dim: draft.image ? draft.dim : Math.max(25, draft.dim),
      });
  } catch {
    if (token === revision)
      error.textContent = "This image could not be opened. Try another file.";
  } finally {
    if (token === revision) busy(false);
  }
};

apply.onclick = async () => {
  const next = draft;
  saving = true;
  busy(true);
  $("#cancel-wallpaper").disabled = true;
  dialog.oncancel = (event) => event.preventDefault();
  try {
    const image = next.image && {
      bytes: next.image.bytes,
      type: next.image.type,
    };
    await store({ image, dim: next.dim });
    if (saved.image && saved.image !== next.image)
      URL.revokeObjectURL(saved.image.url);
    saved = next;
    warning = "";
    paint(document.body, saved);
    dialog.close();
  } catch {
    error.textContent =
      "Could not save this background. Check available storage and try again.";
  } finally {
    saving = false;
    if (!dialog.open) preview(saved);
    busy(false);
    $("#cancel-wallpaper").disabled = false;
    dialog.oncancel = null;
  }
};

try {
  const setting = await store();
  if (setting) {
    const image = setting.image
      ? await decode(setting.image.bytes, setting.image.type)
      : null;
    saved = { image, dim: setting.dim };
    paint(document.body, saved);
  }
} catch {
  warning = "Could not load the saved background. The default is shown.";
} finally {
  $("#background").disabled = false;
}
