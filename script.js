document.addEventListener("DOMContentLoaded", () => {
  const itemBody = document.getElementById("itemBody");
  const addRowBtn = document.getElementById("addRow");
  const grandTotal = document.getElementById("grandTotal");

  // Add new item row
  addRowBtn.addEventListener("click", () => {
    const newRow = document.createElement("tr");
    newRow.innerHTML = `
      <td><input type="text" class="desc" placeholder="Item name" /></td>
      <td><input type="number" class="qty" value="1" min="1" /></td>
      <td><input type="number" class="price" value="0" min="0" /></td>
      <td class="item-total">0</td>
      <td><button class="delete-row">❌</button></td>
    `;
    itemBody.appendChild(newRow);
    updateTotals();
  });

  // Delete item row
  itemBody.addEventListener("click", (e) => {
    if (e.target.classList.contains("delete-row")) {
      e.target.closest("tr").remove();
      updateTotals();
    }
  });

  // Auto update totals
  itemBody.addEventListener("input", (e) => {
    if (e.target.classList.contains("qty") || e.target.classList.contains("price")) {
      updateTotals();
    }
  });

  function updateTotals() {
    let total = 0;
    document.querySelectorAll("#itemBody tr").forEach((row) => {
      const qty = parseFloat(row.querySelector(".qty").value) || 0;
      const price = parseFloat(row.querySelector(".price").value) || 0;
      const itemTotal = qty * price;
      row.querySelector(".item-total").textContent = itemTotal.toFixed(2);
      total += itemTotal;
    });
    grandTotal.textContent = total.toFixed(2);
    updatePreview();
  }

  // Company Logo Upload
  document.getElementById("logoUpload").addEventListener("change", function (e) {
    const file = e.target.files[0];
    const reader = new FileReader();
    reader.onload = function (event) {
      document.getElementById("logoPreview").innerHTML = `<img src="${event.target.result}" style="max-width:100%; max-height:80px;">`;
      document.getElementById("previewLogo").src = event.target.result;
    };
    reader.readAsDataURL(file);
  });

  // Live Preview Updates
  document.querySelectorAll("input, textarea").forEach((el) => {
    el.addEventListener("input", updatePreview);
  });

  function updatePreview() {
    document.getElementById("previewCompany").textContent =
      document.getElementById("companyName").value || "Company Name";
    document.getElementById("previewNumber").textContent =
      document.getElementById("invoiceNumber").value;
    document.getElementById("previewDate").textContent =
      document.getElementById("invoiceDate").value;
    document.getElementById("previewClient").innerHTML = `
      ${document.getElementById("clientName").value}<br>
      ${document.getElementById("clientAddress").value}<br>
      ${document.getElementById("clientEmail").value}
    `;
    document.getElementById("previewNotes").textContent =
      document.getElementById("notes").value;

    const previewItems = document.getElementById("previewItems");
    previewItems.innerHTML = "";
    document.querySelectorAll("#itemBody tr").forEach((row) => {
      const desc = row.querySelector(".desc").value;
      const qty = row.querySelector(".qty").value;
      const price = row.querySelector(".price").value;
      const total = row.querySelector(".item-total").textContent;
      const tr = document.createElement("tr");
      tr.innerHTML = `<td>${desc}</td><td>${qty}</td><td>${price}</td><td>${total}</td>`;
      previewItems.appendChild(tr);
    });
    document.getElementById("previewTotal").textContent =
      document.getElementById("grandTotal").textContent;
  }

  // PDF Download
  document.getElementById("generatePDF").addEventListener("click", async () => {
    const { jsPDF } = window.jspdf;
    const invoicePreview = document.getElementById("invoicePreview");

    const canvas = await html2canvas(invoicePreview, { scale: 2 });
    const imgData = canvas.toDataURL("image/png");
    const pdf = new jsPDF("p", "mm", "a4");

    const pdfWidth = pdf.internal.pageSize.getWidth();
    const imgProps = pdf.getImageProperties(imgData);
    const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;

    pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);
    pdf.save("invoice.pdf");
  });
});
