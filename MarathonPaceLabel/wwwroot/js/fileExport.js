window.raceCardExport = {
    async save(format, title, pageWidthMm, pageHeightMm) {
        const source = document.querySelector(".export-source");
        if (!(source instanceof HTMLElement)) {
            throw new Error("The race card export layout is not available.");
        }
        if (!Number.isFinite(pageWidthMm) || !Number.isFinite(pageHeightMm) ||
            pageWidthMm <= 0 || pageHeightMm <= 0) {
            throw new Error("The selected paper size is invalid.");
        }
        if (format !== "jpeg" && format !== "pdf") {
            throw new Error("The requested file format is not supported.");
        }
        if (typeof window.html2canvas !== "function") {
            throw new Error("The image export library did not load.");
        }
        if (format === "pdf" && typeof window.jspdf?.jsPDF !== "function") {
            throw new Error("The PDF export library did not load.");
        }

        const safeTitle = String(title || "")
            .replace(/[<>:"/\\|?*\u0000-\u001f]/g, "-")
            .trim()
            .replace(/[. ]+$/, "") || "pace-card";
        const exportSheet = source.cloneNode(true);
        exportSheet.classList.add("file-export");
        document.body.appendChild(exportSheet);

        try {
            const canvas = await window.html2canvas(exportSheet, {
                backgroundColor: "#ffffff",
                scale: 2.5,
                logging: false
            });

            if (format === "jpeg") {
                const blob = await new Promise((resolve, reject) => {
                    canvas.toBlob(
                        result => result ? resolve(result) : reject(new Error("Could not encode the JPEG image.")),
                        "image/jpeg",
                        0.94);
                });
                downloadBlob(blob, `${safeTitle}.jpeg`);
                return;
            }

            if (format === "pdf") {
                const pdf = new window.jspdf.jsPDF({
                    orientation: "portrait",
                    unit: "mm",
                    format: [pageWidthMm, pageHeightMm],
                    compress: true
                });
                pdf.addImage(canvas.toDataURL("image/jpeg", 0.94), "JPEG", 0, 0, pageWidthMm, pageHeightMm);
                pdf.save(`${safeTitle}.pdf`);
            }
        } finally {
            exportSheet.remove();
        }
    }
};

function downloadBlob(blob, fileName) {
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
