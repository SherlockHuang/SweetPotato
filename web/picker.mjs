import { icon } from "./icons.mjs";

export function taskPicker(trigger, getState, select, add, resize) {
  const popup = document.createElement("div");
  popup.className = "task-popup";
  popup.id = "task-popup";
  popup.hidden = true;
  popup.setAttribute("role", "menu");
  popup.setAttribute("aria-label", "Choose a task");
  trigger.setAttribute("aria-controls", popup.id);
  trigger.setAttribute("aria-haspopup", "menu");
  trigger.setAttribute("aria-expanded", "false");
  trigger.parentElement.append(popup);

  function close(restoreFocus = false) {
    if (popup.hidden) return;
    popup.hidden = true;
    trigger.setAttribute("aria-expanded", "false");
    resize?.(0);
    if (restoreFocus) trigger.focus({ preventScroll: true });
  }

  function open() {
    const state = getState();
    const selected = state.active ? state.active.task : state.selected;
    popup.innerHTML = '<div class="menu-title">Focus on</div><div class="choices"></div>';
    const choices = popup.querySelector(".choices");
    const options = [{ id: null, name: "Free focus" }, ...state.tasks.filter(t => !t.done)];
    for (const task of options) {
      const item = document.createElement("button");
      const checked = task.id === selected;
      item.className = "option";
      item.setAttribute("role", "menuitemradio");
      item.setAttribute("aria-checked", checked);
      item.innerHTML = icon(task.id === null ? "target" : "circle") + "<span></span>" + (checked ? icon("check") : "");
      item.querySelector("span").textContent = item.title = task.name;
      item.onclick = () => {
        close(true);
        select(task.id);
      };
      choices.append(item);
    }
    if (add) {
      const button = document.createElement("button");
      button.className = "add-task";
      button.setAttribute("role", "menuitem");
      button.innerHTML = icon("plus") + "Add a task";
      button.onclick = () => { close(); add(); };
      popup.append(button);
    }
    popup.hidden = false;
    trigger.setAttribute("aria-expanded", "true");
    resize?.(popup.offsetHeight);
    const current = choices.querySelector('[aria-checked="true"]') ?? choices.firstChild;
    current.focus({ preventScroll: true });
    choices.scrollTop = current.offsetTop - (choices.clientHeight - current.offsetHeight) / 2;
  }

  trigger.onclick = () => popup.hidden ? open() : close(true);
  trigger.onkeydown = event => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      open();
    }
  };
  popup.onkeydown = event => {
    const items = [...popup.querySelectorAll("button")];
    const i = items.indexOf(document.activeElement);
    const keys = {ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: items.length - 1};
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      close(true);
    } else if (Object.hasOwn(keys, event.key)) {
      event.preventDefault();
      items[(keys[event.key] + items.length) % items.length].focus();
    }
  };
  function dismiss(event) {
    if (!popup.contains(event.target) && !trigger.contains(event.target)) close();
  }
  document.addEventListener("pointerdown", dismiss);
  document.addEventListener("focusin", dismiss);
  window.addEventListener("blur", () => close());
  return close;
}
