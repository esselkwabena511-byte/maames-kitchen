(function () {
  if (sessionStorage.getItem("maameAdmin") !== "1") { location.replace("admin.html"); return; }
  const { loadData, el } = window.MaameData;
  const $ = (id) => document.getElementById(id);
  const orders = loadData().orders;
  const money = (n) => "GH₵ " + n.toFixed(2);
  const escapeHtml = (value) => String(value ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const today = new Date();
  const due = new Date(today);
  due.setDate(due.getDate() + 30);
  const isoDate = (date) => date.toISOString().slice(0, 10);
  const displayDate = (value) => value ? new Date(value + "T00:00:00").toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }) : "";

  $("issued").value = isoDate(today);
  $("due").value = isoDate(due);
  let previewNumber = $("number").value;

  function addLine(item, qty, price) {
    const row = el("fieldset", "", "line");
    [["Item", "text", item], ["Quantity", "number", qty || 1], ["Unit price (GH₵)", "number", price]].forEach(function (field) {
      const label = el("label", field[0]);
      const input = el("input");
      input.type = field[1];
      input.required = true;
      input.value = field[2] ?? "";
      if (field[1] === "number") { input.min = 0; input.step = "any"; }
      label.append(input);
      row.append(label);
    });
    const remove = el("button", "Remove line");
    remove.type = "button";
    remove.onclick = () => row.remove();
    row.append(remove);
    $("lines").append(row);
  }

  function currentRows() {
    return [...$("lines").children].map((row) => [...row.querySelectorAll("input")].map((input) => input.value));
  }

  function renderPreview() {
    const type = $("type").value;
    const rows = currentRows();
    let subtotal = 0;
    rows.forEach(([, quantity, price]) => { subtotal += Number(quantity || 0) * Number(price || 0); });
    const taxRate = Math.max(0, Number($("tax").value || 0));
    const tax = subtotal * taxRate / 100;
    const total = subtotal + tax;
    const prefix = type === "Receipt" ? "RCT-" : "INV-";
    previewNumber = $("number").value.trim() || prefix + "0001";
    if (/^INV-0001$|^RCT-0001$/.test(previewNumber)) previewNumber = prefix + previewNumber.slice(-4);

    const table = document.createElement("table");
    table.className = "invoice-items";
    const head = document.createElement("thead");
    head.innerHTML = "<tr><th>Description</th><th>Qty</th><th>Rate</th><th>Amount</th></tr>";
    table.append(head);
    const body = document.createElement("tbody");
    rows.forEach(([item, quantity, price]) => {
      const amount = Number(quantity || 0) * Number(price || 0);
      const row = document.createElement("tr");
      row.innerHTML = "<td><strong>" + escapeHtml(item || "Untitled item") + "</strong></td>" +
        "<td>" + (quantity || 0) + "</td>" +
        "<td>" + money(Number(price || 0)) + "</td>" +
        "<td>" + money(amount) + "</td>";
      body.append(row);
    });
    table.append(body);

    const totals = el("div", "", "invoice-totals");
    totals.append(
      el("div", "Subtotal", ""),
      el("div", money(subtotal), ""),
      el("div", "Tax (" + taxRate + "%)", ""),
      el("div", money(tax), ""),
    );
    const totalRow = el("div", "", "invoice-total-row");
    totalRow.append(el("strong", type === "Receipt" ? "Amount paid" : "Total due"), el("strong", money(total)));
    totals.append(totalRow);

    const payment = el("div", "", "invoice-payment");
    payment.append(el("h3", "Payment"), el("p", $("payment-details").value.replace(/\n/g, "<br>")));
    payment.querySelector("p").innerHTML = $("payment-details").value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/\n/g, "<br>");

    const notes = el("div", "", "invoice-notes");
    notes.append(el("h3", "Notes"), el("p", $("notes").value));

    const meta = el("div", "", "invoice-meta");
    meta.innerHTML = "<div><span>Document no.</span><strong>" + previewNumber.replace(/&/g, "&amp;").replace(/</g, "&lt;") + "</strong></div>" +
      "<div><span>Issued</span><strong>" + displayDate($("issued").value) + "</strong></div>" +
      "<div><span>" + (type === "Receipt" ? "Paid" : "Due") + "</span><strong>" + displayDate(type === "Receipt" ? $("issued").value : $("due").value) + "</strong></div>";

    const address = el("div", "", "invoice-address");
    address.innerHTML = "<span>Bill to</span><strong>" + ($("name").value || "Customer name").replace(/&/g, "&amp;").replace(/</g, "&lt;") + "</strong>" +
      "<p>" + ($("phone").value || "Phone number").replace(/&/g, "&amp;").replace(/</g, "&lt;") + "</p>";
    const project = el("div", "", "invoice-project");
    project.innerHTML = "<span>Project</span><strong>" + ($("project").value || "Food order").replace(/&/g, "&amp;").replace(/</g, "&lt;") + "</strong>";

    $("doc").replaceChildren();
    const brand = el("div", "", "invoice-brand");
    brand.innerHTML = "<div class=\"invoice-logo\">MK</div><strong>Maame's Kitchen</strong>";
    const heading = el("h2", type);
    heading.className = "invoice-title";
    const info = el("div", "", "invoice-info");
    info.append(address, project);
    const bottom = el("div", "", "invoice-bottom");
    bottom.append(payment, notes);
    $("doc").append(
      el("div", "", "invoice-doc-top"),
      brand,
      heading,
      meta,
      el("hr"),
      info,
      table,
      totals,
      bottom,
      el("p", "Thank you for working with Maame's Kitchen.", "invoice-thanks"),
      el("div", "Adum, Kumasi · 0556633773 · Maame's Kitchen", "invoice-footer")
    );
  }

  orders.forEach((order, index) => $("order").add(new Option(order.name + " · " + order.time, index)));
  $("order").onchange = function () {
    const order = orders[$("order").value];
    $("name").value = order ? order.name : "";
    $("phone").value = order ? order.phone : "";
    $("lines").replaceChildren();
    if (order) addLine(order.items, 1, order.total);
    else addLine();
    renderPreview();
  };
  $("add-line").onclick = () => { addLine(); renderPreview(); };
  $("doc-form").addEventListener("input", renderPreview);
  $("doc-form").addEventListener("change", renderPreview);

  $("doc-form").onsubmit = function (event) {
    event.preventDefault();
    const type = $("type").value;
    const order = orders[$("order").value];
    const rows = [...$("lines").children].map((row) => [...row.querySelectorAll("input")].map((input) => input.value));
    $("error").textContent = "";
    $("doc").hidden = $("print").hidden = true;
    if (!rows.length) { $("error").textContent = "Add at least one line."; return; }
    if (type === "Receipt" && order && !order.paid) { $("error").textContent = "Mark this order as paid on the dashboard first."; return; }

    if (!rows.length) { $("error").textContent = "Add at least one line."; return; }
    renderPreview();
  };
  $("print").onclick = () => window.print();
  addLine();
  renderPreview();
})();
