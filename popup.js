const speedSlider = document.getElementById("speed");
const speedValue = document.getElementById("speed-value");
const delaySlider = document.getElementById("delay");
const delayValue = document.getElementById("delay-value");
const startBtn = document.getElementById("start");

speedSlider.addEventListener("input", () => {
  speedValue.textContent = speedSlider.value;
});

delaySlider.addEventListener("input", () => {
  delayValue.textContent = delaySlider.value + "s";
});

startBtn.addEventListener("click", () => {
  const speed = parseFloat(speedSlider.value);
  const delay = parseInt(delaySlider.value, 10);

  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    const tabId = tabs[0].id;

    chrome.scripting.executeScript({
      target: { tabId, allFrames: true },
      files: ["content.js"],
    }, (results) => {
      if (chrome.runtime.lastError || !results) return;

      chrome.scripting.executeScript({
        target: { tabId, allFrames: true },
        func: (s, d) => {
          if (window.__smoothScrollStart) {
            window.__smoothScrollStart(s, d);
          }
        },
        args: [speed, delay],
      });

      window.close();
    });
  });
});
