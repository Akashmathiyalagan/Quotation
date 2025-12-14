// --- INITIALIZATION ---
const today = new Date();
const formattedDate = today.toLocaleDateString("en-GB"); // Format: DD/MM/YYYY
document.getElementById("date").value = formattedDate;

// Generate Quote Number like CFMA/2025/XXXX
const year = today.getFullYear();
const randomNum = Math.floor(1000 + Math.random() * 9000);
document.getElementById("receiptNo").value = `CFMA/${year}/${randomNum}`;

// Initialize with one row
addRow();

// --- FUNCTIONS ---

function addRow() {
  const tbody = document.getElementById("inputRows");
  const tr = document.createElement("tr");
  
  tr.innerHTML = `
    <td class="serial" style="text-align:center; padding-top:8px;"></td>
    <td><input type="text" placeholder="Item Description" oninput="updateUI()"></td>
    <td><input type="number" value="1" min="1" oninput="updateUI()"></td>
    <td><input type="number" placeholder="0.00" oninput="updateUI()"></td>
    <td style="text-align:center;"><button class="btn-remove" onclick="removeRow(this)">×</button></td>
  `;
  tbody.appendChild(tr);
  updateUI();
}

function removeRow(btn) {
  const tbody = document.getElementById("inputRows");
  if (tbody.rows.length > 1) {
    btn.closest("tr").remove();
    updateUI();
  } else {
    // If it's the last row, just clear inputs instead of removing
    const row = btn.closest("tr");
    row.querySelectorAll("input").forEach(input => input.value = input.type === 'number' ? '' : '');
    row.querySelector("input[type='number']").value = 1; // Reset qty
    updateUI();
  }
}

function formatINR(number) {
  return new Intl.NumberFormat('en-IN', { 
    style: 'decimal', 
    minimumFractionDigits: 2, 
    maximumFractionDigits: 2 
  }).format(number);
}

function updateUI() {
  // 1. Update Header & Meta
  document.getElementById("p_no").innerText = document.getElementById("receiptNo").value;
  document.getElementById("p_date").innerText = document.getElementById("date").value;
  document.getElementById("p_subject").innerText = document.getElementById("subjectLine").value;

  // 2. Update Client Info
  const attn = document.getElementById("attn").value;
  const company = document.getElementById("company").value;
  const loc = document.getElementById("clientLocation").value;

  document.getElementById("p_company").innerText = company;
  document.getElementById("p_attn").innerText = attn ? `Kind Attn: ${attn}` : "";
  document.getElementById("p_location").innerText = loc;

  // 3. Process Table Rows
  const inputRows = document.querySelectorAll("#inputRows tr");
  const previewBody = document.getElementById("previewRows");
  previewBody.innerHTML = ""; // Clear preview

  let subTotal = 0;
  let serialNo = 1;

  inputRows.forEach((row) => {
    // Update Serial Number in Input Table
    row.querySelector(".serial").innerText = serialNo;

    const inputs = row.querySelectorAll("input");
    const desc = inputs[0].value;
    const qty = parseFloat(inputs[1].value) || 0;
    const price = parseFloat(inputs[2].value) || 0;
    const total = qty * price;

    if (desc.trim() !== "") {
      subTotal += total;

      const previewRow = `
        <tr>
          <td>${serialNo}</td>
          <td>${desc}</td>
          <td>${qty}</td>
          <td>${formatINR(price)}</td>
          <td>${formatINR(total)}</td>
        </tr>
      `;
      previewBody.insertAdjacentHTML('beforeend', previewRow);
      serialNo++;
    }
  });

  // 4. Calculate Totals
  const pf = parseFloat(document.getElementById("pf").value) || 0;
  const gstPercent = parseFloat(document.getElementById("gst").value) || 0;

  const taxable = subTotal + pf;
  const gstAmt = taxable * (gstPercent / 100);
  const grandTotal = taxable + gstAmt;

  // 5. Update Summary Table
  document.getElementById("p_subtotal").innerText = formatINR(subTotal);
  document.getElementById("p_pf").innerText = formatINR(pf);
  document.getElementById("p_gst_lbl").innerText = gstPercent;
  document.getElementById("p_gst").innerText = formatINR(gstAmt);
  document.getElementById("p_grand").innerText = formatINR(grandTotal);
}

function generatePDF() {
  const element = document.getElementById('pdf');
  const filename = `Quote_${document.getElementById('receiptNo').value.replace(/\//g, '-')}.pdf`;

  const opt = {
    margin:       0,
    filename:     filename,
    image:        { type: 'jpeg', quality: 0.98 },
    html2canvas:  { scale: 2, useCORS: true, scrollY: 0 },
    jsPDF:        { unit: 'px', format: [794, 1123], orientation: 'portrait' }
  };

  html2pdf().set(opt).from(element).save();
}