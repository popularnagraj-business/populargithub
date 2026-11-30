// Homepage quote form: renders the Wix Forms schema, validates and submits through the Wix forms layer.
import { createFormStore, FORM_ERROR } from "/js/wix/form-store.js";

var FORM_ID = "ecbd9a1c-d93c-4a75-b089-acc798212b72";
var WA = "https://wa.me/919481034537";
var formEl = document.getElementById("qf");
var box = document.getElementById("qfFields");
var btn = document.getElementById("qfBtn");
var errEl = document.getElementById("qfErr");
var done = document.getElementById("qfDone");
if (formEl && box) start();

function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
function indianPhone(v) {
  var d = String(v || "").replace(/[\s()-]/g, "");
  if (/^[6-9]\d{9}$/.test(d)) return "+91" + d;
  if (/^0[6-9]\d{9}$/.test(d)) return "+91" + d.slice(1);
  if (/^91[6-9]\d{9}$/.test(d)) return "+" + d;
  return v;
}
function inputType(c) { return { email: "email", url: "url", phone: "tel", password: "password", number: "number", date: "date", time: "time", datetime: "datetime-local" }[c] || "text"; }

function start() {
  var store = createFormStore({ formId: FORM_ID });
  var built = false;

  function build(form) {
    var fields = form.fields;
    var small = fields.filter(function (f) { return f.control !== "textarea"; });
    box.innerHTML = fields.map(function (f) {
      var full = f.control === "textarea" || (small.length % 2 === 1 && f === small[small.length - 1]);
      var a = ' id="qf_' + esc(f.target) + '" name="' + esc(f.target) + '"' + (f.placeholder ? ' placeholder="' + esc(f.placeholder) + '"' : "") + (f.required ? " required" : "") + (f.readOnly ? " disabled" : "") + ' aria-describedby="qf_' + esc(f.target) + '_e"';
      if (f.control === "phone") a += ' autocomplete="tel"';
      var ctrl = f.control === "textarea" ? "<textarea rows=\"4\"" + a + "></textarea>" : '<input type="' + inputType(f.control) + '"' + a + ">";
      var label = f.showLabel === false ? "" : "<span>" + esc(f.label) + "</span>";
      return '<label class="' + (full ? "full" : "") + '"' + (f.showLabel === false ? ' aria-label="' + esc(f.label) + '"' : "") + ">" + label + ctrl + '<small class="ferr" id="qf_' + esc(f.target) + '_e" hidden></small></label>';
    }).join("");
    built = true;
  }

  function whatsappText(s) {
    var lines = ["Hi Popular Trading Co, quote request"];
    (s.form ? s.form.fields : []).forEach(function (f) { var v = s.values[f.target]; if (v) lines.push(f.label.replace(/\s*\(optional\)/i, "") + ": " + v); });
    return WA + "?text=" + encodeURIComponent(lines.join("\n"));
  }

  function render(s) {
    if (!s.form) {
      btn.disabled = true;
      if (s.errors[FORM_ERROR]) box.innerHTML = '<p class="qfload">The form could not load. Please <a href="' + WA + '">send your requirement on WhatsApp</a> or call +91 94810 34537.</p>';
      return;
    }
    if (!built) build(s.form);
    if (s.closed) { box.innerHTML = '<p class="qfload">' + esc(s.form.disabledMessage || "Quote requests are paused. Please WhatsApp us.") + "</p>"; btn.hidden = true; return; }
    if (s.outcome) {
      if (s.outcome.url) { if (s.outcome.newTab) window.open(s.outcome.url, "_blank"); else window.location.href = s.outcome.url; return; }
      var msg = s.outcome.message ? s.outcome.message.split("\n").map(esc).join("<br>") : "We have received your request and will reply with a price shortly.";
      done.innerHTML = "<b>Request received</b><p>" + msg + '</p><p>For a faster reply, you can also send it on WhatsApp.</p><a class="btn wa" href="' + esc(whatsappText(s)) + '" target="_blank" rel="noopener"><svg><use href="#wa"/></svg><span>Send on WhatsApp too</span></a>';
      formEl.hidden = true; done.hidden = false;
      return;
    }
    s.form.fields.forEach(function (f) {
      var c = document.getElementById("qf_" + f.target), e = document.getElementById("qf_" + f.target + "_e");
      var err = s.errors[f.target];
      var v = s.values[f.target];
      if (err && (v === "" || v == null)) err = "This field is required.";
      if (c) { if (err) c.setAttribute("aria-invalid", "true"); else c.removeAttribute("aria-invalid"); }
      if (e) { e.textContent = err || ""; e.hidden = !err; }
    });
    var fe = s.errors[FORM_ERROR];
    errEl.textContent = fe || ""; errEl.hidden = !fe;
    btn.disabled = !!s.loading;
    btn.setAttribute("aria-busy", s.loading ? "true" : "false");
    btn.textContent = s.loading ? "Sending…" : (s.form.submitText || "Send request");
  }

  function fieldOf(name) { var s = store.getState(); return s.form ? s.form.fields.find(function (f) { return f.target === name; }) : null; }
  formEl.addEventListener("input", function (e) {
    if (!e.target.name) return;
    var f = fieldOf(e.target.name);
    store.setValue(e.target.name, f && f.control === "phone" ? indianPhone(e.target.value) : e.target.value);
  });
  formEl.addEventListener("focusout", function (e) { if (e.target.name) store.validate(e.target.name); });
  formEl.addEventListener("submit", function (e) { store.submit(e); });
  store.subscribe(render);
  render(store.getState());
  store.start();
}
