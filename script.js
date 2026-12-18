/* ===== الإعدادات =====
   ضع هنا رابط Webhook لقناة ديسكورد خاصة بالمشرفين لتصلهم الطلبات تلقائياً.
   اتركه فارغاً ليظهر للمتقدم طلبه جاهزاً للنسخ وإرساله للمشرف يدوياً. */
const WEBHOOK = "";

const $ = s => document.querySelector(s);
const f = $("#f");
const need = ["name", "fav", "fps", "prevclan", "ready", "discord"];
const val = n => (f.elements[n].value || "").trim();

const update = () => {
  const done = need.filter(n => val(n)).length;
  $("#cnt").textContent = `${done} / ${need.length}`;
  $("#fill").style.transform = `scaleX(${done / need.length})`;
  $("#prevbox").classList.toggle("on", val("prevclan") === "نعم");
  f.querySelectorAll(".err").forEach(q => q.classList.remove("err"));
};
f.addEventListener("input", update);
f.addEventListener("change", update);
update();

f.addEventListener("submit", async e => {
  e.preventDefault();
  const msg = $("#msg");
  msg.textContent = "";
  if (val("site")) return;

  const miss = need.find(n => !val(n));
  if (miss) {
    const el = f.elements[miss];
    const q = (el.length ? el[0] : el).closest(".q");
    q.classList.add("err");
    q.scrollIntoView({ behavior: "smooth", block: "center" });
    msg.textContent = "أكمل جميع الأسئلة قبل الإرسال.";
    return;
  }

  try {
    if (Date.now() - (+localStorage.getItem("b3h_t") || 0) < 60000) {
      msg.textContent = "انتظر دقيقة قبل إرسال طلب جديد.";
      return;
    }
  } catch (_) {}

  const id = "B3H-" + Math.random().toString(36).slice(2, 6).toUpperCase();
  const prev = val("prevclan") === "نعم" ? "نعم — " + (val("prevtxt") || "بدون تفاصيل") : "لا";
  const rows = [
    ["الاسم باللعبة", val("name")],
    ["الشخصية المفضلة", val("fav")],
    ["الفريمات", val("fps") + " FPS"],
    ["كان في كلان من قبل", prev],
    ["جاهز للاختبار في ديسكورد", val("ready")],
    ["معرّف ديسكورد", val("discord")]
  ];
  const text = `طلب انضمام ${id}\n` + rows.map(r => `${r[0]}: ${r[1]}`).join("\n");

  const btn = f.querySelector(".go");
  btn.disabled = true;
  btn.firstElementChild.textContent = "جارٍ الإرسال…";

  try {
    if (WEBHOOK) {
      const res = await fetch(WEBHOOK, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: "B3H · طلبات الانضمام",
          allowed_mentions: { parse: [] },
          embeds: [{
            title: "طلب انضمام جديد · " + id,
            color: 0xff4d2e,
            fields: rows.map(r => ({ name: r[0], value: r[1].slice(0, 500), inline: false })),
            timestamp: new Date().toISOString()
          }]
        })
      });
      if (!res.ok) throw new Error(res.status);
    }
    try { localStorage.setItem("b3h_t", Date.now()); } catch (_) {}
    f.hidden = true;
    $("#done").hidden = false;
    $("#code").textContent = id;
    if (!WEBHOOK) {
      $("#fallback").hidden = false;
      $("#out").textContent = text;
      $("#copy").onclick = () => navigator.clipboard.writeText(text).then(() => ($("#copy").textContent = "تم النسخ"));
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  } catch (_) {
    msg.textContent = "تعذر إرسال الطلب، حاول مرة أخرى.";
    btn.disabled = false;
    btn.firstElementChild.textContent = "إرسال الطلب";
  }
});
