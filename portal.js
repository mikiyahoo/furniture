/* ==========================================================================
   PORTE Portal — role-based order management (mock data).
   Routes: #/<role>/<page>[/<orderId>]
   Roles: customer, seller, designer, workshop, installer, sales, admin
   ========================================================================== */

(() => {
  "use strict";
  const FH = window.FH;
  const { $, $$, esc, money, icon, date, ago, badge, payBadge, doorSvg, toast, modal, otp, initials } = window.UI;
  const S = FH.STATUS;

  /* ---------------------------------------------------------------- navigation per role */

  const NAV = {
    customer: [
      ["orders", "My orders", "list"],
      ["new", "New order", "plus"],
      ["notifications", "Notifications", "bell"],
      ["profile", "Profile", "user"],
    ],
    seller: [
      ["dashboard", "Dashboard", "dashboard"],
      ["orders", "Orders", "list"],
      ["payments", "Payments", "wallet"],
      ["notifications", "Inbox", "bell"],
    ],
    designer: [
      ["queue", "Design queue", "layers"],
      ["measurements", "Measurements", "ruler"],
      ["notifications", "Inbox", "bell"],
    ],
    workshop: [
      ["production", "Production", "factory"],
      ["notifications", "Inbox", "bell"],
    ],
    installer: [
      ["jobs", "Installations", "tool"],
      ["notifications", "Inbox", "bell"],
    ],
    sales: [
      ["balances", "Balance collection", "wallet"],
      ["notifications", "Inbox", "bell"],
    ],
    admin: [
      ["dashboard", "Overview", "dashboard"],
      ["orders", "All orders", "list"],
      ["products", "Products & templates", "door"],
      ["config", "Configuration", "settings"],
      ["pricing", "Pricing", "receipt"],
      ["users", "Users & roles", "users"],
      ["sms", "Notifications", "message"],
      ["reports", "Reports", "chart"],
      ["audit", "Audit log", "shield"],
    ],
  };
  const PAGE_TITLES = { new: "New order", order: "Order" };

  const state = { role: "seller", page: "dashboard", id: null, q: "", tab: {}, filter: { type: "all", pay: "all", where: "all", sort: "new" } };

  /* ---------------------------------------------------------------- routing */

  function parse() {
    const parts = location.hash.split("?")[0].replace(/^#\/?/, "").split("/").filter(Boolean);
    const role = FH.ROLE[parts[0]] ? parts[0] : FH.store.get("fh.role.v1", "seller");
    const pages = NAV[role].map((n) => n[0]);
    let page = parts[1] || pages[0];
    let id = null;
    if (page === "order" && parts[2]) id = decodeURIComponent(parts[2]);
    else if (!pages.includes(page) && page !== "order") page = pages[0];
    return { role, page, id };
  }
  const go = (page, id) => { location.hash = `#/${state.role}/${page}${id ? "/" + encodeURIComponent(id) : ""}`; };
  const href = (page, id, role = state.role) => `#/${role}/${page}${id ? "/" + encodeURIComponent(id) : ""}`;

  function route() {
    const r = parse();
    if (r.page === "new") { location.href = "order.html"; return; }
    const roleChanged = r.role !== state.role;
    Object.assign(state, r);
    FH.store.set("fh.role.v1", state.role);
    if (roleChanged) state.q = "";
    render();
    $("#ptView").scrollTo?.(0, 0);
    window.scrollTo(0, 0);
  }

  /* ---------------------------------------------------------------- order scoping */

  const isAddis = (o) => (o.location.same ? o.customer.city : o.location.city) === "Addis Ababa";
  const loc = (o) => (o.location.same ? o.customer : { ...o.customer, ...o.location });
  const prod = (o) => FH.BY_SLUG[o.spec.product];
  const hasPending = (o) => o.payments.some((p) => p.status === "pending");
  const wentThrough = (o, s) => o.history.some((h) => h.status === s);

  function matchesQuery(o) {
    if (!state.q) return true;
    const q = state.q.toLowerCase();
    return [o.id, o.customer.name, o.customer.phone, prod(o).name, S[o.status].label, o.customer.city, o.customer.subcity].join(" ").toLowerCase().includes(q);
  }

  function ownerOf(o) {
    if (hasPending(o) && ["payment_pending", "partially_paid", "fully_paid", "balance_collection"].includes(o.status)) return "seller";
    if (o.status === "manufacturing_completed" && FH.payState(o) !== "paid") return "seller";
    return S[o.status].owner;
  }

  const DESIGNER_SET = ["sent_to_designer", "designer_review", "measurement_pending", "design_in_progress", "customer_design_review", "design_rejected", "final_confirmation_pending", "final_confirmed", "payment_update_pending", "customer_payment_confirmation", "payment_rejected", "payment_pending", "partially_paid", "fully_paid"];
  const WORKSHOP_SET = ["manufacturing_pending", "manufacturing_in_progress", "manufacturing_completed", "returned_for_revision"];
  const INSTALL_SET = ["installation_pending", "installation_scheduled", "installation_in_progress", "installation_completed", "order_completed"];

  /* ---------------------------------------------------------------- actions engine */

  function actionsFor(o, role) {
    const A = [];
    const st = o.status;
    const add = (id, label, ic, tone = "soft", hint = "") => A.push({ id, label, icon: ic, tone, hint });
    const seller = role === "seller" || role === "admin";
    const preMfg = S[st].stage <= 3 && !["cancelled", "returned_for_revision"].includes(st);

    if (role === "customer") {
      if (st === "customer_design_review") { add("approveDesign", "Approve design", "check", "primary"); add("rejectDesign", "Request changes", "pencil", "soft"); }
      if (st === "customer_payment_confirmation") { add("acceptAmount", "Confirm amount", "check", "primary"); add("rejectAmount", "Reject amount", "close", "soft"); }
      if (["payment_pending", "partially_paid", "balance_collection"].includes(st) && FH.balance(o) > 0 && !hasPending(o)) add("pay", "Make a payment", "wallet", "primary");
      if (st === "installation_completed") add("confirmInstall", "Confirm installation", "check-circle", "primary");
      add("contactSeller", "Contact seller", "message", "soft");
      return A;
    }

    if (seller) {
      if (st === "new_order") add("startReview", "Start review", "eye", "primary", "Check the customer details and the order before preparing a price.");
      if (st === "seller_review") add("preparePayment", "Prepare initial payment", "receipt", "primary", "Set the initial payment amount for the customer.");
      if (st === "payment_prepared") add("sendDesigner", "Send to designer", "send", "primary", "Forward the order for final design and measurement review.");
      if (["sent_to_designer", "designer_review", "measurement_pending", "design_in_progress", "customer_design_review", "design_rejected", "final_confirmation_pending", "payment_prepared"].includes(st)) add("preparePayment", "Update initial payment", "receipt", "soft");
      if (st === "final_confirmed") add("reviewFinal", "Review final amount", "receipt", "primary", "The designer confirmed the final order. Review the updated amount.");
      if (st === "payment_update_pending") add("sendFinal", "Send final amount to customer", "send", "primary", "The customer will confirm or reject the final amount.");
      if (st === "payment_rejected") { add("reviseAmount", "Revise & resend amount", "pencil", "primary", "The customer rejected the final amount."); add("backToDesigner", "Return to designer", "back", "soft"); }
      if (hasPending(o)) add("processPayment", "Process payment (OTP)", "shield", "primary", "Verify the pending transaction with an OTP.");
      if (["payment_pending", "partially_paid", "balance_collection"].includes(st) && FH.balance(o) > 0) add("recordPayment", "Record payment", "wallet", "soft");
      if (["partially_paid", "fully_paid"].includes(st) && !hasPending(o)) add("toWorkshop", "Send to workshop", "factory", "primary", "Payment verified. Release the final specifications to production.");
      if (st === "manufacturing_completed") {
        if (FH.payState(o) === "paid") add("toInstaller", "Send to installer", "tool", "primary", "Fully paid and manufactured — assign an installer.");
        else add("toSales", "Send to salesperson", "wallet", "primary", `Balance of ${money(FH.balance(o))} must be collected before installation.`);
      }
      if (st === "installation_completed") add("closeOrder", "Close order", "check-circle", "primary");
      if (st === "returned_for_revision") { add("reopen", "Reopen for seller review", "refresh", "primary", "Fix the issue, then send the order back into the flow."); add("backToDesigner", "Send to designer", "send", "soft"); add("backToWorkshop", "Send back to workshop", "factory", "soft"); }
      if (preMfg) add("editOrder", "Edit order details", "pencil", "soft");
      if (!["order_completed", "cancelled"].includes(st)) add("contact", "Contact customer", "phone", "soft");
      if (preMfg || st === "returned_for_revision") add("cancel", "Cancel order", "x-circle", "danger");
      if (role === "admin") add("override", "Change status", "settings", "soft");
    }

    if (role === "designer") {
      if (st === "sent_to_designer") add("designerStart", "Start review", "eye", "primary", "Review the order and contact the customer.");
      if (st === "designer_review") {
        if (o.type === "custom") add("startDesign", "Start design", "layers", "primary", "Prepare the design using the company templates.");
        else add("finalize", "Measurements confirmed — finalize", "check", "primary", "Move to final confirmation.");
        add("requestVisit", "Request site visit", "calendar", "soft");
      }
      if (st === "measurement_pending") add("recordMeasure", "Record measurements", "ruler", "primary", "Enter the measurements from the site visit.");
      if (st === "design_in_progress") add("uploadDesign", "Upload design & send", "upload", "primary", "Upload the design image for the customer to review.");
      if (st === "design_rejected") add("uploadDesign", "Upload revised design", "upload", "primary", "The customer asked for changes — see the comment below.");
      if (st === "customer_design_review") add("remind", "Remind customer", "send", "soft", "Waiting for the customer to approve the design.");
      if (st === "final_confirmation_pending") add("confirmFinal", "Confirm final order & price", "check-circle", "primary", "Finalize measurements, specifications and the final price.");
      if (["partially_paid", "fully_paid"].includes(st) && !hasPending(o)) add("toWorkshop", "Submit to workshop", "factory", "primary", "Send the final approved design and specifications to production.");
      if (S[st].stage <= 3 && !["cancelled"].includes(st)) add("editOrder", "Edit specifications", "pencil", "soft");
      if (!["order_completed", "cancelled"].includes(st)) add("contact", "Contact customer", "phone", "soft");
    }

    if (role === "workshop") {
      if (st === "manufacturing_pending") { add("startMfg", "Confirm & start production", "check", "primary", "Confirm all information is available and correct."); add("returnOrder", "Return for revision", "back", "danger"); }
      if (st === "manufacturing_in_progress") { add("progress", "Update progress", "refresh", "primary"); add("completeMfg", "Mark completed", "check-circle", "soft"); }
    }

    if (role === "installer") {
      if (st === "installation_pending") add("schedule", "Schedule installation", "calendar", "primary", "Call the customer and agree on a date.");
      if (st === "installation_scheduled") { add("arrive", "Confirm arrival", "pin", "primary", "Tap when you reach the site."); add("schedule", "Reschedule", "calendar", "soft"); }
      if (st === "installation_in_progress") { add("completeInstall", "Complete installation", "check-circle", "primary"); add("returnInstall", "Can't complete — return", "back", "danger"); }
      if (INSTALL_SET.slice(0, 3).includes(st)) { add("contact", "Call customer", "phone", "soft"); add("navigate", "Navigate", "nav", "soft"); }
    }

    if (role === "sales") {
      if (st === "manufacturing_completed" && FH.payState(o) !== "paid") add("toSales", "Start balance collection", "wallet", "primary");
      if (st === "balance_collection") {
        if (FH.balance(o) <= 0 && !hasPending(o)) add("closeBalance", "Close & forward to installer", "tool", "primary", "Full payment received.");
        else add("recordPayment", "Record payment", "wallet", "primary", `Remaining balance ${money(FH.balance(o))}.`);
        add("followup", "Log follow-up", "message", "soft");
        add("contact", "Contact customer", "phone", "soft");
      }
    }
    return A;
  }

  /* ---------------------------------------------------------------- action handlers */

  const H = {
    async startReview(o) { FH.update(o.id, (x) => FH.transition(x, "seller_review", "seller")); toast("Review started"); },
    async preparePayment(o) {
      const q = FH.price({ ...o.spec, city: loc(o).city });
      const r = await modal({
        title: o.pricing.prepared ? "Update initial payment" : "Prepare initial payment",
        intro: `Calculated estimate: <b>${money(q.total)}</b>. Adjust if you found differences while cross-checking with the customer.`,
        fields: [
          { name: "amount", label: "Initial payment amount", type: "money", value: o.pricing.prepared ?? q.total, required: true },
          { name: "deposit", label: "Required deposit", type: "select", value: "50", options: [["0", "No deposit"], ["30", "30%"], ["50", "50%"], ["100", "Full payment"]] },
          { name: "note", label: "Note for designer", type: "textarea", optional: true, placeholder: "e.g. Customer confirmed the width by phone" },
        ],
        submit: "Save amount",
      });
      if (!r) return;
      FH.update(o.id, (x) => {
        x.pricing.prepared = r.amount;
        x.pricing.deposit = Number(r.deposit);
        if (x.status === "seller_review") FH.transition(x, "payment_prepared", "seller", r.note || "Initial payment prepared.");
        else FH.log(x, "seller", `Initial payment updated to ${money(r.amount)}.` + (r.note ? " " + r.note : ""));
      });
      toast("Payment amount saved");
    },
    async sendDesigner(o) {
      const r = await modal({ title: "Send to designer", fields: [{ name: "to", label: "Designer", type: "select", options: FH.admin.users.filter((u) => u.role === "designer").map((u) => [u.name, u.name + (u.active ? "" : " (away)")]), value: "Selam Girma" }, { name: "note", label: "Note", type: "textarea", optional: true, placeholder: "Anything the designer should check" }], submit: "Send" });
      if (!r) return;
      FH.update(o.id, (x) => { x.designer = r.to; FH.transition(x, "sent_to_designer", "seller", `Assigned to ${r.to}.` + (r.note ? " " + r.note : "")); });
      toast("Sent to " + r.to, "send");
    },
    async reviewFinal(o) {
      const prep = o.pricing.prepared ?? o.pricing.initial;
      const diff = o.pricing.final - prep;
      const ok = await window.UI.confirm({ title: "Review final amount", text: `Initial: <b>${money(prep)}</b><br>Final (designer): <b>${money(o.pricing.final)}</b> <span class="${diff > 0 ? "t-bad" : "t-ok"}">(${diff >= 0 ? "+" : "−"}${money(Math.abs(diff))})</span><br><br>Approve this amount so the system updates the customer's payment.`, ok: "Approve amount" });
      if (!ok) return;
      FH.update(o.id, (x) => FH.transition(x, "payment_update_pending", "seller", "Final amount reviewed."));
      toast("Final amount approved");
    },
    async sendFinal(o) { FH.update(o.id, (x) => FH.transition(x, "customer_payment_confirmation", "seller", `Final amount ${money(x.pricing.final)} sent to customer.`)); toast("Final amount sent to customer", "send"); },
    async reviseAmount(o) {
      const r = await modal({ title: "Revise final amount", intro: `Customer's comment: <i>“${esc(lastNote(o, "payment_rejected") || "—")}”</i>`, fields: [{ name: "amount", label: "New final amount", type: "money", value: o.pricing.final, required: true }, { name: "note", label: "Message to customer", type: "textarea", optional: true }], submit: "Resend to customer" });
      if (!r) return;
      FH.update(o.id, (x) => { x.pricing.final = r.amount; FH.transition(x, "customer_payment_confirmation", "seller", `Revised amount ${money(r.amount)}. ${r.note || ""}`); });
      toast("Revised amount sent", "send");
    },
    async backToDesigner(o) { FH.update(o.id, (x) => FH.transition(x, "designer_review", "seller", "Returned to designer for review.")); toast("Returned to designer"); },
    async backToWorkshop(o) { FH.update(o.id, (x) => FH.transition(x, "manufacturing_pending", "seller", "Corrections done — back to production.")); toast("Sent to workshop"); },
    async processPayment(o) {
      const pend = o.payments.filter((p) => p.status === "pending");
      const amt = pend.reduce((s, p) => s + p.amount, 0);
      const ok = await otp({ amount: amt, phone: "+251 911 000 101 (admin)", label: "Process payment" });
      if (!ok) return;
      FH.update(o.id, (x) => {
        x.payments.forEach((p) => { if (p.status === "pending") { p.status = "completed"; p.verifiedBy = FH.ROLE.seller.person; } });
        const ps = FH.payState(x);
        FH.log(x, "seller", `Verified ${money(amt)} (${pend.map((p) => p.method).join(", ")}).`);
        if (["payment_pending", "partially_paid"].includes(x.status)) {
          if (ps === "paid") FH.transition(x, "fully_paid", "seller", "Full payment received.");
          else if (x.status !== "partially_paid") FH.transition(x, "partially_paid", "seller", `Balance ${money(FH.balance(x))}.`);
        }
        if (x.status === "new_order" || x.status === "seller_review") { /* advance payment before review — keep status */ }
      });
      toast("Payment verified", "shield");
    },
    async recordPayment(o, role) {
      const bal = FH.balance(o);
      const r = await modal({ title: "Record payment", intro: `Remaining balance: <b>${money(bal)}</b>`, fields: [{ name: "amount", label: "Amount received", type: "money", value: bal, required: true, validate: (v) => (v > bal ? "More than the remaining balance." : v <= 0 ? "Enter an amount." : "") }, { name: "method", label: "Method", type: "select", options: FH.PAY_METHODS }, { name: "ref", label: "Reference / receipt no.", optional: true }], submit: "Continue" });
      if (!r) return;
      const ok = await otp({ amount: r.amount, label: "Confirm payment" });
      if (!ok) return;
      FH.update(o.id, (x) => {
        x.payments.push({ id: "TX-" + Math.floor(6000 + Math.random() * 3000), orderId: x.id, amount: r.amount, method: r.method, status: "completed", at: new Date().toISOString(), ref: r.ref || "MAN" + Date.now().toString().slice(-6), verifiedBy: FH.ROLE[role].person });
        FH.log(x, role, `Recorded ${money(r.amount)} via ${r.method}.`);
        const ps = FH.payState(x);
        if (x.status === "payment_pending") FH.transition(x, ps === "paid" ? "fully_paid" : "partially_paid", role);
        else if (x.status === "partially_paid" && ps === "paid") FH.transition(x, "fully_paid", role);
      });
      toast("Payment recorded");
    },
    async toWorkshop(o, role) {
      const ok = await window.UI.confirm({ title: role === "designer" ? "Submit to workshop" : "Send to workshop", text: `The final approved design, measurements (${o.spec.width} × ${o.spec.height} cm) and specifications will be sent to production.`, ok: "Send to workshop" });
      if (!ok) return;
      FH.update(o.id, (x) => FH.transition(x, "manufacturing_pending", role, "Final specs submitted to production."));
      toast("Sent to workshop", "factory");
    },
    async toInstaller(o) {
      const r = await modal({ title: "Send to installer", fields: [{ name: "to", label: "Installer", type: "select", options: FH.admin.users.filter((u) => u.role === "installer").map((u) => u.name) }, { name: "note", label: "Instructions", type: "textarea", optional: true }], submit: "Assign" });
      if (!r) return;
      FH.update(o.id, (x) => { x.installer = r.to; FH.transition(x, "installation_pending", "seller", `Assigned to ${r.to}. ${r.note || ""}`); });
      toast("Assigned to " + r.to, "tool");
    },
    async toSales(o, role) { FH.update(o.id, (x) => { x.sales = "Meron Haile"; FH.transition(x, "balance_collection", role, `Balance ${money(FH.balance(x))} to collect.`); }); toast("Sent to balance collection"); },
    async closeOrder(o) { FH.update(o.id, (x) => FH.transition(x, "order_completed", "seller", "Order closed.")); toast("Order completed"); },
    async reopen(o) { FH.update(o.id, (x) => FH.transition(x, "seller_review", "seller", "Reopened after revision.")); toast("Order reopened"); },
    async cancel(o, role) {
      const r = await modal({ title: "Cancel order " + o.id, intro: "The customer will be notified. This can't be undone in the demo.", fields: [{ name: "reason", label: "Reason", type: "textarea", required: true }], submit: "Cancel order", tone: "danger", cancel: "Keep order" });
      if (!r) return;
      FH.update(o.id, (x) => FH.transition(x, "cancelled", role, r.reason));
      toast("Order cancelled", "x-circle");
    },
    async override(o) {
      const r = await modal({ title: "Change status", intro: "Admin override — use for corrections only. Logged in the audit trail.", fields: [{ name: "status", label: "New status", type: "select", value: o.status, options: FH.STATUSES.map((s) => [s.id, s.label]) }, { name: "note", label: "Reason", type: "textarea", required: true }], submit: "Change status" });
      if (!r) return;
      FH.update(o.id, (x) => FH.transition(x, r.status, "admin", "Override: " + r.note));
      toast("Status changed");
    },
    async editOrder(o, role) {
      const s = o.spec;
      const r = await modal({
        title: "Edit order " + o.id,
        wide: true,
        intro: "Changes that affect the price are recalculated. The customer is informed when the final amount is sent.",
        grid: true,
        fields: [
          { name: "width", label: "Width (cm)", type: "number", value: s.width, required: true, validate: (v) => (v < FH.RULES.minWidth || v > FH.RULES.maxWidth ? `${FH.RULES.minWidth}–${FH.RULES.maxWidth} cm` : "") },
          { name: "height", label: "Height (cm)", type: "number", value: s.height, required: true, validate: (v) => (v > FH.RULES.maxHeight ? "Max 216 cm (2.16 m)" : v < FH.RULES.minHeight ? "Too low" : "") },
          { name: "thickness", label: "Thickness", type: "select", value: s.thickness, options: FH.THICKNESS.map((t) => [t, t + " mm"]) },
          { name: "template", label: "Design / template", type: "select", value: s.template, options: FH.PRODUCTS.map((p) => [p.slug, p.name]) },
          { name: "color", label: "Color", type: "select", value: s.color, options: FH.COLORS.map((c) => [c.id, c.name + (c.unavailable ? " (unavailable)" : "")]) },
          { name: "opening", label: "Opening", type: "select", value: s.opening, options: [["left", "Left hand"], ["right", "Right hand"]] },
          { name: "key", label: "Key", type: "select", value: s.key, options: [["with", "With key"], ["without", "Without key"]] },
          { name: "keyType", label: "Key type", type: "select", value: s.keyType, options: FH.KEY_TYPES.map((k) => [k.id, k.name]) },
          { name: "quality", label: "Quality", type: "select", value: s.quality, options: FH.QUALITIES.map((q) => [q.id, q.name]) },
          { name: "qty", label: "Quantity", type: "number", value: s.qty, min: 1, required: true },
          { name: "glass", label: "Custom glass panel", type: "checkbox", value: s.glass },
          { name: "note", label: "What changed and why", type: "textarea", required: true, placeholder: "e.g. Width corrected after calling the customer" },
        ],
        submit: "Save changes",
      });
      if (!r) return;
      FH.update(o.id, (x) => {
        const before = FH.price({ ...x.spec, city: loc(x).city }).total;
        Object.assign(x.spec, { width: r.width, height: r.height, thickness: Number(r.thickness), template: r.template, color: r.color, opening: r.opening, key: r.key, keyType: r.keyType, quality: r.quality, qty: Math.max(1, r.qty), glass: r.glass });
        const after = FH.price({ ...x.spec, city: loc(x).city });
        x.pricing.breakdown = after;
        FH.log(x, role, `Edited specs: ${r.note}` + (after.total !== before ? ` · estimate ${money(before)} → ${money(after.total)}` : ""));
      });
      toast("Order updated");
    },
    async contact(o, role) {
      const c = o.customer;
      const r = await modal({
        title: "Contact " + c.name,
        body: `<div class="contact-actions">
            <a class="contact-act" href="tel:${esc(c.phone.replace(/\s/g, ""))}">${icon("phone")}<span><b>Call</b><small>${esc(c.phone)}</small></span></a>
            <a class="contact-act" href="sms:${esc(c.phone.replace(/\s/g, ""))}">${icon("message")}<span><b>SMS</b><small>Text message</small></span></a>
            <a class="contact-act" href="https://t.me/+${esc(c.phone.replace(/\D/g, ""))}" target="_blank" rel="noopener">${icon("telegram")}<span><b>Telegram</b><small>Open chat</small></span></a>
            ${c.email ? `<a class="contact-act" href="mailto:${esc(c.email)}">${icon("mail")}<span><b>Email</b><small>${esc(c.email)}</small></span></a>` : ""}
          </div>`,
        fields: [{ name: "note", label: "Log this contact", type: "textarea", optional: true, placeholder: "e.g. Confirmed width is 92 cm, will send photos" }],
        submit: "Save note",
        cancel: "Close",
      });
      if (r && r.note) { FH.update(o.id, (x) => FH.log(x, role, "Contacted customer: " + r.note)); toast("Note saved"); }
    },

    // designer
    async designerStart(o) { FH.update(o.id, (x) => FH.transition(x, "designer_review", "designer")); toast("Review started"); },
    async startDesign(o) { FH.update(o.id, (x) => FH.transition(x, "design_in_progress", "designer", "Design started from company templates.")); toast("Design in progress"); },
    async finalize(o) { FH.update(o.id, (x) => FH.transition(x, "final_confirmation_pending", "designer")); toast("Ready for final confirmation"); },
    async requestVisit(o) {
      const outside = !isAddis(o);
      const r = await modal({
        title: "Request site visit",
        intro: outside ? `Customer is outside Addis Ababa (${esc(loc(o).city)}). Transport for the visit is covered by the customer.` : "Visits inside Addis Ababa are free.",
        fields: [
          { name: "date", label: "Visit date", type: "date", required: true, value: new Date(Date.now() + 2 * FH.DAY).toISOString().slice(0, 10) },
          { name: "slot", label: "Time", type: "select", options: ["Morning · 9:00–12:00", "Afternoon · 14:00–17:00"] },
          ...(outside ? [{ name: "fee", label: "Transport fee (customer pays)", type: "money", value: FH.RULES.visitFeeOutside }] : []),
          { name: "note", label: "Note", type: "textarea", optional: true },
        ],
        submit: "Schedule visit",
      });
      if (!r) return;
      FH.update(o.id, (x) => { x.measurement = { requested: true, date: new Date(r.date).toISOString(), slot: r.slot, by: FH.ROLE.designer.person, fee: r.fee || 0, done: false }; FH.transition(x, "measurement_pending", "designer", `Visit on ${date(new Date(r.date).toISOString())}, ${r.slot}.`); });
      toast("Site visit scheduled", "calendar");
    },
    async recordMeasure(o) {
      const r = await modal({
        title: "Record measurements",
        intro: "From the site visit. These become the final measurements for production.",
        fields: [
          { name: "width", label: "Width (cm)", type: "number", value: o.spec.width, required: true },
          { name: "height", label: "Height (cm)", type: "number", value: o.spec.height, required: true, validate: (v) => (v > FH.RULES.maxHeight ? "Max 216 cm (2.16 m)" : "") },
          { name: "thickness", label: "Wall / door thickness", type: "select", value: o.spec.thickness, options: FH.THICKNESS.map((t) => [t, t + " mm"]) },
          { name: "photos", label: "Site photos", type: "file", optional: true, cta: "Add site photos" },
          { name: "note", label: "Notes", type: "textarea", optional: true },
        ],
        submit: "Save measurements",
      });
      if (!r) return;
      FH.update(o.id, (x) => {
        Object.assign(x.spec, { width: r.width, height: r.height, thickness: Number(r.thickness) });
        x.measurement.done = true;
        x.measurement.photos = r.photos;
        FH.transition(x, x.type === "custom" ? "design_in_progress" : "final_confirmation_pending", "designer", `Measured ${r.width} × ${r.height} cm. ${r.note || ""}`);
      });
      toast("Measurements saved", "ruler");
    },
    async uploadDesign(o) {
      const v = o.designs.length + 1;
      const r = await modal({
        title: v > 1 ? `Upload design v${v}` : "Upload design",
        intro: v > 1 ? `Customer's comment on v${v - 1}: <i>“${esc(o.designs[v - 2]?.comment || "—")}”</i>` : "The customer will be asked to approve or request changes.",
        fields: [
          { name: "file", label: "Design image", type: "file", required: true, cta: "Upload design image", sub: "PNG, JPG or PDF", max: 5 },
          { name: "color", label: "Color shown", type: "select", value: o.spec.color, options: FH.COLORS.map((c) => [c.id, c.name]) },
          { name: "template", label: "Base template", type: "select", value: o.spec.template, options: FH.PRODUCTS.map((p) => [p.slug, p.name]) },
          { name: "note", label: "Message to customer", type: "textarea", value: v > 1 ? "Updated per your comments." : "Here's your first draft.", required: true },
        ],
        submit: "Send to customer",
      });
      if (!r) return;
      FH.update(o.id, (x) => {
        x.designs.push({ v, at: new Date().toISOString(), color: r.color, template: r.template, status: "sent", comment: "", note: r.note });
        FH.transition(x, "customer_design_review", "designer", `Design v${v} sent.`);
      });
      toast(`Design v${v} sent to customer`, "send");
    },
    async remind(o) { FH.update(o.id, (x) => FH.log(x, "designer", "Reminder SMS sent to customer.")); toast("Reminder sent", "send"); },
    async confirmFinal(o) {
      const q = FH.price({ ...o.spec, city: loc(o).city });
      const prep = o.pricing.prepared ?? o.pricing.initial;
      const r = await modal({
        title: "Confirm final order",
        intro: `Initial amount: <b>${money(prep)}</b> · Recalculated from final specs: <b>${money(q.total)}</b>.`,
        fields: [
          { name: "amount", label: "Final price", type: "money", value: q.total, required: true },
          { name: "check", label: "Design, measurements and specifications are final", type: "checkbox", value: true },
          { name: "note", label: "Note for seller", type: "textarea", optional: true },
        ],
        submit: "Confirm final order",
      });
      if (!r) return;
      FH.update(o.id, (x) => {
        x.pricing.final = r.amount;
        x.pricing.breakdown = q;
        const diff = r.amount - prep;
        FH.transition(x, "final_confirmed", "designer", (diff ? `Final price ${diff > 0 ? "+" : "−"}${money(Math.abs(diff))} vs initial — sent to seller for payment review. ` : "Final price unchanged. ") + (r.note || ""));
      });
      toast("Final order confirmed");
    },

    // customer
    async approveDesign(o) {
      const ok = await window.UI.confirm({ title: "Approve this design?", text: "The designer will finalize your order and send you the final amount.", ok: "Approve design" });
      if (!ok) return;
      FH.update(o.id, (x) => { const d = x.designs[x.designs.length - 1]; if (d) { d.status = "approved"; d.comment = "Approved."; } FH.transition(x, "final_confirmation_pending", "customer", `Design v${d?.v || 1} approved.`); });
      toast("Design approved — thank you!");
    },
    async rejectDesign(o) {
      const r = await modal({ title: "Request changes", fields: [{ name: "comment", label: "What should change?", type: "textarea", required: true, placeholder: "e.g. Make the handle black and the glass strip narrower" }, { name: "photos", label: "Reference photos", type: "file", optional: true, cta: "Add references" }], submit: "Send to designer" });
      if (!r) return;
      FH.update(o.id, (x) => { const d = x.designs[x.designs.length - 1]; if (d) { d.status = "rejected"; d.comment = r.comment; } FH.transition(x, "design_rejected", "customer", r.comment); });
      toast("Sent to your designer", "send");
    },
    async acceptAmount(o) {
      const ok = await window.UI.confirm({ title: "Confirm final amount", text: `Final amount: <b>${money(o.pricing.final)}</b>. You can pay in full or a deposit next.`, ok: "Confirm amount" });
      if (!ok) return;
      FH.update(o.id, (x) => FH.transition(x, "payment_pending", "customer", "Final amount confirmed."));
      toast("Amount confirmed");
      setTimeout(() => H.pay(FH.get(o.id)), 350);
    },
    async rejectAmount(o) {
      const r = await modal({ title: "Reject final amount", fields: [{ name: "comment", label: "Tell us why", type: "textarea", required: true, placeholder: "e.g. The price is higher than the first estimate" }], submit: "Send" });
      if (!r) return;
      FH.update(o.id, (x) => FH.transition(x, "payment_rejected", "customer", r.comment));
      toast("Sent to the seller", "send");
    },
    async pay(o) {
      const bal = FH.balance(o);
      const half = FH.round100(FH.totalDue(o) * 0.5);
      const opts = [["full", "Pay remaining balance", money(bal)]];
      if (FH.paid(o) === 0 && half < bal) opts.push(["deposit", "Pay 50% deposit", money(half)]);
      const r = await modal({ title: "Make a payment", fields: [{ name: "plan", label: "Amount", type: "radio", options: opts }, { name: "method", label: "Method", type: "radio", value: "Telebirr", options: FH.PAY_METHODS.slice(0, 3).map((m) => [m, m]) }], submit: "Continue" });
      if (!r) return;
      const amount = r.plan === "deposit" ? half : bal;
      const ok = await otp({ amount, phone: o.customer.phone, label: "Pay with " + r.method });
      if (!ok) return;
      FH.update(o.id, (x) => { x.payments.push({ id: "TX-" + Math.floor(7000 + Math.random() * 2000), orderId: x.id, amount, method: r.method, status: "pending", at: new Date().toISOString(), ref: r.method.slice(0, 3).toUpperCase() + Date.now().toString().slice(-7) }); FH.log(x, "customer", `Paid ${money(amount)} via ${r.method} — awaiting verification.`); });
      toast("Payment sent — the seller will verify it", "wallet");
    },
    async confirmInstall(o) {
      const r = await modal({ title: "Confirm installation", fields: [{ name: "rating", label: "How did we do?", type: "radio", value: "5", options: [["5", "Excellent"], ["4", "Good"], ["3", "Okay"], ["2", "Not happy"]] }, { name: "comment", label: "Comments", type: "textarea", optional: true }], submit: "Confirm complete" });
      if (!r) return;
      FH.update(o.id, (x) => { x.rating = Number(r.rating); FH.transition(x, "order_completed", "customer", `Installation confirmed · rated ${r.rating}/5. ${r.comment || ""}`); });
      toast("Thank you! Order completed");
    },
    async contactSeller() {
      modal({ title: "Contact the seller", body: `<div class="contact-actions"><a class="contact-act" href="tel:+251911000101">${icon("phone")}<span><b>Call</b><small>+251 911 000 101</small></span></a><a class="contact-act" href="https://t.me/porte_studio" target="_blank" rel="noopener">${icon("telegram")}<span><b>Telegram</b><small>@porte_studio</small></span></a><a class="contact-act" href="mailto:hello@porte.studio">${icon("mail")}<span><b>Email</b><small>hello@porte.studio</small></span></a></div>`, submit: "", cancel: "Close" });
    },

    // workshop
    async startMfg(o) {
      const r = await modal({ title: "Confirm order is ready for production", intro: "Check everything is available and correct.", fields: [
        { name: "a", label: "Final approved design image", type: "checkbox", value: o.type !== "custom" || o.designs.some((d) => d.status === "approved") },
        { name: "b", label: `Final measurements (${o.spec.width} × ${o.spec.height} cm, ${o.spec.thickness} mm)`, type: "checkbox", value: true },
        { name: "c", label: "Color, key type, quality, quantity", type: "checkbox", value: true },
        { name: "d", label: "Materials in stock", type: "checkbox" },
      ], submit: "Start production" });
      if (!r) return;
      if (!(r.a && r.b && r.c)) return toast("Tick all required checks, or return the order for revision", "alert");
      FH.update(o.id, (x) => { x.mfg.progress = 5; x.mfg.log.push({ at: new Date().toISOString(), pct: 5, note: "Production started." }); FH.transition(x, "manufacturing_in_progress", "workshop", r.d ? "" : "Waiting on some materials."); });
      toast("Production started", "factory");
    },
    async returnOrder(o, role) {
      const r = await modal({ title: "Return for revision", fields: [{ name: "reason", label: "What's missing or wrong?", type: "textarea", required: true }], submit: "Return order", tone: "danger" });
      if (!r) return;
      FH.update(o.id, (x) => FH.transition(x, "returned_for_revision", role, r.reason));
      toast("Order returned", "back");
    },
    async progress(o) {
      const r = await modal({ title: "Update progress", body: `<div class="range-field"><input type="range" name="pctR" min="0" max="100" step="5" value="${o.mfg.progress}"><output>${o.mfg.progress}%</output></div>`, fields: [{ name: "stage", label: "Stage", type: "select", options: ["Cutting & planing", "Assembly", "Sanding", "Finishing / painting", "Hardware fitting", "Quality check"] }, { name: "note", label: "Note", type: "textarea", optional: true }, { name: "photos", label: "Progress photos", type: "file", optional: true, cta: "Add photos" }], submit: "Save progress",
        onOpen(w) { const rg = $("input[type=range]", w); rg.addEventListener("input", () => ($("output", w).textContent = rg.value + "%")); },
        onSubmit(d, form) { d.pct = Number(form.elements.pctR.value); },
      });
      if (!r) return;
      const pct = r.pct ?? o.mfg.progress;
      FH.update(o.id, (x) => { x.mfg.progress = pct; x.mfg.log.push({ at: new Date().toISOString(), pct, note: `${r.stage}. ${r.note || ""}` }); FH.log(x, "workshop", `Progress ${pct}% — ${r.stage}.`); });
      toast("Progress updated");
    },
    async completeMfg(o) {
      const r = await modal({ title: "Mark manufacturing completed", fields: [{ name: "qc", label: "Quality check passed", type: "checkbox", value: true }, { name: "photos", label: "Completion photos", type: "file", optional: true, cta: "Add photos" }, { name: "note", label: "Notes", type: "textarea", optional: true }], submit: "Mark completed" });
      if (!r) return;
      if (!r.qc) return toast("Quality check must pass first", "alert");
      FH.update(o.id, (x) => { x.mfg.progress = 100; x.mfg.photos = r.photos; x.mfg.log.push({ at: new Date().toISOString(), pct: 100, note: "Completed, QC passed." }); FH.transition(x, "manufacturing_completed", "workshop", FH.payState(x) === "paid" ? "Ready for installation." : `Balance ${money(FH.balance(x))} outstanding.`); });
      toast("Manufacturing completed");
    },

    // installer
    async schedule(o) {
      const r = await modal({ title: "Schedule installation", intro: `Call ${esc(o.customer.name)} (${esc(o.customer.phone)}) to agree on the date.`, fields: [{ name: "date", label: "Date", type: "date", required: true, value: new Date(Date.now() + FH.DAY).toISOString().slice(0, 10) }, { name: "slot", label: "Time", type: "select", options: ["Morning · 9:00–12:00", "Afternoon · 14:00–17:00"] }, { name: "note", label: "Note", type: "textarea", optional: true }], submit: "Save schedule" });
      if (!r) return;
      FH.update(o.id, (x) => { x.install.date = new Date(r.date + "T10:00").toISOString(); x.install.slot = r.slot; if (x.status === "installation_pending") FH.transition(x, "installation_scheduled", "installer", `${date(x.install.date)}, ${r.slot}.`); else FH.log(x, "installer", `Rescheduled to ${date(x.install.date)}, ${r.slot}.`); });
      toast("Installation scheduled", "calendar");
    },
    async arrive(o) { FH.update(o.id, (x) => { x.install.arrivedAt = new Date().toISOString(); FH.transition(x, "installation_in_progress", "installer", "Arrived on site."); }); toast("Arrival confirmed", "pin"); },
    async completeInstall(o) {
      const r = await modal({ title: "Complete installation", fields: [{ name: "photos", label: "Installation photos", type: "file", optional: true, cta: "Add before/after photos" }, { name: "notes", label: "Notes / issues", type: "textarea", optional: true }, { name: "comment", label: "Customer comment", type: "textarea", optional: true }], submit: "Confirm complete" });
      if (!r) return;
      FH.update(o.id, (x) => { x.install.photos = r.photos; x.install.notes = r.notes; FH.transition(x, "installation_completed", "installer", [r.notes, r.comment && "Customer: " + r.comment].filter(Boolean).join(" · ")); });
      toast("Installation completed");
    },
    async returnInstall(o) { return H.returnOrder(o, "installer"); },
    async navigate(o) { const p = loc(o).pin; if (p) window.open(`https://www.google.com/maps/dir/?api=1&destination=${p[0]},${p[1]}`, "_blank", "noopener"); },

    // sales
    async followup(o) {
      const r = await modal({ title: "Log follow-up", fields: [{ name: "channel", label: "Channel", type: "select", options: ["Phone call", "SMS", "Telegram", "Visit"] }, { name: "note", label: "Outcome", type: "textarea", required: true, placeholder: "e.g. Will pay on Friday" }], submit: "Save" });
      if (!r) return;
      FH.update(o.id, (x) => { x.followups.unshift({ at: new Date().toISOString(), by: FH.ROLE.sales.person, channel: r.channel, note: r.note }); FH.log(x, "sales", `${r.channel}: ${r.note}`); });
      toast("Follow-up saved");
    },
    async closeBalance(o) { FH.update(o.id, (x) => FH.transition(x, "installation_pending", "sales", "Balance collected — forwarded to installer.")); toast("Forwarded to installer", "tool"); },
  };

  function lastNote(o, status) { return [...o.history].reverse().find((h) => h.status === status)?.note; }

  async function runAction(id, o) {
    const fn = H[id];
    if (!fn) return;
    await fn(FH.get(o.id) || o, state.role);
    render();
  }

  /* ---------------------------------------------------------------- shared bits */

  // Photo of the chosen design, with a swatch of the ordered color.
  const photoOf = (o) => FH.BY_SLUG[o.spec.template] || prod(o);
  const thumb = (o, cls = "") => {
    const c = FH.COLOR[o.spec.color];
    const p = photoOf(o);
    return `<span class="o-thumb ${cls}"><img src="assets/doors/${p.slug}.jpg" alt="" loading="lazy"><i class="o-thumb__dot" style="--c1:${c.s1};--c2:${c.s2}" title="${esc(c.name)}"></i></span>`;
  };
  const typeChip = (o) => `<span class="type-chip ${o.type === "custom" ? "is-custom" : ""}">${o.type === "custom" ? "Custom" : "Standard"}</span>`;
  const place = (o) => { const l = loc(o); return l.city === "Addis Ababa" ? l.subcity : l.city; };

  function kpi(label, value, sub, ic, tone = "", link = "") {
    const tag = link ? "a" : "div";
    return `<${tag} class="kpi ${tone ? "kpi--" + tone : ""}" ${link ? `href="${link}"` : ""}><span class="kpi__ic">${icon(ic)}</span><span class="kpi__l">${label}</span><b class="kpi__v">${value}</b>${sub ? `<small>${sub}</small>` : ""}</${tag}>`;
  }

  function tabs(key, items, current) {
    return `<div class="pt-tabbar" role="tablist">${items.map(([id, label, n]) => `<button role="tab" class="pt-tab ${current === id ? "is-active" : ""}" aria-selected="${current === id}" data-tab="${key}:${id}">${label}${n != null ? `<span>${n}</span>` : ""}</button>`).join("")}</div>`;
  }

  // table on desktop, cards on mobile
  function orderList(list, cols = ["order", "customer", "product", "status", "payment", "amount"], opts = {}) {
    if (!list.length) return `<div class="empty card">${icon(state.q ? "search" : "check-circle")}<b>${state.q ? "No orders match “" + esc(state.q) + "”" : opts.empty || "Nothing here right now"}</b><span>${state.q ? "Try a name, phone or order number." : opts.emptySub || "New orders will show up here."}</span></div>`;
    const C = {
      order: ["Order", (o) => `<b class="o-id">${o.id}</b><small>${date(o.createdAt)} · ${ago(o.history[o.history.length - 1].at)}</small>`],
      customer: ["Customer", (o) => `<b>${esc(o.customer.name)}</b><small>${esc(o.customer.phone)}</small>`],
      product: ["Product", (o) => `<div class="o-prod">${thumb(o)}<span><b>${prod(o).name} ${o.spec.qty > 1 ? `<em>×${o.spec.qty}</em>` : ""}</b><small>${typeChip(o)} ${esc(place(o))}</small></span></div>`],
      status: ["Status", (o) => `${badge(o.status)}${o.priority === "high" ? `<small class="prio prio--high">High priority</small>` : ""}`],
      payment: ["Payment", (o) => payBadge(o)],
      amount: ["Amount", (o) => `<b>${money(FH.totalDue(o))}</b>${FH.paid(o) ? `<small>Paid ${money(FH.paid(o))}</small>` : ""}`],
      balance: ["Balance", (o) => `<b class="t-bad">${money(FH.balance(o))}</b><small>of ${money(FH.totalDue(o))}</small>`],
      owner: ["Waiting on", (o) => { const w = ownerOf(o); return w ? `<span class="owner owner--${w}">${FH.ROLE[w].name.split(" ")[0]}</span>` : "—"; }],
      due: ["Next", (o) => o.install?.date && INSTALL_SET.includes(o.status) ? `<b>${date(o.install.date)}</b><small>${esc(o.install.slot || "")}</small>` : o.measurement?.date && o.status === "measurement_pending" ? `<b>Visit ${date(o.measurement.date)}</b>` : `<small>${esc(S[o.status].desc)}</small>`],
      progress: ["Progress", (o) => `<div class="mini-bar"><i style="width:${o.mfg.progress}%"></i></div><small>${o.mfg.progress}%</small>`],
    };
    const head = cols.map((c) => `<th>${C[c][0]}</th>`).join("");
    const rows = list.map((o) => `<tr data-open="${o.id}" tabindex="0">${cols.map((c) => `<td data-c="${c}">${C[c][1](o)}</td>`).join("")}<td class="t-chev">${icon("chevron-right")}</td></tr>`).join("");
    const cards = list.map((o) => `
      <a class="o-card" href="${href("order", o.id)}">
        ${thumb(o, "o-thumb--lg")}
        <span class="o-card__main">
          <span class="o-card__top"><b class="o-id">${o.id}</b>${badge(o.status)}</span>
          <b class="o-card__name">${esc(o.customer.name)}</b>
          <small>${prod(o).name}${o.spec.qty > 1 ? " ×" + o.spec.qty : ""} · ${esc(place(o))} · ${date(o.createdAt)}</small>
          <span class="o-card__foot">${cols.includes("balance") ? `<b class="t-bad">${money(FH.balance(o))} due</b>` : `<b>${money(FH.totalDue(o))}</b>`}${payBadge(o)}</span>
        </span>
      </a>`).join("");
    return `<div class="card o-table-wrap"><table class="o-table"><thead><tr>${head}<th></th></tr></thead><tbody>${rows}</tbody></table></div><div class="o-cards">${cards}</div>`;
  }

  function filterBar() {
    const f = state.filter;
    const sel = (k, opts) => `<div class="fh-select fh-select--sm"><select data-filter="${k}">${opts.map(([v, l]) => `<option value="${v}" ${f[k] === v ? "selected" : ""}>${l}</option>`).join("")}</select>${icon("chevron")}</div>`;
    return `<div class="filter-bar">
      ${sel("type", [["all", "All types"], ["standard", "Standard"], ["custom", "Custom"]])}
      ${sel("pay", [["all", "Any payment"], ["unpaid", "Unpaid"], ["processing", "Processing"], ["partial", "Partially paid"], ["paid", "Fully paid"]])}
      ${sel("where", [["all", "All locations"], ["addis", "Addis Ababa"], ["outside", "Outside Addis"]])}
      ${sel("sort", [["new", "Newest first"], ["old", "Oldest first"], ["amount", "Highest amount"], ["updated", "Recently updated"]])}
    </div>`;
  }
  function applyFilters(list) {
    const f = state.filter;
    let out = list.filter((o) => (f.type === "all" || o.type === f.type) && (f.pay === "all" || FH.payState(o) === f.pay) && (f.where === "all" || (f.where === "addis") === isAddis(o)));
    const last = (o) => o.history[o.history.length - 1].at;
    if (f.sort === "new") out.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    if (f.sort === "old") out.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
    if (f.sort === "amount") out.sort((a, b) => FH.totalDue(b) - FH.totalDue(a));
    if (f.sort === "updated") out.sort((a, b) => last(b).localeCompare(last(a)));
    return out;
  }

  function pageHead(title, sub, actions = "") {
    return `<div class="page-head"><div><h2>${title}</h2>${sub ? `<p>${sub}</p>` : ""}</div>${actions ? `<div class="page-head__actions">${actions}</div>` : ""}</div>`;
  }

  /* ---------------------------------------------------------------- pages: seller / admin */

  function pageSellerDashboard() {
    const all = FH.orders;
    const mine = all.filter((o) => ownerOf(o) === "seller");
    const newO = all.filter((o) => o.status === "new_order");
    const pendTx = all.flatMap((o) => o.payments.filter((p) => p.status === "pending"));
    const outstanding = all.filter((o) => !["cancelled"].includes(o.status) && FH.paid(o) > 0).reduce((s, o) => s + FH.balance(o), 0);
    const by = (set) => all.filter((o) => set.includes(o.status)).length;
    const pipe = [
      ["Seller review", by(["new_order", "seller_review", "payment_prepared"]), "info"],
      ["Design & measurement", by(["sent_to_designer", "designer_review", "measurement_pending", "design_in_progress", "customer_design_review", "design_rejected", "final_confirmation_pending"]), "design"],
      ["Payment", by(["final_confirmed", "payment_update_pending", "customer_payment_confirmation", "payment_rejected", "payment_pending", "partially_paid", "fully_paid"]), "warn"],
      ["Production", by(["manufacturing_pending", "manufacturing_in_progress", "manufacturing_completed"]), "info"],
      ["Balance collection", by(["balance_collection"]), "warn"],
      ["Installation", by(["installation_pending", "installation_scheduled", "installation_in_progress", "installation_completed"]), "info"],
      ["Completed", by(["order_completed"]), "success"],
      ["Returned / cancelled", by(["returned_for_revision", "cancelled"]), "danger"],
    ];
    const max = Math.max(...pipe.map((p) => p[1]), 1);
    const recentTx = all.flatMap((o) => o.payments.map((p) => ({ ...p, o }))).sort((a, b) => b.at.localeCompare(a.at)).slice(0, 6);
    return `
      ${pageHead(`Good morning, ${FH.ROLE[state.role].person.split(" ")[0]}`, `${mine.length} orders need your action today.`, `<a class="btn btn--ink btn--sm" href="${href("orders")}">${icon("list")}All orders</a>`)}
      <div class="kpis">
        ${kpi("New orders", newO.length, "Waiting for review", "bag", "accent", href("orders") + "?t=new")}
        ${kpi("Needs my action", mine.length, "Across all stages", "alert", "warn", href("orders"))}
        ${kpi("Payments to verify", pendTx.length, money(pendTx.reduce((s, p) => s + p.amount, 0)), "shield", "", href("payments"))}
        ${kpi("Outstanding balance", money(outstanding), "Partially paid orders", "wallet", "bad", href("payments"))}
      </div>
      <div class="dash-grid">
        <section class="card">
          <div class="card__head"><h3>Needs your action</h3><a class="link-btn" href="${href("orders")}">View all ${icon("arrow")}</a></div>
          <div class="action-list">${mine.slice(0, 7).map((o) => {
            const a = actionsFor(o, state.role).find((x) => x.tone === "primary");
            return `<a class="action-row" href="${href("order", o.id)}">${thumb(o)}<span><b>${o.id} · ${esc(o.customer.name)}</b><small>${badge(o.status)}</small></span><em>${a ? esc(a.label) : "Open"} ${icon("chevron-right")}</em></a>`;
          }).join("") || `<div class="empty">${icon("check-circle")}<b>All caught up</b></div>`}</div>
        </section>
        <section class="card">
          <div class="card__head"><h3>Pipeline</h3><span class="pill-note">${all.length} orders</span></div>
          <div class="card__body"><div class="bars">${pipe.map(([l, n, t]) => `<div class="bar-row"><span>${l}</span><div class="bar bar--${t}"><i style="width:${(n / max) * 100}%"></i></div><b>${n}</b></div>`).join("")}</div></div>
        </section>
        <section class="card dash-grid__wide">
          <div class="card__head"><h3>Recent payments</h3><a class="link-btn" href="${href("payments")}">Payments ${icon("arrow")}</a></div>
          ${txTable(recentTx)}
        </section>
      </div>`;
  }

  function txTable(list, withAction = false) {
    if (!list.length) return `<div class="empty">${icon("receipt")}<b>No transactions</b></div>`;
    const st = { pending: ["Pending", "warn"], completed: ["Completed", "success"], failed: ["Failed", "danger"] };
    return `<div class="tx-wrap"><table class="tx-table"><thead><tr><th>Transaction</th><th>Order</th><th>Method</th><th>Amount</th><th>Status</th>${withAction ? "<th></th>" : ""}</tr></thead><tbody>
      ${list.map((t) => `<tr>
        <td><b>${t.id}</b><small>${date(t.at, true)} · ${esc(t.ref)}</small></td>
        <td><a class="fh-link" href="${href("order", t.o.id)}">${t.o.id}</a><small>${esc(t.o.customer.name)}</small></td>
        <td>${esc(t.method)}</td>
        <td><b>${money(t.amount)}</b></td>
        <td><span class="badge-s badge-s--${st[t.status][1]}"><i></i>${st[t.status][0]}</span></td>
        ${withAction ? `<td class="t-right">${t.status === "pending" ? `<button class="btn btn--ink btn--sm" data-act="processPayment" data-id="${t.o.id}">${icon("shield")}Verify</button>` : t.status === "failed" ? `<button class="btn btn--soft btn--sm" data-act="contact" data-id="${t.o.id}">${icon("phone")}Follow up</button>` : ""}</td>` : ""}
      </tr>`).join("")}
    </tbody></table></div>`;
  }

  function pageSellerOrders() {
    const all = FH.orders.filter(matchesQuery);
    const groups = {
      action: all.filter((o) => ownerOf(o) === "seller"),
      new: all.filter((o) => o.status === "new_order"),
      progress: all.filter((o) => !["new_order", "order_completed", "cancelled", "returned_for_revision", "payment_rejected", "design_rejected"].includes(o.status)),
      payment: all.filter((o) => ["final_confirmed", "payment_update_pending", "customer_payment_confirmation", "payment_pending", "partially_paid", "fully_paid", "balance_collection"].includes(o.status) || hasPending(o)),
      completed: all.filter((o) => o.status === "order_completed"),
      returned: all.filter((o) => ["returned_for_revision", "payment_rejected", "design_rejected"].includes(o.status)),
      cancelled: all.filter((o) => o.status === "cancelled"),
      all,
    };
    const t = state.tab.orders || (new URLSearchParams(location.hash.split("?")[1]).get("t")) || "action";
    return `
      ${pageHead(state.role === "admin" ? "All orders" : "Orders", `${FH.orders.length} orders in total`, `<a class="btn btn--soft btn--sm" href="order.html">${icon("plus")}New order</a>`)}
      ${tabs("orders", [["action", "Needs action", groups.action.length], ["new", "New", groups.new.length], ["progress", "In progress", groups.progress.length], ["payment", "Payments", groups.payment.length], ["completed", "Completed", groups.completed.length], ["returned", "Rejected & returned", groups.returned.length], ["cancelled", "Cancelled", groups.cancelled.length], ["all", "All", groups.all.length]], t)}
      ${filterBar()}
      ${orderList(applyFilters(groups[t] || all), ["order", "customer", "product", "status", "owner", "payment", "amount"])}`;
  }

  function pagePayments() {
    const all = FH.orders.filter(matchesQuery);
    const tx = all.flatMap((o) => o.payments.map((p) => ({ ...p, o }))).sort((a, b) => b.at.localeCompare(a.at));
    const t = state.tab.pay || "pending";
    const pending = tx.filter((x) => x.status === "pending");
    const done = tx.filter((x) => x.status === "completed");
    const failed = tx.filter((x) => x.status === "failed");
    const partial = all.filter((o) => FH.payState(o) === "partial" && o.status !== "cancelled");
    const sum = (l) => money(l.reduce((s, x) => s + x.amount, 0));
    return `
      ${pageHead("Payments", "Verify customer payments with OTP and follow up on balances.")}
      <div class="kpis">
        ${kpi("Pending verification", pending.length, sum(pending), "shield", "warn")}
        ${kpi("Collected", done.length, sum(done), "check-circle", "ok")}
        ${kpi("Failed", failed.length, sum(failed), "x-circle", "bad")}
        ${kpi("Partially paid orders", partial.length, money(partial.reduce((s, o) => s + FH.balance(o), 0)) + " due", "wallet")}
      </div>
      ${tabs("pay", [["pending", "Pending", pending.length], ["completed", "Completed", done.length], ["failed", "Failed", failed.length], ["partial", "Partial balances", partial.length]], t)}
      ${t === "partial" ? orderList(partial, ["order", "customer", "status", "amount", "balance"], { empty: "No open balances" }) : `<div class="card">${txTable(t === "pending" ? pending : t === "completed" ? done : failed, true)}</div>`}`;
  }

  /* ---------------------------------------------------------------- pages: designer */

  function pageDesignerQueue() {
    const all = FH.orders.filter((o) => DESIGNER_SET.includes(o.status)).filter(matchesQuery);
    const G = {
      waiting: all.filter((o) => ["sent_to_designer", "designer_review"].includes(o.status)),
      measure: all.filter((o) => o.status === "measurement_pending"),
      progress: all.filter((o) => ["design_in_progress", "final_confirmation_pending"].includes(o.status)),
      review: all.filter((o) => o.status === "customer_design_review"),
      changes: all.filter((o) => o.status === "design_rejected"),
      approved: all.filter((o) => ["final_confirmed", "payment_update_pending", "customer_payment_confirmation", "payment_rejected", "payment_pending", "partially_paid", "fully_paid"].includes(o.status)),
    };
    const t = state.tab.dq || "waiting";
    const myAct = all.filter((o) => ownerOf(o) === "designer").length;
    return `
      ${pageHead("Design queue", `${myAct} orders waiting on you.`)}
      <div class="kpis kpis--5">
        ${kpi("Waiting for design", G.waiting.length, "Review & contact", "layers", "accent")}
        ${kpi("Measurement visits", G.measure.length, "Scheduled", "ruler")}
        ${kpi("In progress", G.progress.length, "Design / finalizing", "pencil")}
        ${kpi("Customer review", G.review.length, "Awaiting approval", "eye", "warn")}
        ${kpi("Changes requested", G.changes.length, "Revise & resend", "refresh", "bad")}
      </div>
      ${tabs("dq", [["waiting", "Waiting for design", G.waiting.length], ["measure", "Measurement", G.measure.length], ["progress", "In progress", G.progress.length], ["review", "Submitted to customer", G.review.length], ["changes", "Changes requested", G.changes.length], ["approved", "Approved", G.approved.length]], t)}
      ${orderList(G[t], ["order", "customer", "product", "status", "due", "owner"], { empty: "Queue is empty" })}`;
  }

  function pageMeasurements() {
    const list = FH.orders.filter((o) => o.measurement?.requested && !["cancelled"].includes(o.status)).filter(matchesQuery).sort((a, b) => (a.measurement.done - b.measurement.done) || String(a.measurement.date).localeCompare(String(b.measurement.date)));
    return `
      ${pageHead("Measurement visits", "Site visits requested by customers or designers.")}
      <div class="visit-list">${list.map((o) => {
        const l = loc(o);
        return `<article class="visit card ${o.measurement.done ? "is-done" : ""}">
          <div class="visit__date">${o.measurement.date ? `<b>${new Date(o.measurement.date).getDate()}</b><small>${date(o.measurement.date).split(" ")[0]}</small>` : `<small>Not<br>set</small>`}</div>
          <div class="visit__main"><a class="o-id" href="${href("order", o.id)}">${o.id}</a> ${o.measurement.done ? `<span class="badge-s badge-s--success"><i></i>Measured</span>` : badge(o.status)}
            <b>${esc(o.customer.name)} · ${esc(l.city === "Addis Ababa" ? l.subcity + ", Addis Ababa" : l.city)}</b>
            <small>${icon("pin")}${esc(l.landmark)}</small>
            ${l.city !== "Addis Ababa" ? `<small class="t-warn">${icon("truck")}Outside Addis — customer covers transport (${money(o.measurement.fee || FH.RULES.visitFeeOutside)})</small>` : ""}
          </div>
          <div class="visit__act">
            ${o.status === "measurement_pending" ? `<button class="btn btn--ink btn--sm" data-act="recordMeasure" data-id="${o.id}">${icon("ruler")}Record</button>` : ""}
            <a class="btn btn--soft btn--sm" href="tel:${esc(o.customer.phone.replace(/\s/g, ""))}">${icon("phone")}Call</a>
          </div>
        </article>`;
      }).join("") || `<div class="empty card">${icon("ruler")}<b>No visits</b></div>`}</div>`;
  }

  /* ---------------------------------------------------------------- pages: workshop (board) */

  function pageProduction() {
    const all = FH.orders.filter(matchesQuery);
    const cols = [
      ["Ready for production", all.filter((o) => o.status === "manufacturing_pending"), "info"],
      ["In progress", all.filter((o) => o.status === "manufacturing_in_progress"), "accent"],
      ["Completed", all.filter((o) => o.status === "manufacturing_completed" || (wentThrough(o, "manufacturing_completed") && ["balance_collection", "installation_pending", "installation_scheduled"].includes(o.status))), "success"],
      ["Returned for revision", all.filter((o) => o.status === "returned_for_revision"), "danger"],
    ];
    const t = state.tab.ws || "0";
    return `
      ${pageHead("Production", "Confirm, build and complete orders.")}
      ${tabs("ws", cols.map((c, i) => [String(i), c[0], c[1].length]), t)}
      <div class="board" data-active="${t}">${cols.map(([title, list, tone], i) => `
        <section class="board__col ${String(i) === t ? "is-active" : ""}">
          <h3><span class="dotc dotc--${tone}"></span>${title}<span>${list.length}</span></h3>
          ${list.map((o) => `
            <a class="job card" href="${href("order", o.id)}">
              <div class="job__top">${thumb(o)}<span><b class="o-id">${o.id}</b><small>${prod(o).name} ×${o.spec.qty} · ${typeChip(o)}</small></span>${o.priority === "high" ? `<span class="prio prio--high">High</span>` : ""}</div>
              <div class="job__spec"><span>${o.spec.width}×${o.spec.height} cm</span><span><i class="dot" style="--c:${FH.COLOR[o.spec.color].s1}"></i>${FH.COLOR[o.spec.color].name}</span><span>${o.spec.key === "with" ? FH.KEY[o.spec.keyType].short : "No key"}</span><span>${FH.QUALITY[o.spec.quality].name}</span></div>
              ${o.status === "manufacturing_in_progress" ? `<div class="job__prog"><div class="mini-bar"><i style="width:${o.mfg.progress}%"></i></div><b>${o.mfg.progress}%</b></div>` : ""}
              ${o.status === "returned_for_revision" ? `<p class="job__note">${icon("alert")}${esc(lastNote(o, "returned_for_revision") || "")}</p>` : ""}
            </a>`).join("") || `<p class="board__empty">Nothing here</p>`}
        </section>`).join("")}
      </div>`;
  }

  /* ---------------------------------------------------------------- pages: installer */

  function pageJobs() {
    const all = FH.orders.filter((o) => INSTALL_SET.includes(o.status)).filter(matchesQuery);
    const today = new Date().toDateString();
    const G = [
      ["Today", all.filter((o) => ["installation_scheduled", "installation_in_progress"].includes(o.status) && o.install.date && new Date(o.install.date).toDateString() === today)],
      ["Upcoming", all.filter((o) => o.status === "installation_scheduled" && o.install.date && new Date(o.install.date).toDateString() !== today)],
      ["To schedule", all.filter((o) => o.status === "installation_pending")],
      ["Completed", all.filter((o) => ["installation_completed", "order_completed"].includes(o.status))],
    ];
    return `
      ${pageHead("Installations", `${G[0][1].length} today · ${G[2][1].length} to schedule`)}
      ${G.map(([title, list]) => `
        <section class="job-group"><h3>${title} <span>${list.length}</span></h3>
          ${list.map((o) => { const l = loc(o); const a = actionsFor(o, "installer").find((x) => x.tone === "primary"); return `
            <article class="install card">
              <a class="install__main" href="${href("order", o.id)}">
                ${thumb(o)}
                <span><span class="install__top"><b class="o-id">${o.id}</b>${badge(o.status)}</span>
                <b>${esc(o.customer.name)}</b>
                <small>${icon("pin")}${esc(l.city === "Addis Ababa" ? l.subcity : l.city)} — ${esc(l.landmark)}</small>
                ${o.install.date ? `<small>${icon("clock")}${date(o.install.date)} · ${esc(o.install.slot || "")}</small>` : ""}</span>
              </a>
              <div class="install__act">
                <a class="btn btn--soft btn--sm btn--icon" href="tel:${esc(o.customer.phone.replace(/\s/g, ""))}" aria-label="Call">${icon("phone")}</a>
                <button class="btn btn--soft btn--sm btn--icon" data-act="navigate" data-id="${o.id}" aria-label="Navigate">${icon("nav")}</button>
                ${a ? `<button class="btn btn--ink btn--sm" data-act="${a.id}" data-id="${o.id}">${icon(a.icon)}${esc(a.label)}</button>` : ""}
              </div>
            </article>`; }).join("") || `<p class="board__empty">Nothing here</p>`}
        </section>`).join("")}`;
  }

  /* ---------------------------------------------------------------- pages: salesperson */

  function pageBalances() {
    const all = FH.orders.filter(matchesQuery);
    const active = all.filter((o) => o.status === "balance_collection");
    const incoming = all.filter((o) => o.status === "manufacturing_completed" && FH.payState(o) !== "paid");
    const closed = all.filter((o) => wentThrough(o, "balance_collection") && o.status !== "balance_collection");
    const t = state.tab.bal || "active";
    const due = active.reduce((s, o) => s + FH.balance(o), 0);
    return `
      ${pageHead("Balance collection", "Manufactured orders with a remaining balance. Collect before installation.")}
      <div class="kpis">
        ${kpi("Open balances", active.length, money(due) + " outstanding", "wallet", "warn")}
        ${kpi("Coming from workshop", incoming.length, "Manufactured, partially paid", "factory")}
        ${kpi("Closed", closed.length, "Forwarded to installer", "check-circle", "ok")}
        ${kpi("Collected this month", money(closed.reduce((s, o) => s + FH.paid(o), 0)), "", "receipt")}
      </div>
      ${tabs("bal", [["active", "Collecting", active.length], ["incoming", "Incoming", incoming.length], ["closed", "Closed", closed.length]], t)}
      ${t === "active" ? `<div class="bal-list">${active.map((o) => balCard(o)).join("") || `<div class="empty card">${icon("check-circle")}<b>No open balances</b></div>`}</div>` : orderList(t === "incoming" ? incoming : closed, ["order", "customer", "product", "status", "amount", "balance"])}`;
  }
  function balCard(o) {
    const paid = FH.paid(o), total = FH.totalDue(o);
    const last = o.followups[0];
    return `<article class="bal card">
      <a class="bal__head" href="${href("order", o.id)}">${thumb(o)}<span><b class="o-id">${o.id}</b><b>${esc(o.customer.name)}</b><small>${esc(o.customer.phone)} · ${esc(place(o))}</small></span>${icon("chevron-right")}</a>
      <div class="bal__money"><div><small>Total</small><b>${money(total)}</b></div><div><small>Paid</small><b class="t-ok">${money(paid)}</b></div><div><small>Remaining</small><b class="t-bad">${money(total - paid)}</b></div></div>
      <div class="pay-bar"><i style="width:${(paid / total) * 100}%"></i></div>
      ${last ? `<p class="bal__last">${icon("message")}<span><b>${esc(last.channel)} · ${ago(last.at)}</b> ${esc(last.note)}</span></p>` : `<p class="bal__last">${icon("info")}<span>No follow-up yet</span></p>`}
      <div class="bal__act">
        <a class="btn btn--soft btn--sm" href="tel:${esc(o.customer.phone.replace(/\s/g, ""))}">${icon("phone")}Call</a>
        <button class="btn btn--soft btn--sm" data-act="followup" data-id="${o.id}">${icon("message")}Log follow-up</button>
        ${FH.balance(o) > 0 ? `<button class="btn btn--ink btn--sm" data-act="recordPayment" data-id="${o.id}">${icon("wallet")}Record payment</button>` : `<button class="btn btn--success btn--sm" data-act="closeBalance" data-id="${o.id}">${icon("tool")}Forward to installer</button>`}
      </div>
    </article>`;
  }

  /* ---------------------------------------------------------------- pages: customer */

  function pageCustomerOrders() {
    const mine = FH.orders.filter((o) => o.mine).filter(matchesQuery);
    const active = mine.filter((o) => !["order_completed", "cancelled"].includes(o.status));
    const past = mine.filter((o) => ["order_completed", "cancelled"].includes(o.status));
    const needs = active.filter((o) => actionsFor(o, "customer").some((a) => a.tone === "primary"));
    const card = (o) => {
      const stg = S[o.status].stage;
      const a = actionsFor(o, "customer").find((x) => x.tone === "primary");
      return `<a class="c-order card" href="${href("order", o.id)}">
        <div class="c-order__img">${thumb(o, "o-thumb--xl")}</div>
        <div class="c-order__body">
          <div class="c-order__top"><b class="o-id">${o.id}</b>${badge(o.status)}</div>
          <h3>${prod(o).name}${o.spec.qty > 1 ? ` <span>×${o.spec.qty}</span>` : ""}</h3>
          <small>${FH.COLOR[o.spec.color].name} · ${o.spec.width}×${o.spec.height} cm · ordered ${date(o.createdAt)}</small>
          ${o.status !== "cancelled" ? `<div class="mini-steps">${FH.STAGES.map((s, i) => `<i class="${i < stg ? "is-done" : i === stg ? "is-now" : ""}" title="${s}"></i>`).join("")}</div><small class="c-order__stage">${FH.STAGES[Math.max(0, stg)]}${stg < 6 ? " · " + esc(S[o.status].desc) : ""}</small>` : ""}
          ${a ? `<span class="c-order__cta">${icon(a.icon)}${esc(a.label)}${icon("arrow")}</span>` : ""}
        </div>
      </a>`;
    };
    return `
      ${pageHead("My orders", needs.length ? `${needs.length} order${needs.length > 1 ? "s need" : " needs"} your attention.` : "Track design, payment, production and installation.", `<a class="btn btn--ink btn--sm" href="order.html">${icon("plus")}New order</a>`)}
      ${needs.length ? `<div class="attention">${needs.map((o) => { const a = actionsFor(o, "customer").find((x) => x.tone === "primary"); return `<a class="attention__item" href="${href("order", o.id)}">${icon(a.icon)}<span><b>${esc(a.label)}</b><small>${o.id} · ${prod(o).name}</small></span>${icon("chevron-right")}</a>`; }).join("")}</div>` : ""}
      <h3 class="list-title">Active <span>${active.length}</span></h3>
      <div class="c-orders">${active.map(card).join("") || `<div class="empty card">${icon("bag")}<b>No active orders</b><a class="btn btn--ink btn--sm" href="order.html">Start an order</a></div>`}</div>
      ${past.length ? `<h3 class="list-title">Past orders <span>${past.length}</span></h3><div class="c-orders">${past.map(card).join("")}</div>` : ""}`;
  }

  function pageNotifications() {
    if (state.role === "customer") {
      const list = FH.notifications();
      const unread = list.filter((n) => !n.read);
      return `
        ${pageHead("Notifications", `${unread.length} unread`, unread.length ? `<button class="btn btn--soft btn--sm" data-mark-read>${icon("check")}Mark all read</button>` : "")}
        <div class="notif-list card">${list.slice(0, 40).map((n) => `
          <a class="notif ${n.read ? "" : "is-unread"}" href="${href("order", n.orderId)}" data-read="${n.id}">
            <span class="notif__ic notif__ic--${S[n.status].tone}">${icon(notifIcon(n.status))}</span>
            <span class="notif__txt"><b>${esc(n.title)}</b><small>${esc(n.body)}</small><em>${n.orderId} · ${ago(n.at)}</em></span>
            <span class="notif__ch">${icon("message")}SMS</span>
          </a>`).join("") || `<div class="empty">${icon("bell")}<b>No notifications</b></div>`}</div>`;
    }
    // staff inbox: orders waiting on this role + recent activity on them
    const mine = FH.orders.filter((o) => ownerOf(o) === state.role || (state.role === "admin" && ownerOf(o) === "seller"));
    const feed = FH.orders.flatMap((o) => o.history.map((h) => ({ ...h, o }))).filter((h) => h.role !== state.role).sort((a, b) => b.at.localeCompare(a.at)).slice(0, 25);
    return `
      ${pageHead("Inbox", `${mine.length} orders are waiting on you.`)}
      <div class="dash-grid">
        <section class="card"><div class="card__head"><h3>Waiting on you</h3></div>
          <div class="action-list">${mine.slice(0, 12).map((o) => { const a = actionsFor(o, state.role).find((x) => x.tone === "primary"); return `<a class="action-row" href="${href("order", o.id)}">${thumb(o)}<span><b>${o.id} · ${esc(o.customer.name)}</b><small>${badge(o.status)}</small></span><em>${a ? esc(a.label) : "Open"} ${icon("chevron-right")}</em></a>`; }).join("") || `<div class="empty">${icon("check-circle")}<b>All caught up</b></div>`}</div>
        </section>
        <section class="card"><div class="card__head"><h3>Recent activity</h3></div>
          <ul class="feed">${feed.map((h) => `<li><span class="avatar avatar--sm">${initials(h.by)}</span><span><b>${esc(h.by)}</b> ${h.event ? esc(h.note) : `moved <a class="fh-link" href="${href("order", h.o.id)}">${h.o.id}</a> to ${badge(h.status)}`}<small>${ago(h.at)}</small></span></li>`).join("")}</ul>
        </section>
      </div>`;
  }
  function notifIcon(st) {
    if (st.includes("design")) return "layers";
    if (st.includes("pay") || st.includes("paid") || st.includes("balance")) return "wallet";
    if (st.includes("manufactur")) return "factory";
    if (st.includes("install")) return "tool";
    if (st.includes("measure")) return "ruler";
    return "bell";
  }

  function pageProfile() {
    const me = FH.PEOPLE_ME || { name: "Hana Tesfaye", phone: "+251 911 234 567", email: "hana.t@example.com" };
    const prefs = FH.store.get("fh.prefs.v1", { sms: true, telegram: true, email: false });
    return `
      ${pageHead("Profile", "Your details, addresses and notification settings.")}
      <div class="dash-grid">
        <section class="card"><div class="card__head"><h3>Personal details</h3><button class="link-btn" data-edit-profile>${icon("pencil")}Edit</button></div>
          <div class="card__body"><div class="profile-head"><span class="avatar">${initials(me.name)}</span><span><b>${esc(me.name)}</b><small>Customer since 2025</small></span></div>
          <div class="kv"><span>Phone</span><b>${esc(me.phone)}</b></div><div class="kv"><span>Email</span><b>${esc(me.email)}</b></div><div class="kv"><span>Language</span><b>English · አማርኛ</b></div></div>
        </section>
        <section class="card"><div class="card__head"><h3>Saved addresses</h3><button class="link-btn" data-add-address>${icon("plus")}Add</button></div>
          <div class="card__body addr-list">
            <div class="addr"><span class="addr__ic">${icon("home")}</span><span><b>Home <em class="pill-note">Default</em></b><small>Bole, Addis Ababa — Near Edna Mall, Atlas area</small></span></div>
            <div class="addr"><span class="addr__ic">${icon("tool")}</span><span><b>Site — new house</b><small>Ayat, Addis Ababa — Zone 5, behind the school</small></span></div>
          </div>
        </section>
        <section class="card dash-grid__wide"><div class="card__head"><h3>Notification preferences</h3></div>
          <div class="card__body pref-list">
            ${[["sms", "SMS", "Order, design, payment and installation updates"], ["telegram", "Telegram", "Same updates in Telegram"], ["email", "Email", "Receipts and order summaries"]].map(([k, t, s]) => `<label class="toggle-row"><span><b>${t}</b><small>${s}</small></span><input type="checkbox" class="switch" data-pref="${k}" ${prefs[k] ? "checked" : ""}></label>`).join("")}
          </div>
        </section>
      </div>`;
  }

  /* ---------------------------------------------------------------- order detail */

  function pageOrder() {
    const o = FH.get(state.id);
    if (!o) return `<div class="empty card">${icon("search")}<b>Order not found</b><a class="btn btn--soft btn--sm" href="${href(NAV[state.role][0][0])}">Back</a></div>`;
    if (state.role === "customer") return customerOrder(o);
    const acts = actionsFor(o, state.role);
    const primary = acts.filter((a) => a.tone === "primary");
    const secondary = acts.filter((a) => a.tone !== "primary");
    const owner = ownerOf(o);
    const stg = S[o.status].stage;
    const showMfg = S[o.status].stage >= 4 || ["returned_for_revision"].includes(o.status) || ["workshop"].includes(state.role);
    const showInstall = INSTALL_SET.includes(o.status) || state.role === "installer";
    return `
      <div class="od-head">
        <div class="od-head__main">
          <div class="od-head__row"><h2>${o.id}</h2>${badge(o.status)}${payBadge(o)}${typeChip(o)}${o.priority === "high" ? `<span class="prio prio--high">High priority</span>` : ""}</div>
          <p>${prod(o).name} ×${o.spec.qty} for <b>${esc(o.customer.name)}</b> · placed ${date(o.createdAt, true)}${owner ? ` · waiting on <span class="owner owner--${owner}">${FH.ROLE[owner].name}</span>` : ""}</p>
        </div>
      </div>
      ${stageBar(stg, o.status)}
      <div class="od">
        <div class="od__main">
          ${acts.length ? `<section class="next card ${primary.length ? "" : "next--idle"}">
            <div class="next__txt"><small>${primary.length ? "Next step" : "No action needed from you"}</small><b>${primary[0] ? esc(primary[0].hint || primary[0].label) : esc(S[o.status].desc)}</b></div>
            <div class="next__btns">${primary.map((a) => `<button class="btn btn--ink" data-act="${a.id}" data-id="${o.id}">${icon(a.icon)}${esc(a.label)}</button>`).join("")}${secondary.filter((a) => a.tone !== "danger").slice(0, 3).map((a) => `<button class="btn btn--soft" data-act="${a.id}" data-id="${o.id}">${icon(a.icon)}${esc(a.label)}</button>`).join("")}${secondary.filter((a) => a.tone === "danger").map((a) => `<button class="btn btn--danger-soft" data-act="${a.id}" data-id="${o.id}">${icon(a.icon)}${esc(a.label)}</button>`).join("")}</div>
          </section>` : ""}
          ${specCard(o)}
          ${o.designs.length || o.type === "custom" ? designCard(o) : ""}
          ${o.measurement?.requested ? measureCard(o) : ""}
          ${showMfg ? mfgCard(o) : ""}
          ${showInstall ? installCard(o) : ""}
          ${timelineCard(o)}
        </div>
        <aside class="od__side">
          ${customerCard(o)}
          ${state.role !== "workshop" ? paymentCard(o) : ""}
          ${o.followups.length || state.role === "sales" ? followCard(o) : ""}
          ${notesCard(o)}
        </aside>
      </div>
      ${acts.length ? `<div class="od-bar">${primary[0] ? `<button class="btn btn--ink" data-act="${primary[0].id}" data-id="${o.id}">${icon(primary[0].icon)}${esc(primary[0].label)}</button>` : `<span class="od-bar__idle">${esc(S[o.status].desc)}</span>`}${acts.length > 1 ? `<button class="btn btn--soft btn--icon" data-more="${o.id}" aria-label="More actions">${icon("more")}</button>` : ""}</div>` : ""}`;
  }

  function stageBar(stg, status) {
    if (status === "cancelled") return `<div class="stagebar stagebar--x">${icon("x-circle")}This order was cancelled.</div>`;
    return `<ol class="stagebar">${FH.STAGES.map((s, i) => `<li class="${i < stg ? "is-done" : i === stg ? "is-now" : ""}"><span>${i < stg ? icon("check") : i + 1}</span><b>${s}</b></li>`).join("")}</ol>`;
  }

  function specCard(o) {
    const s = o.spec;
    const p = prod(o);
    const row = (k, v) => `<div class="kv"><span>${k}</span><b>${v}</b></div>`;
    return `<section class="card">
      <div class="card__head"><h3>Order details</h3>${actionsFor(o, state.role).some((a) => a.id === "editOrder") ? `<button class="link-btn" data-act="editOrder" data-id="${o.id}">${icon("pencil")}Edit</button>` : ""}</div>
      <div class="spec">
        <div class="spec__img" data-view="photo">
          <img class="spec__photo" src="assets/doors/${photoOf(o).slug}.jpg" alt="${esc(photoOf(o).name)} door" loading="lazy">
          <div class="spec__config">${doorSvg({ template: s.template, color: s.color, opening: s.opening, key: s.key, keyType: s.keyType, glass: s.glass, dims: { w: s.width, h: (s.height / 100).toFixed(2) + " m" } })}</div>
          <div class="spec__switch" role="group" aria-label="Picture"><button type="button" class="is-active" data-spec-view="photo" aria-pressed="true">Photo</button><button type="button" data-spec-view="config" aria-pressed="false">Configured</button></div>
        </div>
        <div class="spec__kv">
          ${row("Category", esc(o.category))}
          ${row("Order type", o.type === "custom" ? "Custom design" : s.mode === "as-is" ? "Standard · as shown" : "Standard · predefined")}
          ${row("Design / template", FH.BY_SLUG[s.template].name + (s.template !== s.product ? ` (on ${p.name})` : ""))}
          ${row("Measurements", `${s.width} × ${s.height} cm · ${s.thickness} mm`)}
          ${row("Color", `<i class="dot" style="--c:${FH.COLOR[s.color].s1}"></i>${FH.COLOR[s.color].name}`)}
          ${row("Opening", s.opening === "left" ? "Left hand" : "Right hand")}
          ${row("Key", s.key === "with" ? FH.KEY[s.keyType].name : "Without key")}
          ${row("Quality", FH.QUALITY[s.quality].name)}
          ${row("Custom glass", s.glass ? "Requested" : "No")}
          ${row("Quantity", s.qty)}
          ${o.refs ? row("Reference photos", `<span class="refs">${Array.from({ length: Math.min(o.refs, 4) }, (_, i) => `<i style="--h:${(i * 47 + 20) % 360}"></i>`).join("")}${o.refs > 4 ? `<em>+${o.refs - 4}</em>` : ""}</span>`) : ""}
        </div>
      </div>
      ${o.comments ? `<div class="comment">${icon("message")}<p><b>Customer comments</b>${esc(o.comments)}</p></div>` : ""}
    </section>`;
  }

  function designCard(o) {
    const can = actionsFor(o, state.role).find((a) => a.id === "uploadDesign");
    return `<section class="card">
      <div class="card__head"><h3>Designs <span class="muted">${o.designs.length} version${o.designs.length === 1 ? "" : "s"}</span></h3>${can ? `<button class="btn btn--ink btn--sm" data-act="uploadDesign" data-id="${o.id}">${icon("upload")}${esc(can.label)}</button>` : ""}</div>
      <div class="card__body">${o.designs.length ? `<div class="designs">${[...o.designs].reverse().map((d) => `
        <article class="design design--${d.status}">
          <div class="design__img">${doorSvg({ template: d.template, color: d.color, opening: o.spec.opening, key: o.spec.key, keyType: o.spec.keyType, glass: o.spec.glass })}<span class="design__v">v${d.v}</span></div>
          <div class="design__txt">
            <span class="badge-s badge-s--${d.status === "approved" ? "success" : d.status === "rejected" ? "danger" : "warn"}"><i></i>${d.status === "approved" ? "Approved" : d.status === "rejected" ? "Changes requested" : "Waiting for customer"}</span>
            <small>${date(d.at, true)} · ${esc(d.note)}</small>
            ${d.comment ? `<p class="design__c">${icon("message")}<span>${esc(d.comment)}</span></p>` : ""}
          </div>
        </article>`).join("")}</div>` : `<div class="empty">${icon("layers")}<b>No design uploaded yet</b><span>Custom order — prepare it from the company templates.</span></div>`}</div>
    </section>`;
  }

  function measureCard(o) {
    const m = o.measurement;
    return `<section class="card"><div class="card__head"><h3>Measurement visit</h3>${m.done ? `<span class="badge-s badge-s--success"><i></i>Measured</span>` : `<span class="badge-s badge-s--warn"><i></i>Pending</span>`}</div>
      <div class="card__body">
        <div class="kv"><span>Date</span><b>${m.date ? date(m.date) + (m.slot ? " · " + esc(m.slot) : "") : "To be arranged"}</b></div>
        <div class="kv"><span>Designer</span><b>${esc(m.by || "Not assigned")}</b></div>
        <div class="kv"><span>Location</span><b>${esc(loc(o).city)}</b></div>
        <div class="kv"><span>Transport fee</span><b>${m.fee ? money(m.fee) + " · paid by customer" : "Free (Addis Ababa)"}</b></div>
      </div></section>`;
  }

  function mfgCard(o) {
    const st = o.status;
    const label = st === "manufacturing_pending" ? "Waiting to start" : st === "manufacturing_in_progress" ? "In production" : o.mfg.progress >= 100 ? "Completed" : "Not started";
    return `<section class="card"><div class="card__head"><h3>Manufacturing</h3><span class="muted">${label}</span></div>
      <div class="card__body">
        <div class="prog"><div class="pay-bar pay-bar--accent"><i style="width:${o.mfg.progress}%"></i></div><b>${o.mfg.progress}%</b></div>
        ${o.mfg.log.length ? `<ul class="mlog">${[...o.mfg.log].reverse().map((l) => `<li><b>${l.pct}%</b><span>${esc(l.note)}</span><small>${date(l.at, true)}</small></li>`).join("")}</ul>` : ""}
      </div></section>`;
  }

  function installCard(o) {
    const i = o.install;
    return `<section class="card"><div class="card__head"><h3>Installation</h3>${o.installer ? `<span class="muted">${esc(o.installer)}</span>` : ""}</div>
      <div class="card__body">
        <div class="kv"><span>Date</span><b>${i.date ? date(i.date) + " · " + esc(i.slot || "") : "Not scheduled"}</b></div>
        ${i.arrivedAt ? `<div class="kv"><span>Arrived</span><b>${date(i.arrivedAt, true)}</b></div>` : ""}
        ${i.photos ? `<div class="kv"><span>Photos</span><b><span class="refs">${Array.from({ length: Math.min(i.photos, 4) }, (_, n) => `<i style="--h:${(n * 61 + 190) % 360}"></i>`).join("")}</span></b></div>` : ""}
        ${i.notes ? `<p class="comment comment--plain">${esc(i.notes)}</p>` : ""}
        <div class="kv"><span>Instructions</span><b>${o.spec.qty > 1 ? `${o.spec.qty} doors — ` : ""}${o.spec.opening === "left" ? "left" : "right"}-hand, ${o.spec.thickness} mm frame${o.spec.key === "with" ? ", fit " + FH.KEY[o.spec.keyType].name.toLowerCase() : ""}</b></div>
      </div></section>`;
  }

  function timelineCard(o) {
    const items = [...o.history].reverse();
    return `<section class="card"><div class="card__head"><h3>Activity</h3><span class="muted">${o.history.length} events</span></div>
      <ol class="timeline">${items.map((h, i) => `
        <li class="${h.event ? "is-event" : ""} ${i === 0 ? "is-latest" : ""}">
          <span class="timeline__dot timeline__dot--${S[h.status].tone}"></span>
          <div><div class="timeline__top">${h.event ? `<b>${esc(h.note)}</b>` : badge(h.status)}<small>${date(h.at, true)}</small></div>
          <small>${esc(h.by)} · ${FH.ROLE[h.role]?.name || h.role}</small>
          ${!h.event && h.note ? `<p>${esc(h.note)}</p>` : ""}</div>
        </li>`).join("")}</ol></section>`;
  }

  function customerCard(o) {
    const c = o.customer;
    const l = loc(o);
    const phone = c.phone.replace(/\s/g, "");
    return `<section class="card"><div class="card__head"><h3>Customer</h3></div>
      <div class="card__body">
        <div class="cust"><span class="avatar">${initials(c.name)}</span><span><b>${esc(c.name)}</b><small>${esc(c.phone)}${c.email ? " · " + esc(c.email) : ""}</small></span></div>
        <div class="cust-acts">
          <a class="btn btn--soft btn--sm" href="tel:${esc(phone)}">${icon("phone")}Call</a>
          <a class="btn btn--soft btn--sm" href="sms:${esc(phone)}">${icon("message")}SMS</a>
          <a class="btn btn--soft btn--sm" href="https://t.me/+${esc(phone.replace(/\D/g, ""))}" target="_blank" rel="noopener">${icon("telegram")}Telegram</a>
        </div>
        <div class="addr"><span class="addr__ic">${icon("home")}</span><span><b>Customer address</b><small>${esc(c.city === "Addis Ababa" ? c.subcity + ", " : "")}${esc(c.city)} — ${esc(c.landmark)}</small></span></div>
        <div class="addr"><span class="addr__ic">${icon("pin")}</span><span><b>Order location</b><small>${o.location.same ? "Same as customer address" : `${esc(l.city === "Addis Ababa" ? l.subcity + ", " : "")}${esc(l.city)} — ${esc(l.landmark)}`}</small></span></div>
        <a class="mini-map" ${l.pin ? `href="https://www.google.com/maps/dir/?api=1&destination=${l.pin[0]},${l.pin[1]}" target="_blank" rel="noopener"` : ""}>
          <svg viewBox="0 0 300 120" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="300" height="120" fill="#e7eef8"/><path d="M0 84 C70 70 120 104 300 66" stroke="#fff" stroke-width="10" fill="none"/><path d="M90 0 L110 120 M210 0 L190 120 M0 36 H300" stroke="#fff" stroke-width="6"/><rect x="230" y="78" width="50" height="30" rx="6" fill="#cfe3cf"/></svg>
          <span class="mini-map__pin">${icon("pin")}</span>
          <span class="mini-map__cta">${icon("nav")}${l.pin ? "Navigate" : "No pin"}</span>
        </a>
        ${!isAddis(o) ? `<p class="t-warn small-note">${icon("truck")}Outside Addis Ababa — transport costs apply.</p>` : ""}
      </div></section>`;
  }

  function paymentCard(o) {
    const total = FH.totalDue(o), paid = FH.paid(o), pend = FH.pendingPaid(o);
    const st = { pending: "warn", completed: "success", failed: "danger" };
    const p = o.pricing;
    const showOpts = (state.role === "seller" || state.role === "admin");
    return `<section class="card"><div class="card__head"><h3>Payment</h3>${payBadge(o)}</div>
      <div class="card__body">
        <div class="pay-sum">
          <div class="kv"><span>Initial estimate</span><b>${money(p.initial)}</b></div>
          ${p.prepared != null ? `<div class="kv"><span>Initial payment (seller)</span><b>${money(p.prepared)}</b></div>` : ""}
          ${p.final != null ? `<div class="kv"><span>Final amount (designer)</span><b>${money(p.final)} ${p.final !== (p.prepared ?? p.initial) ? `<em class="${p.final > (p.prepared ?? p.initial) ? "t-bad" : "t-ok"}">${p.final > (p.prepared ?? p.initial) ? "+" : "−"}${money(Math.abs(p.final - (p.prepared ?? p.initial)))}</em>` : ""}</b></div>` : ""}
        </div>
        <div class="pay-big"><div><small>Paid</small><b>${money(paid)}</b></div><div><small>Remaining</small><b class="${total - paid > 0 ? "t-bad" : "t-ok"}">${money(Math.max(0, total - paid))}</b></div></div>
        <div class="pay-bar"><i style="width:${Math.min(100, (paid / total) * 100)}%"></i>${pend ? `<i class="is-pend" style="width:${Math.min(100, (pend / total) * 100)}%"></i>` : ""}</div>
        ${o.payments.length ? `<ul class="tx-mini">${[...o.payments].reverse().map((t) => `<li><span class="tx-mini__dot tx-mini__dot--${st[t.status]}"></span><span><b>${money(t.amount)}</b><small>${esc(t.method)} · ${date(t.at, true)} · ${t.id}</small></span><em class="t-${st[t.status]}">${t.status}</em></li>`).join("")}</ul>` : `<p class="muted small-note">No transactions yet.</p>`}
        ${showOpts && hasPending(o) ? `<button class="btn btn--ink btn--sm btn--full" data-act="processPayment" data-id="${o.id}">${icon("shield")}Verify ${money(pend)} with OTP</button>` : ""}
        <details class="pb-details"><summary>Price breakdown</summary>${priceBreak(o)}</details>
      </div></section>`;
  }

  function priceBreak(o) {
    const q = o.pricing.breakdown || FH.price({ ...o.spec, city: loc(o).city });
    const rows = [["Base (size-adjusted)", q.base], ["Quality", q.qualityAdd], ["Color", q.colorAdd], ["Thickness", q.thickAdd], ["Key", q.keyAdd], ["Glass", q.glassAdd]].filter((r) => r[1]);
    return `<div class="price-break">${rows.map(([l, v]) => `<div class="pb-row"><span>${l}</span><b>${money(v)}</b></div>`).join("")}<div class="pb-row pb-row--sub"><span>Per unit × ${q.qty}</span><b>${money(q.subtotal)}</b></div>${q.customFee ? `<div class="pb-row"><span>Custom design</span><b>${money(q.customFee)}</b></div>` : ""}${q.visit ? `<div class="pb-row"><span>Visit transport</span><b>${money(q.visit)}</b></div>` : ""}<div class="pb-row"><span>Transport <small>${esc(q.transportNote)}</small></span><b>${q.transport ? money(q.transport) : "Free"}</b></div><div class="pb-total"><span>Estimate</span><b>${money(q.total)}</b></div></div>`;
  }

  function followCard(o) {
    return `<section class="card"><div class="card__head"><h3>Follow-ups</h3>${state.role === "sales" ? `<button class="link-btn" data-act="followup" data-id="${o.id}">${icon("plus")}Add</button>` : ""}</div>
      <div class="card__body">${o.followups.length ? `<ul class="tx-mini">${o.followups.map((f) => `<li><span class="tx-mini__dot"></span><span><b>${esc(f.channel)}</b><small>${esc(f.note)}</small><small>${esc(f.by)} · ${ago(f.at)}</small></span></li>`).join("")}</ul>` : `<p class="muted small-note">No follow-ups yet.</p>`}</div></section>`;
  }

  function notesCard(o) {
    if (state.role === "customer") return "";
    return `<section class="card"><div class="card__head"><h3>Internal notes</h3></div>
      <div class="card__body">
        ${o.notes.map((n) => `<div class="note"><span class="avatar avatar--sm">${initials(n.by)}</span><span><b>${esc(n.by)}</b> <small>${ago(n.at)}</small><p>${esc(n.text)}</p></span></div>`).join("")}
        <form class="note-form" data-note="${o.id}"><input name="t" placeholder="Add a note for the team…" aria-label="Add a note"><button class="btn btn--ink btn--sm btn--icon" aria-label="Add note">${icon("send")}</button></form>
      </div></section>`;
  }

  /* ---------------------------------------------------------------- customer order view */

  function customerOrder(o) {
    const stg = S[o.status].stage;
    const acts = actionsFor(o, "customer");
    const primary = acts.filter((a) => a.tone === "primary");
    const latestDesign = o.designs[o.designs.length - 1];
    const custTimeline = [...o.history].filter((h) => !h.event || h.role === "customer").reverse();
    let focus = "";
    if (o.status === "customer_design_review" && latestDesign) {
      focus = `<section class="card focus">
        <div class="focus__img">${doorSvg({ template: latestDesign.template, color: latestDesign.color, opening: o.spec.opening, key: o.spec.key, keyType: o.spec.keyType, glass: o.spec.glass })}<span class="design__v">v${latestDesign.v}</span></div>
        <div class="focus__txt"><small>Design ready for your review</small><h3>Do you like this design?</h3><p>${esc(latestDesign.note)} — ${esc(FH.ROLE.designer.person)}</p>
          ${o.designs.length > 1 ? `<p class="muted">Previous version: “${esc(o.designs[o.designs.length - 2].comment)}”</p>` : ""}
          <div class="focus__btns"><button class="btn btn--success" data-act="approveDesign" data-id="${o.id}">${icon("check")}Approve design</button><button class="btn btn--soft" data-act="rejectDesign" data-id="${o.id}">${icon("pencil")}Request changes</button></div></div>
      </section>`;
    } else if (o.status === "customer_payment_confirmation") {
      const prev = o.pricing.prepared ?? o.pricing.initial;
      focus = `<section class="card focus focus--pay">
        <div class="focus__txt"><small>Final amount ready</small><h3>${money(o.pricing.final)}</h3><p>Your designer confirmed the final design, measurements and specifications.${o.pricing.final !== prev ? ` The amount changed from <b>${money(prev)}</b>.` : ""}</p>
          <div class="focus__btns"><button class="btn btn--success" data-act="acceptAmount" data-id="${o.id}">${icon("check")}Confirm amount</button><button class="btn btn--soft" data-act="rejectAmount" data-id="${o.id}">${icon("close")}Reject with comment</button></div></div>
        <div class="focus__price">${priceBreak(o)}</div>
      </section>`;
    } else if (primary.length) {
      focus = `<section class="next card"><div class="next__txt"><small>Your next step</small><b>${esc(primary[0].label)}</b></div><div class="next__btns">${primary.map((a) => `<button class="btn btn--ink" data-act="${a.id}" data-id="${o.id}">${icon(a.icon)}${esc(a.label)}</button>`).join("")}</div></section>`;
    } else if (!["order_completed", "cancelled"].includes(o.status)) {
      focus = `<section class="next next--idle card"><div class="next__txt"><small>What's happening</small><b>${esc(S[o.status].desc)}</b></div><div class="next__btns"><button class="btn btn--soft" data-act="contactSeller" data-id="${o.id}">${icon("message")}Contact seller</button></div></section>`;
    }
    return `
      <div class="od-head"><div class="od-head__main"><div class="od-head__row"><h2>${prod(o).name}${o.spec.qty > 1 ? " ×" + o.spec.qty : ""}</h2>${badge(o.status)}</div><p>Order <b>${o.id}</b> · placed ${date(o.createdAt)}</p></div></div>
      ${stageBar(stg, o.status)}
      ${focus}
      <div class="od">
        <div class="od__main">
          ${specCard(o)}
          ${o.designs.length ? designCard(o) : ""}
          ${INSTALL_SET.includes(o.status) && o.install.date ? `<section class="card"><div class="card__head"><h3>Installation</h3></div><div class="card__body"><div class="kv"><span>Date</span><b>${date(o.install.date)} · ${esc(o.install.slot || "")}</b></div><div class="kv"><span>Installer</span><b>${esc(o.installer || FH.ROLE.installer.person)}</b></div></div></section>` : ""}
          <section class="card"><div class="card__head"><h3>Order history</h3></div>
            <ol class="timeline">${custTimeline.map((h, i) => `<li class="${i === 0 ? "is-latest" : ""}"><span class="timeline__dot timeline__dot--${S[h.status].tone}"></span><div><div class="timeline__top">${h.event ? `<b>${esc(h.note)}</b>` : `<b>${esc(S[h.status].label)}</b>`}<small>${date(h.at, true)}</small></div>${!h.event ? `<small>${esc(S[h.status].desc)}</small>` : ""}</div></li>`).join("")}</ol>
          </section>
        </div>
        <aside class="od__side">${paymentCard(o)}
          <section class="card"><div class="card__head"><h3>Need help?</h3></div><div class="card__body"><p class="muted small-note">Your seller is ${esc(FH.ROLE.seller.person)}.</p><button class="btn btn--soft btn--sm btn--full" data-act="contactSeller" data-id="${o.id}">${icon("message")}Contact seller</button></div></section>
        </aside>
      </div>
      ${primary.length && !["customer_design_review", "customer_payment_confirmation"].includes(o.status) ? `<div class="od-bar"><button class="btn btn--ink" data-act="${primary[0].id}" data-id="${o.id}">${icon(primary[0].icon)}${esc(primary[0].label)}</button>${acts.length > 1 ? `<button class="btn btn--soft btn--icon" data-more="${o.id}" aria-label="More actions">${icon("more")}</button>` : ""}</div>` : ""}`;
  }

  /* ---------------------------------------------------------------- admin pages */

  function pageAdminDashboard() {
    const all = FH.orders;
    const collected = all.reduce((s, o) => s + FH.paid(o), 0);
    const outstanding = all.filter((o) => o.status !== "cancelled" && FH.paid(o) > 0).reduce((s, o) => s + FH.balance(o), 0);
    const live = all.filter((o) => !["order_completed", "cancelled"].includes(o.status));
    const avg = all.reduce((s, o) => s + FH.totalDue(o), 0) / all.length;
    const byProd = FH.PRODUCTS.map((p) => [p.name, all.filter((o) => o.spec.product === p.slug).length, all.filter((o) => o.spec.product === p.slug).reduce((s, o) => s + FH.paid(o), 0)]).sort((a, b) => b[2] - a[2]);
    const maxP = Math.max(...byProd.map((p) => p[2]), 1);
    const byStatus = FH.STATUSES.map((s) => [s, all.filter((o) => o.status === s.id).length]).filter((x) => x[1]);
    return `
      ${pageHead("Overview", "System-wide orders, sales and payments.", `<a class="btn btn--soft btn--sm" href="${href("reports")}">${icon("chart")}Reports</a>`)}
      <div class="kpis">
        ${kpi("Collected", money(collected), "All time", "wallet", "ok")}
        ${kpi("Outstanding", money(outstanding), "Partially paid", "alert", "bad")}
        ${kpi("Active orders", live.length, `${all.length} total`, "list", "accent")}
        ${kpi("Avg. order value", money(avg), "", "receipt")}
      </div>
      <div class="dash-grid">
        <section class="card"><div class="card__head"><h3>Orders by status</h3></div><div class="card__body status-cloud">${byStatus.map(([s, n]) => `<span class="badge-s badge-s--${s.tone}"><i></i>${esc(s.label)} <b>${n}</b></span>`).join("")}</div></section>
        <section class="card"><div class="card__head"><h3>Product performance</h3><span class="muted">Collected</span></div><div class="card__body"><div class="bars">${byProd.map(([n, c, v]) => `<div class="bar-row"><span>${n} <small>${c} orders</small></span><div class="bar bar--info"><i style="width:${(v / maxP) * 100}%"></i></div><b>${(v / 1e6).toFixed(1)}M</b></div>`).join("")}</div></div></section>
        <section class="card dash-grid__wide"><div class="card__head"><h3>Latest activity</h3><a class="link-btn" href="${href("audit")}">Audit log ${icon("arrow")}</a></div>${auditTable(12)}</section>
      </div>`;
  }

  function auditTable(limit = 100) {
    const rows = FH.orders.flatMap((o) => o.history.map((h) => ({ ...h, o }))).sort((a, b) => b.at.localeCompare(a.at)).filter((h) => !state.q || (h.o.id + h.by + h.note + S[h.status].label).toLowerCase().includes(state.q.toLowerCase())).slice(0, limit);
    return `<div class="tx-wrap"><table class="tx-table"><thead><tr><th>When</th><th>Who</th><th>Order</th><th>Change</th></tr></thead><tbody>${rows.map((h) => `<tr><td><small>${date(h.at, true)}</small></td><td><b>${esc(h.by)}</b><small>${FH.ROLE[h.role]?.name || h.role}</small></td><td><a class="fh-link" href="${href("order", h.o.id)}">${h.o.id}</a></td><td>${h.event ? esc(h.note) : `Status → ${badge(h.status)}${h.note ? `<small>${esc(h.note)}</small>` : ""}`}</td></tr>`).join("")}</tbody></table></div>`;
  }

  function pageProducts() {
    const t = FH.admin.templates;
    return `
      ${pageHead("Products & templates", "Manage categories, products and predefined design templates. Disabled templates are hidden from the configurator.", `<button class="btn btn--ink btn--sm" data-admin="addProduct">${icon("plus")}Add product</button>`)}
      <div class="prod-admin">${FH.PRODUCTS.map((p) => { const x = t.find((y) => y.slug === p.slug) || { enabled: true, uses: 0 }; return `
        <article class="pa card ${x.enabled ? "" : "is-off"}">
          <img src="assets/doors/${p.slug}.jpg" alt="" loading="lazy">
          <div class="pa__body"><b>${p.name}</b><small>${esc(p.category)} · base ${money(p.price)}</small><small>${x.uses} orders used this template</small></div>
          <label class="pa__toggle"><input type="checkbox" class="switch" data-tpl="${p.slug}" ${x.enabled ? "checked" : ""}><span>${x.enabled ? "Enabled" : "Disabled"}</span></label>
          <button class="btn btn--soft btn--sm" data-admin="editProduct" data-slug="${p.slug}">${icon("pencil")}Edit</button>
        </article>`; }).join("")}</div>`;
  }

  function pageConfig() {
    const R = FH.RULES;
    return `
      ${pageHead("Configuration", "Options generated into the customer configurator.")}
      <div class="dash-grid">
        <section class="card"><div class="card__head"><h3>Colors</h3><button class="link-btn" data-admin="addColor">${icon("plus")}Add</button></div><div class="card__body cfg-list">${FH.COLORS.map((c) => `<div class="cfg-row"><span class="swatch__chip" style="--s1:${c.s1};--s2:${c.s2}"></span><span><b>${c.name}</b><small>${c.add ? "+" + money(c.add) : "Included"}</small></span><label class="pa__toggle"><input type="checkbox" class="switch" data-color-av="${c.id}" ${c.unavailable ? "" : "checked"}><span>${c.unavailable ? "Unavailable" : "Available"}</span></label></div>`).join("")}</div></section>
        <section class="card"><div class="card__head"><h3>Key options</h3></div><div class="card__body cfg-list">${FH.KEY_TYPES.map((k) => `<div class="cfg-row"><span class="opt-ic">${icon("key")}</span><span><b>${k.name}</b><small>${k.add ? "+" + money(k.add) : "Included"}</small></span><span class="badge-s badge-s--success"><i></i>Active</span></div>`).join("")}</div></section>
        <section class="card"><div class="card__head"><h3>Dimensions & rules</h3></div><div class="card__body">
          <div class="kv"><span>Height</span><b>${R.minHeight}–${R.maxHeight} cm (max 2.16 m)</b></div>
          <div class="kv"><span>Width</span><b>${R.minWidth}–${R.maxWidth} cm</b></div>
          <div class="kv"><span>Thickness</span><b>${FH.THICKNESS.join(" / ")} mm</b></div>
          <div class="kv"><span>Custom photos</span><b>1–${R.maxPhotos} per order</b></div>
          <div class="kv"><span>Quantity</span><b>Starts at 1</b></div>
          <div class="kv"><span>Custom glass</span><b>On request · seller confirms</b></div>
        </div></section>
        <section class="card"><div class="card__head"><h3>Quality levels</h3></div><div class="card__body cfg-list">${FH.QUALITIES.map((q) => `<div class="cfg-row"><span class="opt-ic">${icon("star")}</span><span><b>${q.name}</b><small>${q.note}</small></span><b>${q.factor > 1 ? "+" + Math.round((q.factor - 1) * 100) + "%" : "Base"}</b></div>`).join("")}</div></section>
      </div>`;
  }

  function pagePricing() {
    const R = FH.RULES;
    return `
      ${pageHead("Pricing", "Base prices and adjustments used for live price calculation.", `<button class="btn btn--ink btn--sm" data-admin="savePricing">${icon("check")}Save changes</button>`)}
      <div class="dash-grid">
        <section class="card"><div class="card__head"><h3>Base prices</h3></div><div class="card__body">${FH.PRODUCTS.map((p) => `<label class="price-in"><span><b>${p.name}</b><small>${p.w}×${p.h} cm reference</small></span><span class="fh-input-affix"><span>ETB</span><input data-money value="${p.price.toLocaleString("en-US")}" aria-label="${p.name} base price"></span></label>`).join("")}</div></section>
        <section class="card"><div class="card__head"><h3>Transport & fees</h3></div><div class="card__body">
          <div class="kv"><span>Free transport</span><b>Quantity more than ${R.freeTransportOver}</b></div>
          <div class="kv"><span>Addis Ababa delivery (1–5)</span><b>${money(R.transportAddis)}</b></div>
          <div class="kv"><span>Regional delivery (1–5)</span><b>${money(R.transportRegional)}</b></div>
          <div class="kv"><span>Measurement visit outside Addis</span><b>${money(R.visitFeeOutside)} · customer pays</b></div>
          <div class="kv"><span>Custom design fee</span><b>${money(R.customDesignFee)}</b></div>
          <div class="kv"><span>Custom glass</span><b>${money(R.glassAdd)}</b></div>
          <div class="kv"><span>Size adjustment</span><b>By area vs reference (min ×0.85)</b></div>
          <div class="kv"><span>Installation</span><b>Included</b></div>
        </div></section>
      </div>`;
  }

  function pageUsers() {
    return `
      ${pageHead("Users & roles", "Staff accounts and what each role can do.", `<button class="btn btn--ink btn--sm" data-admin="addUser">${icon("plus")}Add user</button>`)}
      <div class="card"><div class="tx-wrap"><table class="tx-table"><thead><tr><th>Name</th><th>Role</th><th>Phone</th><th>Status</th><th></th></tr></thead><tbody>
        ${FH.admin.users.map((u, i) => `<tr><td><div class="cust"><span class="avatar avatar--sm">${initials(u.name)}</span><b>${esc(u.name)}</b></div></td><td><span class="owner owner--${u.role}">${FH.ROLE[u.role]?.name || u.role}</span></td><td>${esc(u.phone)}</td><td><label class="pa__toggle"><input type="checkbox" class="switch" data-user="${i}" ${u.active ? "checked" : ""}><span>${u.active ? "Active" : "Disabled"}</span></label></td><td class="t-right"><button class="btn btn--ghost btn--sm btn--icon" aria-label="Edit">${icon("pencil")}</button></td></tr>`).join("")}
      </tbody></table></div></div>
      <h3 class="list-title">Role permissions</h3>
      <div class="card"><div class="tx-wrap"><table class="tx-table perm"><thead><tr><th>Permission</th>${["seller", "designer", "workshop", "installer", "sales", "admin"].map((r) => `<th>${FH.ROLE[r].name.split(" ")[0]}</th>`).join("")}</tr></thead><tbody>
        ${[["View all orders", "s,a"], ["Edit order specs", "s,d,a"], ["Prepare / update payment", "s,a"], ["Process payment (OTP)", "s,a"], ["Upload designs", "d,a"], ["Confirm final price", "d,a"], ["Update production", "w,a"], ["Installation updates", "i,a"], ["Collect balances", "l,s,a"], ["Manage products & pricing", "a"]].map(([p, r]) => `<tr><td>${p}</td>${["s", "d", "w", "i", "l", "a"].map((k) => `<td>${r.split(",").includes(k) ? `<span class="t-ok">${icon("check")}</span>` : `<span class="muted">—</span>`}</td>`).join("")}</tr>`).join("")}
      </tbody></table></div></div>`;
  }

  function pageSms() {
    return `
      ${pageHead("Notification templates", "SMS sent on order events. Telegram and email use the same text where connected.")}
      <div class="sms-list">${FH.admin.sms.map((s, i) => `
        <article class="sms card"><div class="sms__head"><b>${esc(s.event)}</b><label class="pa__toggle"><input type="checkbox" class="switch" data-sms="${i}" ${s.on ? "checked" : ""}><span>${s.on ? "On" : "Off"}</span></label></div>
        <textarea class="sms__txt" data-sms-text="${i}" rows="2" aria-label="${esc(s.event)} message">${esc(s.text)}</textarea>
        <small class="muted">Variables: {name} {id} {amount} {balance} {date} {slot} {link}</small></article>`).join("")}</div>
      <div class="card channel-card"><div class="card__head"><h3>Channels</h3></div><div class="card__body cfg-list">
        ${[["SMS gateway", "Ethio telecom bulk SMS", true], ["Telegram bot", "@porte_orders_bot", true], ["Email", "Not connected", false]].map(([n, s, on]) => `<div class="cfg-row"><span class="opt-ic">${icon(n === "Email" ? "mail" : n.includes("Telegram") ? "telegram" : "message")}</span><span><b>${n}</b><small>${s}</small></span><span class="badge-s badge-s--${on ? "success" : "neutral"}"><i></i>${on ? "Connected" : "Off"}</span></div>`).join("")}
      </div></div>`;
  }

  function pageReports() {
    const months = ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const sales = [3.1, 4.4, 3.8, 5.2, 6.1, 2.4];
    const max = Math.max(...sales);
    const all = FH.orders;
    const outstanding = all.filter((o) => FH.paid(o) > 0 && o.status !== "cancelled").map((o) => [o, FH.balance(o)]).filter((x) => x[1] > 0);
    return `
      ${pageHead("Reports", "Sales, payments and operations.", `<button class="btn btn--soft btn--sm" data-admin="export">${icon("upload")}Export CSV</button>`)}
      <div class="dash-grid">
        <section class="card"><div class="card__head"><h3>Sales by month</h3><span class="muted">ETB millions</span></div><div class="card__body"><div class="vbars">${sales.map((v, i) => `<div class="vbar"><b>${v}</b><i style="height:${(v / max) * 100}%"></i><span>${months[i]}</span></div>`).join("")}</div></div></section>
        <section class="card"><div class="card__head"><h3>Operations</h3></div><div class="card__body">
          <div class="kv"><span>Avg. days to final confirmation</span><b>6.4</b></div>
          <div class="kv"><span>Design approval on first version</span><b>68%</b></div>
          <div class="kv"><span>Avg. production time</span><b>9 days</b></div>
          <div class="kv"><span>Installations this month</span><b>${all.filter((o) => ["installation_completed", "order_completed"].includes(o.status)).length}</b></div>
          <div class="kv"><span>Orders outside Addis</span><b>${all.filter((o) => !isAddis(o)).length}</b></div>
        </div></section>
        <section class="card dash-grid__wide"><div class="card__head"><h3>Outstanding balances</h3><span class="muted">${money(outstanding.reduce((s, x) => s + x[1], 0))}</span></div>
          <div class="tx-wrap"><table class="tx-table"><thead><tr><th>Order</th><th>Customer</th><th>Status</th><th>Paid</th><th>Balance</th></tr></thead><tbody>${outstanding.map(([o, b]) => `<tr><td><a class="fh-link" href="${href("order", o.id)}">${o.id}</a></td><td>${esc(o.customer.name)}</td><td>${badge(o.status)}</td><td>${money(FH.paid(o))}</td><td><b class="t-bad">${money(b)}</b></td></tr>`).join("")}</tbody></table></div></section>
      </div>`;
  }

  const PAGES = {
    "seller:dashboard": pageSellerDashboard, "seller:orders": pageSellerOrders, "seller:payments": pagePayments, "seller:notifications": pageNotifications,
    "designer:queue": pageDesignerQueue, "designer:measurements": pageMeasurements, "designer:notifications": pageNotifications,
    "workshop:production": pageProduction, "workshop:notifications": pageNotifications,
    "installer:jobs": pageJobs, "installer:notifications": pageNotifications,
    "sales:balances": pageBalances, "sales:notifications": pageNotifications,
    "customer:orders": pageCustomerOrders, "customer:notifications": pageNotifications, "customer:profile": pageProfile,
    "admin:dashboard": pageAdminDashboard, "admin:orders": pageSellerOrders, "admin:products": pageProducts, "admin:config": pageConfig, "admin:pricing": pagePricing, "admin:users": pageUsers, "admin:sms": pageSms, "admin:reports": pageReports,
    "admin:audit": () => `${pageHead("Audit log", "Who changed what, and when.")}<div class="card">${auditTable(200)}</div>`,
  };

  /* ---------------------------------------------------------------- shell render */

  function renderShell() {
    const role = FH.ROLE[state.role];
    $("#roleSelect").innerHTML = FH.ROLES.map((r) => `<option value="${r.id}" ${r.id === state.role ? "selected" : ""}>${r.name}</option>`).join("");
    const counts = navCounts();
    const items = NAV[state.role];
    const active = state.page === "order" ? null : state.page;
    $("#ptNav").innerHTML = items.map(([id, label, ic]) => `<a class="pt-nav__item ${active === id ? "is-active" : ""}" href="${id === "new" ? "order.html" : href(id)}">${icon(ic)}<span>${label}</span>${counts[id] ? `<b>${counts[id]}</b>` : ""}</a>`).join("");
    const tabItems = items.length > 4 ? [...items.slice(0, 3), ["__more", "More", "more"]] : items;
    $("#ptTabs").innerHTML = tabItems.map(([id, label, ic]) => id === "__more"
      ? `<button class="pt-tabs__item ${items.slice(3).some((x) => x[0] === active) ? "is-active" : ""}" data-more-nav>${icon(ic)}<span>${label}</span></button>`
      : `<a class="pt-tabs__item ${active === id ? "is-active" : ""} ${id === "new" ? "is-cta" : ""}" href="${id === "new" ? "order.html" : href(id)}">${icon(ic)}<span>${label}</span>${counts[id] ? `<b>${counts[id]}</b>` : ""}</a>`).join("");
    $("#ptAvatar").textContent = role.initials;
    $("#ptMeName").textContent = role.person;
    $("#ptMeRole").textContent = role.name;
    const unread = state.role === "customer" ? FH.notifications().filter((n) => !n.read).length : FH.orders.filter((o) => ownerOf(o) === state.role).length;
    $("#ptBell").hidden = !unread;
    const title = state.page === "order" ? (state.role === "customer" ? "Order " + state.id : state.id) : (items.find((i) => i[0] === state.page)?.[1] || PAGE_TITLES[state.page] || "");
    $("#ptTitle").textContent = title;
    $("#ptSub").textContent = state.page === "order" ? "" : role.name;
    $("[data-back]").hidden = state.page !== "order";
    $("#ptSearchWrap").classList.toggle("is-hidden", state.page === "order" || ["profile", "config", "pricing", "sms", "reports", "products", "users"].includes(state.page));
    document.body.dataset.role = state.role;
    document.body.dataset.page = state.page;
    document.title = `${title} — PORTE Portal`;
  }

  function navCounts() {
    const o = FH.orders;
    return {
      orders: state.role === "customer" ? o.filter((x) => x.mine && actionsFor(x, "customer").some((a) => a.tone === "primary")).length : o.filter((x) => ownerOf(x) === "seller").length,
      payments: o.filter(hasPending).length,
      queue: o.filter((x) => ownerOf(x) === "designer").length,
      measurements: o.filter((x) => x.status === "measurement_pending").length,
      production: o.filter((x) => ["manufacturing_pending", "manufacturing_in_progress"].includes(x.status)).length,
      jobs: o.filter((x) => ["installation_pending", "installation_scheduled", "installation_in_progress"].includes(x.status)).length,
      balances: o.filter((x) => x.status === "balance_collection").length,
      notifications: state.role === "customer" ? FH.notifications().filter((n) => !n.read).length : 0,
    };
  }

  function render() {
    renderShell();
    const fn = state.page === "order" ? pageOrder : PAGES[`${state.role}:${state.page}`];
    $("#ptView").innerHTML = `<div class="pt-page">${fn ? fn() : ""}</div>`;
    window.UI.bindUploads($("#ptView"));
  }

  /* ---------------------------------------------------------------- events */

  document.addEventListener("click", async (e) => {
    const sv = e.target.closest("[data-spec-view]");
    if (sv) {
      const box = sv.closest(".spec__img");
      box.dataset.view = sv.dataset.specView;
      $$("[data-spec-view]", box).forEach((b) => { const on = b === sv; b.classList.toggle("is-active", on); b.setAttribute("aria-pressed", String(on)); });
      return;
    }
    const t = e.target.closest("[data-act], [data-tab], [data-open], [data-more], [data-more-nav], [data-back], [data-reset], [data-role-menu], [data-go], [data-mark-read], [data-admin], [data-open-search], [data-read], [data-edit-profile], [data-add-address]");
    if (!t) return;
    if (t.dataset.act) { e.preventDefault(); const o = FH.get(t.dataset.id); if (o) runAction(t.dataset.act, o); return; }
    if (t.dataset.tab) { const [k, v] = t.dataset.tab.split(":"); state.tab[k] = v; return render(); }
    if (t.dataset.open && !e.target.closest("a, button")) return go("order", t.dataset.open);
    if (t.dataset.open) return go("order", t.dataset.open);
    if (t.dataset.read) { FH.markRead([t.dataset.read]); return; }
    if (t.matches("[data-back]")) { if (history.length > 1) history.back(); else go(NAV[state.role][0][0]); return; }
    if (t.matches("[data-go]")) return go(t.dataset.go);
    if (t.matches("[data-mark-read]")) { FH.markRead(FH.notifications().map((n) => n.id)); toast("All caught up"); return render(); }
    if (t.matches("[data-open-search]")) { document.body.classList.toggle("search-open"); $("#ptSearch").focus(); return; }
    if (t.matches("[data-reset]")) {
      const ok = await window.UI.confirm({ title: "Reset demo data?", text: "All orders go back to the original mock data. Orders you placed in the demo are removed.", ok: "Reset", tone: "danger" });
      if (ok) { FH.reset(); toast("Demo data restored", "refresh"); render(); }
      return;
    }
    if (t.matches("[data-role-menu]")) {
      const r = await modal({ title: "View the portal as…", fields: [{ name: "role", label: "Role", type: "radio", value: state.role, options: FH.ROLES.map((x) => [x.id, x.name, x.person]) }], submit: "Switch" });
      if (r) location.hash = `#/${r.role}/${NAV[r.role][0][0]}`;
      return;
    }
    if (t.dataset.more) {
      const o = FH.get(t.dataset.more);
      const acts = actionsFor(o, state.role);
      const r = await modal({ title: "Actions", body: `<div class="sheet-acts">${acts.map((a) => `<button type="button" class="sheet-act ${a.tone === "danger" ? "is-danger" : ""}" data-pick="${a.id}">${icon(a.icon)}<span>${esc(a.label)}</span></button>`).join("")}</div>`, submit: "", cancel: "Close",
        onOpen(w, close) { $$("[data-pick]", w).forEach((b) => b.addEventListener("click", () => { close(b.dataset.pick); })); } });
      if (typeof r === "string") runAction(r, o);
      return;
    }
    if (t.matches("[data-more-nav]")) {
      const items = NAV[state.role].slice(3);
      const r = await modal({ title: "More", body: `<div class="sheet-acts">${items.map(([id, l, ic]) => `<button type="button" class="sheet-act" data-pick="${id}">${icon(ic)}<span>${l}</span></button>`).join("")}<button type="button" class="sheet-act" data-pick="__reset">${icon("refresh")}<span>Reset demo data</span></button></div>`, submit: "", cancel: "Close",
        onOpen(w, close) { $$("[data-pick]", w).forEach((b) => b.addEventListener("click", () => close(b.dataset.pick))); } });
      if (r === "__reset") { FH.reset(); toast("Demo data restored", "refresh"); render(); } else if (typeof r === "string") go(r);
      return;
    }
    if (t.matches("[data-edit-profile]")) { await modal({ title: "Edit profile", fields: [{ name: "name", label: "Full name", value: "Hana Tesfaye", required: true }, { name: "phone", label: "Phone", value: "+251 911 234 567", required: true }, { name: "email", label: "Email", value: "hana.t@example.com", optional: true }], submit: "Save" }) && toast("Profile saved"); return; }
    if (t.matches("[data-add-address]")) { await modal({ title: "Add address", fields: [{ name: "label", label: "Label", placeholder: "e.g. Office", required: true }, { name: "city", label: "City", type: "select", options: FH.CITIES }, { name: "landmark", label: "Landmark", required: true }], submit: "Save address" }) && toast("Address saved"); return; }
    if (t.dataset.admin) return adminAction(t.dataset.admin, t);
  });

  async function adminAction(id, t) {
    if (id === "addUser") {
      const r = await modal({ title: "Add user", fields: [{ name: "name", label: "Full name", required: true }, { name: "role", label: "Role", type: "select", options: FH.ROLES.filter((r) => r.id !== "customer").map((r) => [r.id, r.name]) }, { name: "phone", label: "Phone", required: true, placeholder: "+251 9__ ___ ___" }], submit: "Create user" });
      if (r) { FH.admin.users.push({ ...r, active: true }); FH.saveAdmin(); toast("User created — SMS invite sent"); render(); }
    }
    if (id === "addProduct" || id === "editProduct") {
      const p = FH.BY_SLUG[t.dataset.slug] || {};
      const r = await modal({ title: id === "addProduct" ? "Add product" : "Edit " + p.name, fields: [{ name: "name", label: "Name", value: p.name || "", required: true }, { name: "category", label: "Category", type: "select", value: p.category, options: ["Interior door", "Entry door", "Pivot door", "Sliding door", "Wardrobe", "Kitchen cabinet"] }, { name: "price", label: "Base price", type: "money", value: p.price || "", required: true }, { name: "desc", label: "Description", type: "textarea", value: p.desc || "" }, { name: "img", label: "Product images", type: "file", optional: true, cta: "Upload images" }], submit: "Save" });
      if (r) toast("Saved (demo)");
    }
    if (id === "addColor") { const r = await modal({ title: "Add color", fields: [{ name: "name", label: "Name", required: true }, { name: "hex", label: "Swatch", type: "color", value: "#a97b47" }, { name: "add", label: "Price adjustment", type: "money", value: 0 }], submit: "Add" }); if (r) toast("Color added (demo)"); }
    if (id === "savePricing") toast("Pricing saved (demo)");
    if (id === "export") {
      const rows = [["Order", "Customer", "Phone", "Status", "Total", "Paid", "Balance"], ...FH.orders.map((o) => [o.id, o.customer.name, o.customer.phone, S[o.status].label, FH.totalDue(o), FH.paid(o), FH.balance(o)])];
      const blob = new Blob([rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n")], { type: "text/csv" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "porte-orders.csv";
      a.click();
      toast("CSV exported");
    }
  }

  document.addEventListener("change", (e) => {
    const t = e.target;
    if (t.id === "roleSelect") { location.hash = `#/${t.value}/${NAV[t.value][0][0]}`; return; }
    if (t.dataset.filter) { state.filter[t.dataset.filter] = t.value; return render(); }
    if (t.dataset.tpl) { const x = FH.admin.templates.find((y) => y.slug === t.dataset.tpl); x.enabled = t.checked; FH.saveAdmin(); toast(t.checked ? "Template enabled" : "Template hidden from configurator"); return render(); }
    if (t.dataset.user) { FH.admin.users[t.dataset.user].active = t.checked; FH.saveAdmin(); return render(); }
    if (t.dataset.sms) { FH.admin.sms[t.dataset.sms].on = t.checked; FH.saveAdmin(); return render(); }
    if (t.dataset.smsText) { FH.admin.sms[t.dataset.smsText].text = t.value; FH.saveAdmin(); toast("Template saved"); }
    if (t.dataset.colorAv) { FH.COLOR[t.dataset.colorAv].unavailable = !t.checked; toast("Saved (demo)"); return render(); }
    if (t.dataset.pref) { const p = FH.store.get("fh.prefs.v1", { sms: true, telegram: true, email: false }); p[t.dataset.pref] = t.checked; FH.store.set("fh.prefs.v1", p); toast("Preferences saved"); }
  });

  document.addEventListener("submit", (e) => {
    const f = e.target.closest("[data-note]");
    if (!f) return;
    e.preventDefault();
    const text = f.elements.t.value.trim();
    if (!text) return;
    FH.update(f.dataset.note, (x) => x.notes.push({ at: new Date().toISOString(), by: FH.ROLE[state.role].person, text }));
    render();
  });

  document.addEventListener("keydown", (e) => {
    const row = e.target.closest?.("tr[data-open]");
    if (row && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); go("order", row.dataset.open); }
  });

  let qTimer;
  $("#ptSearch").addEventListener("input", (e) => { clearTimeout(qTimer); qTimer = setTimeout(() => { state.q = e.target.value.trim(); render(); $("#ptSearch").focus(); }, 160); });

  FH.onChange(() => { if (!document.querySelector(".fh-modal")) render(); });
  window.addEventListener("hashchange", route);
  route();
})();
