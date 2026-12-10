/* Adsterra ads (display banners + one native banner per page).
   Each banner runs inside its own iframe so Adsterra's global atOptions
   can't clash between slots or with AdSense. Slots load only when they
   come near the screen. No popunders, Social Bar or redirects. */
(function () {
  var HOST = "https://bauval.org";
  var UNITS = {
    "728x90": { key: "1f6f2b1e1a0cd26cfac5ccb85572d406", w: 728, h: 90 },
    "300x250": { key: "03b19cda9244fb43c1f95372102897bd", w: 300, h: 250 },
    "320x50": { key: "942b882216872f34391491a4327b456f", w: 320, h: 50 }
  };
  var NATIVE = "562b5ce392ba29f3013f3010db584aac";

  function pick(slot) {
    var kind = slot.getAttribute("data-ad");
    var wide = slot.clientWidth >= 728;
    if (kind === "rect") return UNITS["300x250"];
    if (kind === "strip") return wide ? UNITS["728x90"] : UNITS["320x50"];
    return wide ? UNITS["728x90"] : UNITS["300x250"]; /* "banner" */
  }

  function banner(slot) {
    var u = pick(slot);
    var f = document.createElement("iframe");
    f.width = u.w; f.height = u.h;
    f.title = "Advertisement";
    f.loading = "lazy";
    f.setAttribute("scrolling", "no");
    f.style.border = "0";
    f.srcdoc = '<!DOCTYPE html><html><head><style>html,body{margin:0;padding:0;overflow:hidden}</style></head><body>' +
      '<script>atOptions={"key":"' + u.key + '","format":"iframe","height":' + u.h + ',"width":' + u.w + ',"params":{}};<\/script>' +
      '<script src="' + HOST + '/22/' + u.key + '"><\/script></body></html>';
    slot.appendChild(f);
  }

  function native(slot) {
    var box = document.createElement("div");
    box.id = "container-" + NATIVE;
    slot.appendChild(box);
    var s = document.createElement("script");
    s.async = true;
    s.setAttribute("data-cfasync", "false");
    s.src = HOST + "/21/" + NATIVE;
    document.body.appendChild(s);
  }

  function fill(slot) {
    if (slot.getAttribute("data-filled")) return;
    slot.setAttribute("data-filled", "1");
    if (slot.getAttribute("data-ad") === "native") native(slot); else banner(slot);
  }

  var slots = [].slice.call(document.querySelectorAll(".ad-slot[data-ad]"));
  var seenNative = false;
  slots = slots.filter(function (s) {
    if (s.getAttribute("data-ad") !== "native") return true;
    if (seenNative) { s.remove(); return false; } /* one native unit per page */
    seenNative = true; return true;
  });
  if (!("IntersectionObserver" in window)) { slots.forEach(fill); return; }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) { io.unobserve(en.target); fill(en.target); }
    });
  }, { rootMargin: "400px 0px" });
  slots.forEach(function (s) { io.observe(s); });
})();
