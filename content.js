// Expose entry point so popup.js can trigger scrolling directly via
// chrome.scripting.executeScript — more reliable than messaging for iframes.
window.__smoothScrollStart = function (speed, delay) {
  if (!frameHasScrollableContent()) return;
  var ms = (delay || 0) * 1000;
  setTimeout(() => startSmoothScroll(speed), ms);
};

// Also keep a message listener as fallback
if (!window.__smoothScrollListenerAdded) {
  window.__smoothScrollListenerAdded = true;

  chrome.runtime.onMessage.addListener((msg) => {
    if (msg.action === "scroll") {
      window.__smoothScrollStart(msg.speed, msg.delay);
    }
  });
}

// Quick check: does this frame have any scrollable content at all?
function frameHasScrollableContent() {
  if (document.documentElement.scrollHeight > window.innerHeight + 1) return true;

  const els = [document.body, ...document.querySelectorAll("div, main, section, [role='main']")];
  for (const el of els) {
    if (el && el.scrollHeight > el.clientHeight + 50) return true;
  }
  return false;
}

// Find the actual scrollable element on the page.
function findScrollableElement() {
  // If the page scrolls at the document level, prefer that
  if (document.documentElement.scrollHeight > window.innerHeight + 1) {
    return null; // null = use window
  }

  const candidates = [document.body, ...document.querySelectorAll("div, main, section, [role='main']")];

  // First pass: overflow auto/scroll (standard case + Base UI ScrollArea viewport)
  let best = null;
  let bestScrollable = 0;

  for (const el of candidates) {
    const style = getComputedStyle(el);
    const overflowY = style.overflowY;
    const scrollable = el.scrollHeight - el.clientHeight;
    if (
      (overflowY === "auto" || overflowY === "scroll") &&
      scrollable > 0 &&
      scrollable > bestScrollable
    ) {
      best = el;
      bestScrollable = scrollable;
    }
  }

  if (best) return best;

  // Second pass: overflow-hidden containers that have scrollable content
  // (Tailwind's overflow-hidden, clip, etc.)
  for (const el of candidates) {
    const style = getComputedStyle(el);
    const overflowY = style.overflowY;
    const scrollable = el.scrollHeight - el.clientHeight;
    if (
      (overflowY === "hidden" || overflowY === "clip") &&
      scrollable > 50 &&
      scrollable > bestScrollable
    ) {
      best = el;
      bestScrollable = scrollable;
    }
  }

  if (best) {
    best.__smoothScrollOrigOverflow = best.style.overflowY || "";
    best.style.overflowY = "auto";
    return best;
  }

  return null;
}

function startSmoothScroll(speed) {
  const pxPerFrame = speed * 0.5;
  let running = true;

  const scrollTarget = findScrollableElement();
  const forcedOverflow = scrollTarget && scrollTarget.__smoothScrollOrigOverflow;

  // Ensure this frame has keyboard focus so Escape works inside iframes
  window.focus();

  const stop = () => {
    running = false;
    if (forcedOverflow !== undefined && scrollTarget) {
      scrollTarget.style.overflowY = forcedOverflow;
      delete scrollTarget.__smoothScrollOrigOverflow;
    }
    window.removeEventListener("wheel", stop);
    window.removeEventListener("touchstart", stop);
    window.removeEventListener("keydown", stopOnKey);
    window.removeEventListener("mousedown", stop);
    window.removeEventListener("message", stopOnParentEscape);
  };

  // Store stop globally so parent frame can reach it
  window.__smoothScrollStop = stop;

  const stopOnKey = (e) => {
    if (["Escape", "ArrowUp", "ArrowDown", " ", "PageUp", "PageDown"].includes(e.key)) {
      stop();
    }
  };

  // Listen for Escape forwarded from the parent frame via postMessage
  const stopOnParentEscape = (e) => {
    if (e.data && e.data.__smoothScrollStop) {
      stop();
    }
  };

  window.addEventListener("wheel", stop, { once: true });
  window.addEventListener("touchstart", stop, { once: true });
  window.addEventListener("mousedown", stop, { once: true });
  window.addEventListener("keydown", stopOnKey);
  window.addEventListener("message", stopOnParentEscape);

  // If we're the top frame (not in an iframe), forward Escape to all iframes
  if (window === window.top) {
    const forwardEscape = (e) => {
      if (e.key === "Escape") {
        document.querySelectorAll("iframe").forEach((iframe) => {
          try {
            iframe.contentWindow.postMessage({ __smoothScrollStop: true }, "*");
          } catch (_) {}
        });
        window.removeEventListener("keydown", forwardEscape);
      }
    };
    window.addEventListener("keydown", forwardEscape);
  }

  function tick() {
    if (!running) return;

    let atBottom;
    if (scrollTarget) {
      atBottom =
        Math.ceil(scrollTarget.scrollTop) + scrollTarget.clientHeight >=
        scrollTarget.scrollHeight;
      scrollTarget.scrollTop += pxPerFrame;
    } else {
      atBottom =
        window.innerHeight + Math.ceil(window.scrollY) >=
        document.documentElement.scrollHeight;
      window.scrollBy(0, pxPerFrame);
    }

    if (atBottom) {
      stop();
      return;
    }

    requestAnimationFrame(tick);
  }

  requestAnimationFrame(tick);
}
