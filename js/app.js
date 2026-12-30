(() => {
  const $ = id => document.getElementById(id);
  const engine = new AudioEngine();
  const micButton = $("micButton");
  const volume = $("volume");
  const canvas = $("meter");
  const ctx = canvas.getContext("2d");
  let meterFrame = null;

  function setStatus(text, state = "ready") {
    $("statusText").textContent = text;
    $("statusDot").className = "dot" + (state === "live" ? " live" : state === "error" ? " error" : "");
  }

  function drawMeter() {
    const width = canvas.width, height = canvas.height;
    ctx.clearRect(0, 0, width, height);
    const level = engine.getLevel();
    const bars = 42, gap = 7, barWidth = (width - gap * (bars - 1)) / bars;
    for (let i = 0; i < bars; i++) {
      const envelope = Math.max(0.06, level * (0.45 + 0.55 * Math.abs(Math.sin(i * 0.47 + performance.now() / 230))));
      const h = Math.max(7, envelope * height);
      ctx.fillStyle = engine.running ? "#70e1c1" : "#425064";
      ctx.globalAlpha = engine.running ? 0.45 + envelope * 0.55 : 0.55;
      ctx.beginPath();
      ctx.roundRect(i * (barWidth + gap), (height - h) / 2, barWidth, h, 5);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    if (engine.running) meterFrame = requestAnimationFrame(drawMeter);
  }

  function updateButton(active) {
    micButton.classList.toggle("active", active);
    micButton.setAttribute("aria-pressed", String(active));
    $("micButtonText").textContent = active ? "STOP MIC" : "START MIC";
    $("micHint").textContent = active
      ? "Live microphone is on. Tap STOP MIC when finished."
      : "Tap to allow microphone access and start live audio.";
  }

  async function startMic() {
    micButton.disabled = true;
    try {
      await engine.start({
        echoCancellation: $("echo").checked,
        noiseSuppression: $("noise").checked,
        autoGainControl: $("autoGain").checked
      });
      engine.setVolume(Number(volume.value));
      updateButton(true);
      setStatus("Microphone is live", "live");
      $("routeText").textContent = "Audio is playing through the iPhone's selected audio output. Choose MIVI in Control Centre if needed.";
      drawMeter();
    } catch (error) {
      console.error(error);
      setStatus("Could not start microphone", "error");
      $("routeText").textContent = error.name === "NotAllowedError"
        ? "Microphone permission was denied. Allow microphone access for Safari, then try again."
        : error.message || "Check microphone permission and open this page over HTTPS.";
      updateButton(false);
    } finally {
      micButton.disabled = false;
    }
  }

  function stopMic() {
    engine.stop();
    if (meterFrame) cancelAnimationFrame(meterFrame);
    meterFrame = null;
    updateButton(false);
    setStatus("Microphone stopped");
    $("routeText").textContent = "Connect your MIVI soundbar in iPhone Bluetooth settings.";
    drawMeter();
  }

  micButton.addEventListener("click", () => engine.running ? stopMic() : startMic());
  volume.addEventListener("input", () => {
    $("volumeValue").textContent = `${volume.value}%`;
    engine.setVolume(Number(volume.value));
  });

  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./service-worker.js").catch(console.warn);
    });
  }

  // Initial static meter.
  drawMeter();
})();
