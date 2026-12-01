/* ==========================================================================
   Furniture House / PORTE — shared mock data + workflow engine
   Used by order.html (customer ordering) and portal.html (role portals).
   Everything is fake and lives in localStorage so actions in one role
   show up in the others. "Reset demo data" in the portal restores the seed.
   ========================================================================== */

(() => {
  "use strict";

  const TODAY = new Date("2026-12-01T09:00:00");
  const DAY = 86400000;

  /* ---------------------------------------------------------------- catalogue */

  const PRODUCTS = [
    { slug: "arco", name: "Arco", category: "Interior door", type: "Interior", price: 372000, w: 150, h: 216, arch: true, double: true, glass: true, desc: "Arched double door, reeded glass." },
    { slug: "linea", name: "Linea", category: "Interior door", type: "Interior", price: 292500, w: 90, h: 210, desc: "Flush door with vertical shadow gaps." },
    { slug: "vela", name: "Vela", category: "Pivot door", type: "Pivot", price: 579000, w: 100, h: 216, glass: true, desc: "Floor-to-ceiling pivot, fluted glass." },
    { slug: "nera", name: "Nera", category: "Entry door", type: "Entry", price: 636000, w: 100, h: 216, desc: "Slatted entry door with sidelight." },
    { slug: "lume", name: "Lume", category: "Sliding door", type: "Sliding", price: 433500, w: 120, h: 216, glass: true, desc: "Sliding steel-and-glass partition." },
    { slug: "terra", name: "Terra", category: "Entry door", type: "Entry", price: 472500, w: 95, h: 216, arch: true, desc: "Arched entry with porthole glass." },
    { slug: "onda", name: "Onda", category: "Interior door", type: "Interior", price: 336000, w: 90, h: 210, desc: "Carved wave relief." },
    { slug: "mesa", name: "Mesa", category: "Interior door", type: "Interior", price: 252000, w: 90, h: 210, desc: "Classic two-panel door." },
  ];
  const BY_SLUG = Object.fromEntries(PRODUCTS.map((p) => [p.slug, p]));

  const COLORS = [
    { id: "oak", name: "Natural Oak", s1: "#d3ae77", s2: "#a97b47", add: 0 },
    { id: "walnut", name: "Smoked Walnut", s1: "#8a5c3e", s2: "#4a3123", add: 18000 },
    { id: "black", name: "Blackened Oak", s1: "#4a443b", s2: "#1c1a18", add: 27000 },
    { id: "bone", name: "Bone White", s1: "#f4eee2", s2: "#cfc2ae", add: 13500 },
    { id: "clay", name: "Terra Clay", s1: "#d18a6b", s2: "#a75439", add: 21000 },
    { id: "ash", name: "Pale Ash", s1: "#ecdbbd", s2: "#c2a77f", add: 9000 },
    { id: "mahogany", name: "Mahogany", s1: "#9b4a32", s2: "#5a2418", add: 24000 },
    { id: "graphite", name: "Graphite Grey", s1: "#6b7280", s2: "#2f343c", add: 15000, unavailable: true },
  ];
  const COLOR = Object.fromEntries(COLORS.map((c) => [c.id, c]));

  const KEY_TYPES = [
    { id: "cylinder", name: "Standard cylinder", short: "Cylinder", add: 0 },
    { id: "security", name: "Double security lock", short: "Security", add: 4500 },
    { id: "keypad", name: "Smart keypad", short: "Keypad", add: 18000 },
    { id: "finger", name: "Fingerprint lock", short: "Fingerprint", add: 32000 },
  ];
  const KEY = Object.fromEntries(KEY_TYPES.map((k) => [k.id, k]));

  const QUALITIES = [
    { id: "standard", name: "Standard", note: "Solid core, 2-coat finish", factor: 1 },
    { id: "premium", name: "Premium", note: "Hardwood, 4-coat finish", factor: 1.12 },
    { id: "luxury", name: "Luxury", note: "Select grain, hand finish", factor: 1.25 },
  ];
  const QUALITY = Object.fromEntries(QUALITIES.map((q) => [q.id, q]));

  const THICKNESS = [40, 45, 50, 60];

  const RULES = {
    maxHeight: 216, // cm — 2.16 m
    minHeight: 180,
    minWidth: 60,
    maxWidth: 180,
    maxPhotos: 20,
    customDesignFee: 25000,
    glassAdd: 15000,
    transportAddis: 3500,
    transportRegional: 9500,
    freeTransportOver: 5, // free when qty > 5
    visitFeeOutside: 6000,
    thicknessAdd: { 40: 0, 45: 6000, 50: 11000, 60: 19000 },
  };

  const SUBCITIES = ["Bole", "Yeka", "Kirkos", "Arada", "Lideta", "Nifas Silk-Lafto", "Kolfe Keranio", "Akaky Kaliti", "Gulele", "Addis Ketema", "Lemi Kura"];
  const CITIES = ["Addis Ababa", "Adama", "Bishoftu", "Hawassa", "Bahir Dar", "Dire Dawa", "Mekelle", "Jimma"];
  const PAY_METHODS = ["Telebirr", "CBE Birr", "Bank transfer", "Cash at showroom"];

  /* ---------------------------------------------------------------- pricing */

  function price(spec) {
    const p = BY_SLUG[spec.product] || PRODUCTS[0];
    const w = Number(spec.width) || p.w;
    const h = Number(spec.height) || p.h;
    const sizeFactor = Math.max(0.85, (w * h) / (p.w * p.h));
    const q = QUALITY[spec.quality] || QUALITIES[0];
    const base = round100(p.price * sizeFactor);
    const qualityAdd = round100(base * (q.factor - 1));
    const colorAdd = (COLOR[spec.color] || COLORS[0]).add;
    const keyAdd = spec.key === "with" ? (KEY[spec.keyType] || KEY_TYPES[0]).add : 0;
    const glassAdd = spec.glass ? RULES.glassAdd : 0;
    const thickAdd = RULES.thicknessAdd[spec.thickness] || 0;
    const unit = base + qualityAdd + colorAdd + keyAdd + glassAdd + thickAdd;
    const qty = Math.max(1, Number(spec.qty) || 1);
    const customFee = spec.mode === "custom" ? RULES.customDesignFee : 0;
    const outside = spec.city && spec.city !== "Addis Ababa";
    let transport = 0;
    let transportNote = "";
    if (qty > RULES.freeTransportOver) {
      transport = 0;
      transportNote = "Free — more than 5 units";
    } else if (spec.transport === "self") {
      transportNote = "Customer arranged";
    } else {
      transport = outside ? RULES.transportRegional : RULES.transportAddis;
      transportNote = outside ? "Regional delivery" : "Addis Ababa delivery";
    }
    const visit = spec.measure === "visit" && outside ? RULES.visitFeeOutside : 0;
    const subtotal = unit * qty;
    const total = subtotal + customFee + transport + visit;
    return { base, sizeFactor, qualityAdd, colorAdd, keyAdd, glassAdd, thickAdd, unit, qty, subtotal, customFee, transport, transportNote, visit, total };
  }
  const round100 = (n) => Math.round(n / 100) * 100;

  /* ---------------------------------------------------------------- statuses */

  // tone: neutral | info | design | warn | success | danger
  // owner: who has to act next. stage: customer-facing progress step (0-6)
  const STATUSES = [
    ["new_order", "New Order", "Customer has submitted the order.", "neutral", "seller", 0],
    ["seller_review", "Seller Review", "Seller is reviewing the order.", "info", "seller", 1],
    ["payment_prepared", "Payment Prepared", "Initial payment information is prepared.", "info", "seller", 1],
    ["sent_to_designer", "Sent to Designer", "Seller has forwarded the order.", "info", "designer", 1],
    ["designer_review", "Designer Review", "Designer is reviewing the order.", "design", "designer", 1],
    ["measurement_pending", "Measurement Pending", "Physical or additional measurement is required.", "warn", "designer", 2],
    ["design_in_progress", "Design in Progress", "Designer is preparing or revising the design.", "design", "designer", 2],
    ["customer_design_review", "Customer Design Review", "Customer is reviewing the design.", "warn", "customer", 2],
    ["design_rejected", "Design Rejected", "Customer rejected the design and provided comments.", "danger", "designer", 2],
    ["final_confirmation_pending", "Final Confirmation Pending", "Designer is finalizing order details and price.", "design", "designer", 2],
    ["final_confirmed", "Final Order Confirmed", "Designer confirmed the final order.", "success", "seller", 3],
    ["payment_update_pending", "Payment Update Pending", "System is updating the final payment amount.", "info", "seller", 3],
    ["customer_payment_confirmation", "Customer Payment Confirmation", "Customer is reviewing the final payment.", "warn", "customer", 3],
    ["payment_rejected", "Payment Rejected", "Customer rejected the final amount.", "danger", "seller", 3],
    ["payment_pending", "Payment Pending", "Payment is not yet completed.", "warn", "customer", 3],
    ["partially_paid", "Partially Paid", "Some payment has been made.", "warn", "designer", 3],
    ["fully_paid", "Fully Paid", "Full payment has been received.", "success", "designer", 3],
    ["manufacturing_pending", "Manufacturing Pending", "Order is awaiting production.", "info", "workshop", 4],
    ["manufacturing_in_progress", "Manufacturing in Progress", "Workshop is manufacturing the order.", "info", "workshop", 4],
    ["manufacturing_completed", "Manufacturing Completed", "Product is ready for installation.", "success", "seller", 4],
    ["balance_collection", "Balance Collection", "Salesperson is collecting the remaining payment.", "warn", "sales", 4],
    ["installation_pending", "Installation Pending", "Order is waiting for installation.", "info", "installer", 5],
    ["installation_scheduled", "Installation Scheduled", "Installation date has been arranged.", "info", "installer", 5],
    ["installation_in_progress", "Installation in Progress", "Installer is working on installation.", "info", "installer", 5],
    ["installation_completed", "Installation Completed", "Installation is confirmed completed.", "success", "customer", 5],
    ["order_completed", "Order Completed", "All order processes are completed.", "success", null, 6],
    ["returned_for_revision", "Returned for Revision", "Order has been returned for corrections.", "danger", "seller", 1],
    ["cancelled", "Cancelled", "Order has been cancelled.", "danger", null, -1],
  ].map(([id, label, desc, tone, owner, stage]) => ({ id, label, desc, tone, owner, stage }));
  const STATUS = Object.fromEntries(STATUSES.map((s) => [s.id, s]));

  const STAGES = ["Placed", "Review", "Design", "Payment", "Manufacturing", "Installation", "Completed"];

  const ROLES = [
    { id: "customer", name: "Customer", person: "Hana Tesfaye", initials: "HT" },
    { id: "seller", name: "Seller / Admin", person: "Dawit Bekele", initials: "DB" },
    { id: "designer", name: "Designer", person: "Selam Girma", initials: "SG" },
    { id: "workshop", name: "Workshop", person: "Workshop Team A", initials: "WS" },
    { id: "installer", name: "Installer", person: "Yonas Alemu", initials: "YA" },
    { id: "sales", name: "Salesperson", person: "Meron Haile", initials: "MH" },
    { id: "admin", name: "Super Admin", person: "Abel Mekonnen", initials: "AM" },
  ];
  const ROLE = Object.fromEntries(ROLES.map((r) => [r.id, r]));

  /* ---------------------------------------------------------------- seed */

  const PEOPLE = [
    ["Hana Tesfaye", "+251 911 234 567", "hana.t@example.com", "Addis Ababa", "Bole", "Near Edna Mall, Atlas area", [8.9967, 38.7857]],
    ["Bereket Alemayehu", "+251 912 778 120", "", "Addis Ababa", "Yeka", "CMC, behind St. Michael church", [9.0215, 38.8441]],
    ["Tigist Worku", "+251 913 445 902", "tigist.w@example.com", "Addis Ababa", "Kirkos", "Kazanchis, Nani building", [9.0122, 38.7651]],
    ["Samuel Getachew", "+251 920 113 845", "", "Adama", "—", "Near Adama University main gate", [8.5414, 39.2689]],
    ["Liya Mengistu", "+251 921 660 431", "liya.m@example.com", "Addis Ababa", "Lideta", "Mexico square, Wabe Shebelle", [9.0094, 38.7468]],
    ["Kidus Tadesse", "+251 930 228 714", "", "Bishoftu", "—", "Kuriftu road, green gate", [8.7525, 38.9786]],
    ["Rahel Assefa", "+251 911 902 337", "rahel.a@example.com", "Addis Ababa", "Arada", "Piassa, Taitu hotel street", [9.0346, 38.7502]],
    ["Nahom Fikre", "+251 944 310 668", "", "Hawassa", "—", "Lake side, Haile resort road", [7.0504, 38.4955]],
    ["Eden Kebede", "+251 912 556 019", "eden.k@example.com", "Addis Ababa", "Nifas Silk-Lafto", "Lebu, Varnero condominium", [8.9583, 38.7271]],
    ["Mikael Tesema", "+251 913 087 552", "", "Addis Ababa", "Gulele", "Shiro Meda market", [9.0581, 38.7564]],
    ["Saron Yilma", "+251 920 741 300", "saron.y@example.com", "Addis Ababa", "Bole", "Ayat, Zone 5 villas", [9.0245, 38.8752]],
    ["Abebe Desta", "+251 911 650 287", "", "Bahir Dar", "—", "Kebele 14, near Tana hotel", [11.5936, 37.3908]],
  ];

  const SEED = [
    // [status, product, person, type, qty, opts]
    ["new_order", "nera", 2, "standard", 1, { comment: "Please confirm the door can fit a 98 cm opening." }],
    ["new_order", "onda", 9, "custom", 3, { comment: "Wave pattern but smaller, see photos." }],
    ["seller_review", "linea", 4, "standard", 8, {}],
    ["payment_prepared", "mesa", 6, "standard", 2, {}],
    ["sent_to_designer", "terra", 3, "custom", 1, { measure: "visit" }],
    ["designer_review", "vela", 10, "standard", 1, {}],
    ["measurement_pending", "arco", 5, "custom", 1, { measure: "visit", visitDate: 2 }],
    ["design_in_progress", "onda", 8, "custom", 2, {}],
    ["customer_design_review", "nera", 0, "custom", 1, { mine: true, designs: 1 }],
    ["design_rejected", "lume", 7, "custom", 1, { designs: 1, rejectNote: "Frame should be thinner and glass more frosted." }],
    ["final_confirmation_pending", "linea", 11, "standard", 2, {}],
    ["final_confirmed", "mesa", 1, "standard", 6, { finalDelta: -12000 }],
    ["payment_update_pending", "arco", 3, "standard", 1, { finalDelta: 22000 }],
    ["customer_payment_confirmation", "linea", 0, "standard", 2, { mine: true, finalDelta: 15000 }],
    ["payment_rejected", "vela", 6, "standard", 1, { finalDelta: 45000, payRejectNote: "Price increase is too high, please review." }],
    ["payment_pending", "terra", 9, "standard", 1, { pendingTxn: 0.5 }],
    ["payment_pending", "onda", 2, "standard", 4, { pendingTxn: 1 }],
    ["partially_paid", "nera", 4, "custom", 1, { paid: 0.5, designs: 2 }],
    ["fully_paid", "mesa", 10, "standard", 3, { paid: 1 }],
    ["manufacturing_pending", "lume", 5, "standard", 1, { paid: 1 }],
    ["manufacturing_in_progress", "arco", 0, "custom", 1, { mine: true, paid: 0.5, progress: 45, designs: 2 }],
    ["manufacturing_in_progress", "linea", 8, "standard", 10, { paid: 1, progress: 70 }],
    ["manufacturing_completed", "vela", 1, "standard", 1, { paid: 1 }],
    ["manufacturing_completed", "onda", 7, "standard", 2, { paid: 0.5 }],
    ["balance_collection", "nera", 11, "standard", 1, { paid: 0.5, followups: 2 }],
    ["balance_collection", "terra", 5, "custom", 2, { paid: 0.6, designs: 1, followups: 1 }],
    ["installation_pending", "mesa", 3, "standard", 4, { paid: 1 }],
    ["installation_scheduled", "linea", 0, "standard", 1, { mine: true, paid: 1, installIn: 1 }],
    ["installation_scheduled", "vela", 2, "standard", 1, { paid: 1, installIn: 0 }],
    ["installation_in_progress", "nera", 9, "standard", 1, { paid: 1, installIn: 0 }],
    ["installation_completed", "onda", 6, "standard", 2, { paid: 1 }],
    ["order_completed", "mesa", 0, "standard", 2, { mine: true, paid: 1, ageExtra: 30 }],
    ["order_completed", "arco", 4, "custom", 1, { paid: 1, designs: 2, ageExtra: 20 }],
    ["returned_for_revision", "lume", 10, "standard", 1, { paid: 1, returnNote: "Workshop: glass thickness not specified." }],
    ["cancelled", "terra", 1, "standard", 1, { cancelNote: "Customer moved the project to next year." }],
  ];

  const PATH_STD = ["new_order", "seller_review", "payment_prepared", "sent_to_designer", "designer_review", "final_confirmation_pending", "final_confirmed", "payment_update_pending", "customer_payment_confirmation", "payment_pending", "PAID", "manufacturing_pending", "manufacturing_in_progress", "manufacturing_completed", "BAL", "installation_pending", "installation_scheduled", "installation_in_progress", "installation_completed", "order_completed"];
  const DESIGN_STEPS = ["measurement_pending", "design_in_progress", "customer_design_review"];

  const ACTOR = { new_order: "customer", seller_review: "seller", payment_prepared: "seller", sent_to_designer: "seller", designer_review: "designer", measurement_pending: "designer", design_in_progress: "designer", customer_design_review: "designer", design_rejected: "customer", final_confirmation_pending: "designer", final_confirmed: "designer", payment_update_pending: "seller", customer_payment_confirmation: "seller", payment_rejected: "customer", payment_pending: "customer", partially_paid: "seller", fully_paid: "seller", manufacturing_pending: "designer", manufacturing_in_progress: "workshop", manufacturing_completed: "workshop", balance_collection: "seller", installation_pending: "seller", installation_scheduled: "installer", installation_in_progress: "installer", installation_completed: "installer", order_completed: "customer", returned_for_revision: "workshop", cancelled: "seller" };

  function canonicalPath(type, partial, measureVisit, rounds) {
    const out = [];
    PATH_STD.forEach((s) => {
      if (s === "PAID") out.push(partial ? "partially_paid" : "fully_paid");
      else if (s === "BAL") { if (partial) out.push("balance_collection"); }
      else out.push(s);
      if (s === "designer_review" && type === "custom") {
        if (measureVisit) out.push("measurement_pending");
        out.push("design_in_progress", "customer_design_review");
        for (let i = 1; i < rounds; i++) out.push("design_rejected", "design_in_progress", "customer_design_review");
      }
    });
    return out;
  }

  function buildSeedOrders() {
    return SEED.map(([status, product, personIdx, type, qty, o], i) => {
      const person = PEOPLE[personIdx];
      const prod = BY_SLUG[product];
      const colorIds = ["oak", "walnut", "black", "bone", "clay", "ash", "mahogany"];
      const color = colorIds[(i * 3 + personIdx) % colorIds.length];
      const withKey = prod.type === "Entry" || i % 3 !== 0;
      const spec = {
        product,
        mode: type === "custom" ? "custom" : i % 4 === 0 ? "as-is" : "predefined",
        template: product,
        width: prod.w - (i % 3) * 2,
        height: Math.min(prod.h, 216) - (i % 2) * 4,
        thickness: THICKNESS[i % 4],
        color,
        opening: i % 2 ? "left" : "right",
        key: withKey ? "with" : "without",
        keyType: KEY_TYPES[i % 4].id,
        glass: Boolean(prod.glass && i % 2),
        quality: QUALITIES[i % 3].id,
        qty,
        measure: o.measure || (type === "custom" ? "visit" : "self"),
        city: person[3],
        transport: "deliver",
      };
      const initial = price(spec);
      const partial = o.paid && o.paid < 1;
      const rounds = o.designs || (type === "custom" ? 1 : 0);
      let trail;
      if (status === "design_rejected") trail = [...canonicalPath(type, false, true, 1).slice(0, 8), "design_rejected"];
      else if (status === "payment_rejected") trail = [...canonicalPath(type, false, false, 1).slice(0, 9), "payment_rejected"];
      else if (status === "returned_for_revision") trail = [...canonicalPath(type, false, false, 1).slice(0, 12), "returned_for_revision"];
      else if (status === "cancelled") trail = ["new_order", "seller_review", "payment_prepared", "cancelled"];
      else {
        const path = canonicalPath(type, partial, spec.measure === "visit", Math.max(1, rounds));
        trail = path.slice(0, path.indexOf(status) + 1);
      }
      const age = trail.length * 1.3 + (o.ageExtra || 0) + (i % 3);
      const created = new Date(TODAY.getTime() - age * DAY - (i % 5) * 3600000);
      const history = trail.map((s, idx) => ({
        status: s,
        at: new Date(created.getTime() + idx * ((age * DAY) / Math.max(trail.length, 1)) * 0.92).toISOString(),
        by: ACTOR[s] === "customer" ? person[0] : ROLE[ACTOR[s]].person,
        role: ACTOR[s],
        note: noteFor(s, o),
      }));

      const finalTotal = o.finalDelta != null ? initial.total + o.finalDelta : initial.total;
      const reachedFinal = trail.includes("final_confirmed");
      const order = {
        id: "FH-" + (24100 + i * 7),
        createdAt: created.toISOString(),
        mine: Boolean(o.mine),
        type,
        category: prod.category,
        customer: { name: person[0], phone: person[1], email: person[2], city: person[3], subcity: person[4], landmark: person[5], pin: person[6] },
        location: i % 4 === 1
          ? { same: false, city: "Addis Ababa", subcity: SUBCITIES[(i + 3) % SUBCITIES.length], landmark: "Construction site, gate 2", pin: [person[6][0] + 0.012, person[6][1] - 0.01] }
          : { same: true },
        spec,
        comments: o.comment || (type === "custom" ? "Reference photos attached. Want a warmer tone than the sample." : ""),
        refs: type === "custom" ? 2 + (i % 4) : 0,
        designs: [],
        pricing: {
          initial: initial.total,
          prepared: trail.includes("payment_prepared") ? initial.total : null,
          final: reachedFinal ? finalTotal : null,
          breakdown: initial,
        },
        payments: [],
        measurement: spec.measure === "visit"
          ? { requested: true, date: o.visitDate != null ? new Date(TODAY.getTime() + o.visitDate * DAY).toISOString() : null, by: "Selam Girma", fee: person[3] !== "Addis Ababa" ? RULES.visitFeeOutside : 0, done: trail.indexOf("design_in_progress") > -1 && status !== "measurement_pending" }
          : { requested: false },
        mfg: { progress: o.progress || (trail.includes("manufacturing_completed") ? 100 : 0), log: [] },
        install: {},
        followups: [],
        notes: [],
        status,
        history,
        priority: i % 5 === 0 ? "high" : i % 3 === 0 ? "low" : "normal",
      };

      // designs
      if (rounds && trail.includes("customer_design_review")) {
        for (let v = 1; v <= rounds; v++) {
          const last = v === rounds;
          let st = "approved";
          if (last && status === "customer_design_review") st = "sent";
          else if (last && status === "design_rejected") st = "rejected";
          else if (!last) st = "rejected";
          const reachedApproval = trail.includes("final_confirmation_pending");
          if (last && !reachedApproval && st === "approved") st = "sent";
          order.designs.push({
            v,
            at: history.find((h) => h.status === "customer_design_review")?.at || order.createdAt,
            color: v === 1 && rounds > 1 ? "bone" : color,
            template: product,
            status: st,
            comment: st === "rejected" ? (o.rejectNote || "Make the handle side match my other doors.") : st === "approved" ? "Looks perfect." : "",
            note: v === 1 ? "First draft based on your reference photos." : "Revised per your comments.",
          });
        }
      }

      // payments
      const total = order.pricing.final || order.pricing.initial;
      const methods = PAY_METHODS;
      if (o.paid) {
        const paidAt = history.find((h) => ["partially_paid", "fully_paid"].includes(h.status))?.at || order.createdAt;
        if (o.paid >= 1) {
          order.payments.push(txn(order.id, round100(total * 0.5), methods[i % 3], "completed", paidAt, 1));
          order.payments.push(txn(order.id, total - round100(total * 0.5), methods[(i + 1) % 3], "completed", paidAt, 2));
        } else {
          order.payments.push(txn(order.id, round100(total * o.paid), methods[i % 3], "completed", paidAt, 1));
        }
      }
      if (o.pendingTxn) {
        order.payments.push(txn(order.id, round100(total * o.pendingTxn), methods[i % 2], "pending", new Date(TODAY.getTime() - 5 * 3600000).toISOString(), 1));
      }
      if (i === 16) order.payments.unshift(txn(order.id, round100(total * 0.5), "CBE Birr", "failed", new Date(TODAY.getTime() - 26 * 3600000).toISOString(), 0));

      if (o.followups) {
        for (let f = 0; f < o.followups; f++) {
          order.followups.push({ at: new Date(TODAY.getTime() - (f + 1) * 1.5 * DAY).toISOString(), by: "Meron Haile", channel: f % 2 ? "Telegram" : "Phone call", note: f ? "Left a message, will call back Thursday." : "Customer promised to pay balance after salary, Dec 5." });
        }
      }
      if (o.installIn != null) {
        order.install.date = new Date(TODAY.getTime() + o.installIn * DAY + 10 * 3600000).toISOString();
        order.install.slot = o.installIn ? "Morning · 9:00–12:00" : "Afternoon · 14:00–17:00";
      }
      if (status === "installation_in_progress") order.install.arrivedAt = new Date(TODAY.getTime() - 1.5 * 3600000).toISOString();
      if (["installation_completed", "order_completed"].includes(status)) {
        order.install.date = history.find((h) => h.status === "installation_scheduled")?.at;
        order.install.photos = 3;
        order.install.notes = "Installed and tested. Customer happy with the finish.";
      }
      if (o.progress) {
        order.mfg.log = [
          { at: new Date(TODAY.getTime() - 3 * DAY).toISOString(), pct: 15, note: "Timber cut and planed." },
          { at: new Date(TODAY.getTime() - 1 * DAY).toISOString(), pct: o.progress, note: o.progress > 50 ? "Assembly done, sanding." : "Frame glued, panel routing." },
        ];
      }
      return order;
    });
  }

  function noteFor(s, o) {
    return {
      new_order: "Order submitted online.",
      payment_prepared: "Initial payment prepared.",
      sent_to_designer: "Forwarded for design review.",
      measurement_pending: "Site visit requested.",
      customer_design_review: "Design sent to customer.",
      design_rejected: o.rejectNote || "Customer asked for changes.",
      final_confirmed: o.finalDelta ? "Final price adjusted after measurement." : "Final specs confirmed.",
      payment_rejected: o.payRejectNote || "",
      returned_for_revision: o.returnNote || "",
      cancelled: o.cancelNote || "",
      manufacturing_in_progress: "Production started.",
    }[s] || "";
  }

  let txnSeq = 5100;
  function txn(orderId, amount, method, status, at, n) {
    txnSeq += 3;
    return { id: "TX-" + txnSeq, orderId, amount, method, status, at, ref: method.slice(0, 3).toUpperCase() + (880000 + txnSeq * 7) };
  }

  /* ---------------------------------------------------------------- store */

  const KEY_ORDERS = "fh.orders.v1";
  const KEY_READ = "fh.read.v1";
  const KEY_ADMIN = "fh.admin.v1";

  const ls = {
    get(k, f) { try { const r = localStorage.getItem(k); return r ? JSON.parse(r) : f; } catch { return f; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* ignore */ } },
  };

  let orders = ls.get(KEY_ORDERS, null);
  if (!Array.isArray(orders) || !orders.length) { orders = buildSeedOrders(); ls.set(KEY_ORDERS, orders); }

  const listeners = new Set();
  function save() { ls.set(KEY_ORDERS, orders); listeners.forEach((fn) => fn()); }
  window.addEventListener("storage", (e) => { if (e.key === KEY_ORDERS) { orders = ls.get(KEY_ORDERS, orders); listeners.forEach((fn) => fn()); } });

  function reset() { orders = buildSeedOrders(); ls.set(KEY_READ, []); save(); }

  function get(id) { return orders.find((o) => o.id === id); }

  function paid(o) { return o.payments.filter((p) => p.status === "completed").reduce((s, p) => s + p.amount, 0); }
  function pendingPaid(o) { return o.payments.filter((p) => p.status === "pending").reduce((s, p) => s + p.amount, 0); }
  function totalDue(o) { return o.pricing.final ?? o.pricing.prepared ?? o.pricing.initial; }
  function balance(o) { return Math.max(0, totalDue(o) - paid(o)); }
  function payState(o) {
    const p = paid(o);
    if (o.payments.some((t) => t.status === "pending")) return "processing";
    if (p <= 0) return "unpaid";
    if (p >= totalDue(o)) return "paid";
    return "partial";
  }

  function transition(o, status, role, note = "", extra = {}) {
    o.status = status;
    o.history.push({ status, at: new Date().toISOString(), by: extra.by || (role === "customer" ? o.customer.name : ROLE[role]?.person || "System"), role, note });
  }

  function log(o, role, note, extra = {}) {
    o.history.push({ status: o.status, event: true, at: new Date().toISOString(), by: extra.by || (role === "customer" ? o.customer.name : ROLE[role]?.person || "System"), role, note });
  }

  function update(id, fn) {
    const o = get(id);
    if (!o) return;
    fn(o);
    save();
    return o;
  }

  let newSeq = ls.get("fh.seq.v1", 24400);
  function create(data) {
    newSeq += 1;
    ls.set("fh.seq.v1", newSeq);
    const pricing = price({ ...data.spec, city: data.location?.same === false ? data.location.city : data.customer.city });
    const order = {
      id: "FH-" + newSeq,
      createdAt: new Date().toISOString(),
      mine: true,
      type: data.spec.mode === "custom" ? "custom" : "standard",
      category: BY_SLUG[data.spec.product]?.category || "Door",
      customer: data.customer,
      location: data.location,
      spec: data.spec,
      comments: data.comments || "",
      refs: data.refs || 0,
      designs: [],
      pricing: { initial: pricing.total, prepared: null, final: null, breakdown: pricing },
      payments: [],
      measurement: data.spec.measure === "visit" ? { requested: true, date: data.visitDate || null, by: null, fee: pricing.visit, done: false } : { requested: false },
      mfg: { progress: 0, log: [] },
      install: {},
      followups: [],
      notes: [],
      status: "new_order",
      history: [{ status: "new_order", at: new Date().toISOString(), by: data.customer.name, role: "customer", note: "Order submitted online." }],
      priority: "normal",
      payChoice: data.payChoice,
    };
    if (data.payNow && data.payNow.amount > 0) {
      order.payments.push(txn(order.id, data.payNow.amount, data.payNow.method, "pending", new Date().toISOString(), 1));
    }
    orders.unshift(order);
    save();
    return order;
  }

  /* ---------------------------------------------------------------- notifications */

  const CUSTOMER_TEXT = {
    new_order: ["Order received", "We received your order. A seller will review it shortly."],
    seller_review: ["Seller is reviewing", "Your order details are being checked."],
    payment_prepared: ["Initial price ready", "Your initial payment information is ready to view."],
    designer_review: ["Designer assigned", "A designer is reviewing your order and may call you."],
    measurement_pending: ["Measurement visit", "We'll visit to take exact measurements."],
    design_in_progress: ["Design in progress", "Your designer is working on the design."],
    customer_design_review: ["Design ready for review", "Approve the design or request changes."],
    final_confirmed: ["Final order confirmed", "Your designer confirmed the final specifications."],
    customer_payment_confirmation: ["Confirm your final amount", "Review and confirm the final payment amount."],
    payment_pending: ["Payment requested", "Please complete your payment to start production."],
    partially_paid: ["Payment received", "We received a partial payment. Thank you!"],
    fully_paid: ["Payment complete", "Your order is fully paid."],
    manufacturing_in_progress: ["Production started", "The workshop is now making your door."],
    manufacturing_completed: ["Production finished", "Your door is ready."],
    balance_collection: ["Balance due", "Please pay the remaining balance before installation."],
    installation_scheduled: ["Installation booked", "Your installation date is confirmed."],
    installation_in_progress: ["Installer on site", "Our installer has arrived."],
    installation_completed: ["Installation done", "Please confirm the installation is complete."],
    order_completed: ["Order completed", "Thank you for choosing us!"],
    cancelled: ["Order cancelled", "Your order was cancelled."],
  };

  function notifications() {
    const read = new Set(ls.get(KEY_READ, []));
    const list = [];
    orders.filter((o) => o.mine).forEach((o) => {
      o.history.forEach((h, i) => {
        const t = CUSTOMER_TEXT[h.status];
        if (!t || h.event) return;
        const id = o.id + ":" + i;
        list.push({ id, orderId: o.id, title: t[0], body: t[1], at: h.at, status: h.status, read: read.has(id) });
      });
    });
    return list.sort((a, b) => b.at.localeCompare(a.at));
  }
  function markRead(ids) { const read = new Set(ls.get(KEY_READ, [])); ids.forEach((i) => read.add(i)); ls.set(KEY_READ, [...read]); }

  /* ---------------------------------------------------------------- admin config (mock) */

  const ADMIN_DEFAULT = {
    templates: PRODUCTS.map((p, i) => ({ slug: p.slug, name: p.name, category: p.category, enabled: i !== 7 || true, uses: 12 + ((i * 7) % 30) })),
    users: [
      ["Dawit Bekele", "seller", "+251 911 000 101", true],
      ["Tsion Abate", "seller", "+251 911 000 102", true],
      ["Selam Girma", "designer", "+251 911 000 201", true],
      ["Robel Tilahun", "designer", "+251 911 000 202", false],
      ["Workshop Team A", "workshop", "+251 911 000 301", true],
      ["Yonas Alemu", "installer", "+251 911 000 401", true],
      ["Biniam Tadesse", "installer", "+251 911 000 402", true],
      ["Meron Haile", "sales", "+251 911 000 501", true],
      ["Abel Mekonnen", "admin", "+251 911 000 001", true],
    ].map(([name, role, phone, active]) => ({ name, role, phone, active })),
    sms: [
      { event: "Order submitted", text: "Hi {name}, we received order {id}. We'll call you soon.", on: true },
      { event: "Design ready", text: "Your design for {id} is ready. Review it here: {link}", on: true },
      { event: "Final amount", text: "Final amount for {id} is ETB {amount}. Please confirm.", on: true },
      { event: "Payment received", text: "We received ETB {amount} for {id}. Thank you!", on: true },
      { event: "Installation booked", text: "Installation for {id} is on {date}, {slot}.", on: true },
      { event: "Balance reminder", text: "Reminder: ETB {balance} remains for {id}.", on: false },
    ],
  };
  const admin = ls.get(KEY_ADMIN, null) || ADMIN_DEFAULT;
  function saveAdmin() { ls.set(KEY_ADMIN, admin); }

  /* ---------------------------------------------------------------- export */

  window.FH = {
    TODAY, DAY, PRODUCTS, BY_SLUG, COLORS, COLOR, KEY_TYPES, KEY, QUALITIES, QUALITY, THICKNESS, RULES, SUBCITIES, CITIES, PAY_METHODS,
    STATUSES, STATUS, STAGES, ROLES, ROLE,
    price, round100,
    get orders() { return orders; },
    get, update, create, transition, log, save, reset,
    paid, pendingPaid, totalDue, balance, payState,
    notifications, markRead,
    admin, saveAdmin,
    onChange(fn) { listeners.add(fn); return () => listeners.delete(fn); },
    store: ls,
  };
})();
