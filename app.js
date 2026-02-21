/* ========================================
   Photo Converter — Application Logic
   All image processing uses the Canvas API.
   No external dependencies or backend required.
   ======================================== */

(function () {
  "use strict";

  // ---- DOM References ----
  const dropZone = document.getElementById("drop-zone");
  const fileInput = document.getElementById("file-input");
  const filePickerBtn = document.getElementById("file-picker-btn");

  const imageInfoSection = document.getElementById("image-info");
  const infoFilename = document.getElementById("info-filename");
  const infoDimensions = document.getElementById("info-dimensions");
  const infoFormat = document.getElementById("info-format");
  const infoSize = document.getElementById("info-size");

  const optionsSection = document.getElementById("options-section");
  const formatSelect = document.getElementById("format-select");

  const widthInput = document.getElementById("width-input");
  const heightInput = document.getElementById("height-input");
  const aspectLockBtn = document.getElementById("aspect-lock");
  const presetBtns = document.querySelectorAll(".btn-preset");

  const qualitySlider = document.getElementById("quality-slider");
  const qualityValue = document.getElementById("quality-value");
  const estimatedSize = document.getElementById("estimated-size");

  const previewSection = document.getElementById("preview-section");
  const previewCanvas = document.getElementById("preview-canvas");
  const downloadBtn = document.getElementById("download-btn");
  const outputInfo = document.getElementById("output-info");

  // ---- State ----
  let originalImage = null; // HTMLImageElement of the uploaded file
  let originalFile = null; // The raw File object
  let aspectLocked = true; // Whether aspect ratio is locked
  let aspectRatio = 1; // width / height of original image
  let updateTimer = null; // Debounce timer for live preview updates

  // ---- Upload Handling ----

  // Open file picker when button (or drop zone) is clicked
  filePickerBtn.addEventListener("click", function (e) {
    e.stopPropagation();
    fileInput.click();
  });

  dropZone.addEventListener("click", function () {
    fileInput.click();
  });

  fileInput.addEventListener("change", function () {
    if (fileInput.files && fileInput.files[0]) {
      handleFile(fileInput.files[0]);
    }
  });

  // Drag-and-drop events
  dropZone.addEventListener("dragover", function (e) {
    e.preventDefault();
    dropZone.classList.add("drag-over");
  });

  dropZone.addEventListener("dragleave", function () {
    dropZone.classList.remove("drag-over");
  });

  dropZone.addEventListener("drop", function (e) {
    e.preventDefault();
    dropZone.classList.remove("drag-over");
    var files = e.dataTransfer.files;
    if (files && files[0] && files[0].type.startsWith("image/")) {
      handleFile(files[0]);
    }
  });

  /**
   * Load an uploaded image file into the app.
   * Reads the file, creates an Image element, populates info, and triggers preview.
   */
  function handleFile(file) {
    originalFile = file;

    var reader = new FileReader();
    reader.onload = function (e) {
      var img = new Image();
      img.onload = function () {
        originalImage = img;
        aspectRatio = img.width / img.height;

        // Populate image info
        infoFilename.textContent = file.name;
        infoDimensions.textContent = img.width + " x " + img.height + " px";
        infoFormat.textContent = formatLabel(file.type);
        infoSize.textContent = formatBytes(file.size);

        // Set width/height inputs to original dimensions
        widthInput.value = img.width;
        heightInput.value = img.height;

        // Show sections
        imageInfoSection.classList.remove("hidden");
        optionsSection.classList.remove("hidden");
        previewSection.classList.remove("hidden");

        // Clear any active preset
        clearPresetHighlights();

        // Render initial preview
        updatePreview();
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  }

  // ---- Format Helpers ----

  /** Return a human-readable label for a MIME type. */
  function formatLabel(mime) {
    var map = {
      "image/png": "PNG",
      "image/jpeg": "JPEG",
      "image/jpg": "JPEG",
      "image/webp": "WEBP",
      "image/gif": "GIF",
      "image/bmp": "BMP",
      "image/svg+xml": "SVG",
    };
    return map[mime] || mime;
  }

  /** Format a byte count into a human-readable string (KB / MB). */
  function formatBytes(bytes) {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(2) + " MB";
  }

  /** Return a file extension for a given MIME type. */
  function mimeToExt(mime) {
    var map = {
      "image/png": "png",
      "image/jpeg": "jpg",
      "image/webp": "webp",
    };
    return map[mime] || "png";
  }

  // ---- Aspect Ratio Lock ----

  aspectLockBtn.addEventListener("click", function () {
    aspectLocked = !aspectLocked;
    aspectLockBtn.classList.toggle("locked", aspectLocked);
  });

  // When width changes, update height if locked
  widthInput.addEventListener("input", function () {
    if (aspectLocked && widthInput.value) {
      heightInput.value = Math.round(parseInt(widthInput.value, 10) / aspectRatio);
    }
    clearPresetHighlights();
    scheduleUpdate();
  });

  // When height changes, update width if locked
  heightInput.addEventListener("input", function () {
    if (aspectLocked && heightInput.value) {
      widthInput.value = Math.round(parseInt(heightInput.value, 10) * aspectRatio);
    }
    clearPresetHighlights();
    scheduleUpdate();
  });

  // ---- Presets ----

  presetBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var w = parseInt(btn.getAttribute("data-w"), 10);
      var h = parseInt(btn.getAttribute("data-h"), 10);
      widthInput.value = w;
      heightInput.value = h;

      // Highlight active preset
      clearPresetHighlights();
      btn.classList.add("active");

      scheduleUpdate();
    });
  });

  function clearPresetHighlights() {
    presetBtns.forEach(function (b) {
      b.classList.remove("active");
    });
  }

  // ---- Quality Slider ----

  qualitySlider.addEventListener("input", function () {
    qualityValue.textContent = qualitySlider.value + "%";
    scheduleUpdate();
  });

  // ---- Format Change ----

  formatSelect.addEventListener("change", function () {
    scheduleUpdate();
  });

  // ---- Preview Rendering ----

  /**
   * Debounce preview updates so rapid input changes don't cause lag.
   */
  function scheduleUpdate() {
    clearTimeout(updateTimer);
    updateTimer = setTimeout(updatePreview, 150);
  }

  /**
   * Render the current settings onto the preview canvas and update size estimate.
   */
  function updatePreview() {
    if (!originalImage) return;

    var targetW = parseInt(widthInput.value, 10) || originalImage.width;
    var targetH = parseInt(heightInput.value, 10) || originalImage.height;
    var quality = parseInt(qualitySlider.value, 10) / 100;
    var mime = formatSelect.value;

    // Clamp dimensions to reasonable bounds
    targetW = Math.max(1, Math.min(targetW, 10000));
    targetH = Math.max(1, Math.min(targetH, 10000));

    // Draw to canvas
    previewCanvas.width = targetW;
    previewCanvas.height = targetH;
    var ctx = previewCanvas.getContext("2d");
    ctx.clearRect(0, 0, targetW, targetH);

    // Use high-quality image smoothing for downscaling
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";

    ctx.drawImage(originalImage, 0, 0, targetW, targetH);

    // Generate a blob to calculate file size estimate
    previewCanvas.toBlob(
      function (blob) {
        if (blob) {
          estimatedSize.textContent = "Est. " + formatBytes(blob.size);
          outputInfo.textContent =
            targetW + " x " + targetH + " " + mimeToExt(mime).toUpperCase() +
            " — " + formatBytes(blob.size);
        }
      },
      mime,
      quality
    );
  }

  // ---- Download ----

  downloadBtn.addEventListener("click", function () {
    if (!originalImage) return;

    var targetW = parseInt(widthInput.value, 10) || originalImage.width;
    var targetH = parseInt(heightInput.value, 10) || originalImage.height;
    var quality = parseInt(qualitySlider.value, 10) / 100;
    var mime = formatSelect.value;
    var ext = mimeToExt(mime);

    // Build a descriptive filename: original name (without ext) + dimensions + format
    var baseName = originalFile
      ? originalFile.name.replace(/\.[^.]+$/, "")
      : "photo";
    var filename = baseName + "_" + targetW + "x" + targetH + "." + ext;

    // Use the already-rendered preview canvas
    previewCanvas.toBlob(
      function (blob) {
        if (!blob) return;
        var url = URL.createObjectURL(blob);
        var a = document.createElement("a");
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      },
      mime,
      quality
    );
  });
})();
