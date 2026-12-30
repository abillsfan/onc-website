/* =========================================================
   OUTTA NOWHERE CARDS — site settings
   Paste your real links here. Every button on the site updates.
   ========================================================= */
var ONC_LINKS = {
  whatnot:  "https://www.whatnot.com/invite/outta_nowhere_cards",
  facebook: "https://www.facebook.com/profile.php?id=61593196346193",
  tiktok:   "https://www.tiktok.com/@outta_nowhere_cards",
  youtube:  "https://www.youtube.com/@outta_nowhere_cards"
};

(function () {
  // Apply links to every button
  document.querySelectorAll(".js-whatnot").forEach(function (a) { a.href = ONC_LINKS.whatnot; });
  document.querySelectorAll(".js-facebook").forEach(function (a) { a.href = ONC_LINKS.facebook; });
  document.querySelectorAll(".js-tiktok").forEach(function (a) { a.href = ONC_LINKS.tiktok; });
  document.querySelectorAll(".js-youtube").forEach(function (a) { a.href = ONC_LINKS.youtube; });

  // On Deck: show the lineup card until its show is over, then "stay tuned"
  var lineup = document.querySelector(".ondeck-lineup");
  var tbd = document.querySelector(".ondeck-tbd");
  if (lineup && tbd) {
    var until = Date.parse(lineup.getAttribute("data-until") || "");
    var showLineup = !isNaN(until) && Date.now() < until;
    lineup.hidden = !showLineup;
    tbd.hidden = showLineup;
  }

  // On Deck: $1-start singles card shows only before a singles show
  var singles = document.querySelector(".ondeck-singles");
  if (singles) {
    var singlesUntil = Date.parse(singles.getAttribute("data-until") || "");
    singles.hidden = isNaN(singlesUntil) || Date.now() >= singlesUntil;
  }

  var cacheGet = function (k, maxAgeMs) {
    try { var v = JSON.parse(localStorage.getItem(k) || "null"); if (v && Date.now() - v.t < maxAgeMs) return v.d; } catch (e) {}
    return null;
  };
  var cacheSet = function (k, d) { try { localStorage.setItem(k, JSON.stringify({ t: Date.now(), d: d })); } catch (e) {} };

  // Live on eBay: cards from data/ebay-listings.json, with countdowns; ended auctions drop off
  var ebaySec = document.getElementById("ebay");
  var ebayGrid = document.getElementById("ebay-grid");
  if (ebaySec && ebayGrid && window.fetch) {
    var tz = "America/Chicago";
    var fmtEnd = function (d) {
      try {
        return d.toLocaleString("en-US", { timeZone: tz, weekday: "short", hour: "numeric", minute: "2-digit" }) + " CT";
      } catch (e) { return d.toLocaleString(); }
    };
    var left = function (ms) {
      var m = Math.floor(ms / 60000), d = Math.floor(m / 1440), h = Math.floor((m % 1440) / 60), mm = m % 60;
      if (d > 0) return d + "d " + h + "h left";
      if (h > 0) return h + "h " + mm + "m left";
      return mm + "m left";
    };
    var el = function (tag, cls, text) {
      var n = document.createElement(tag);
      if (cls) n.className = cls;
      if (text != null) n.textContent = text;
      return n;
    };
    var cards = [];
    var tick = function () {
      var now = Date.now(), live = 0;
      cards.forEach(function (c) {
        var ms = c.end - now;
        if (ms <= 0) { c.node.hidden = true; return; }
        live++;
        c.left.textContent = left(ms);
        c.node.classList.toggle("ending", ms < 24 * 3600e3);
      });
      ebaySec.hidden = live === 0;
    };
    var drawEbay = function (data) {
        // highest value first (current bid / price), ties: ending soonest
        var val = function (it) { var v = parseFloat(String(it.price || "").replace(/[^0-9.]/g, "")); return isNaN(v) ? 0 : v; };
        var items = (data.items || []).slice().sort(function (a, b) { return (val(b) - val(a)) || (Date.parse(a.ends) - Date.parse(b.ends)); });
        items.forEach(function (it) {
          var end = new Date(it.ends);
          if (isNaN(end) || end <= Date.now()) return;
          var a = el("a", "ebay-card");
          a.href = it.url; a.target = "_blank"; a.rel = "noopener";
          a.setAttribute("aria-label", it.title + " on eBay");
          var pic = el("div", "ebay-img");
          var img = el("img"); img.alt = it.title; img.loading = "lazy"; img.referrerPolicy = "no-referrer";
          // Always show eBay's large photo, never the 225px thumbnail; fall back to the given URL if it's missing
          var big = String(it.img || "").replace(/\/s-l\d+\./, "/s-l960.");
          img.onerror = function () { img.onerror = null; if (it.img && it.img !== big) img.src = it.img; else img.src = big.replace("/s-l960.", "/s-l500."); };
          img.src = big;
          pic.appendChild(img); a.appendChild(pic);
          var body = el("div", "ebay-body");
          body.appendChild(el("h3", null, it.title));
          var price = el("div", "ebay-price");
          if (it.fixed) {
            price.appendChild(el("span", "lbl", "Buy It Now"));
            price.appendChild(el("strong", null, it.price));
          } else {
            price.appendChild(el("span", "lbl", it.bids > 0 ? "Current bid" : "Starting bid"));
            price.appendChild(el("strong", null, it.price));
            price.appendChild(el("span", "bids", (it.bids || 0) + (it.bids === 1 ? " bid" : " bids")));
          }
          body.appendChild(price);
          if (it.buy_it_now && !it.fixed) body.appendChild(el("div", "ebay-bin", "Buy It Now " + it.buy_it_now));
          var ends = el("div", "ebay-ends");
          var lft = el("strong", null, "");
          ends.appendChild(lft);
          ends.appendChild(document.createTextNode(" · Ends " + fmtEnd(end)));
          body.appendChild(ends);
          var cta = el("span", "btn btn-whatnot btn-sm");
          cta.appendChild(el("span", null, it.fixed ? "Buy on eBay" : "Bid on eBay"));
          body.appendChild(cta);
          a.appendChild(body);
          ebayGrid.appendChild(a);
          cards.push({ node: a, end: end.getTime(), left: lft });
        });
        var up = document.getElementById("ebay-updated");
        if (up && data.updated) {
          var u = new Date(data.updated);
          if (!isNaN(u)) up.textContent = "Updated " + u.toLocaleString("en-US", { timeZone: tz, month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }) + " CT. Live bids on eBay.";
        }
        tick();
    };
    var ebayCached = cacheGet("onc-ebay", 6 * 3600e3);
    if (ebayCached) drawEbay(ebayCached);
    fetch("data/ebay-listings.json?t=" + Math.floor(Date.now() / 600000))
      .then(function (r) { return r.json(); })
      .then(function (data) {
        cacheSet("onc-ebay", data);
        if (!ebayCached || JSON.stringify(ebayCached) !== JSON.stringify(data)) {
          ebayGrid.textContent = ""; cards = []; drawEbay(data);
        }
      })
      .catch(function () { /* keep whatever is shown */ });
    setInterval(tick, 30000);
  }

  // Release calendar: hide releases whose date has passed (Central time), then empty weeks
  var rcItems = document.querySelectorAll("[data-release-date]");
  if (rcItems.length) {
    var todayCT;
    try { todayCT = new Date().toLocaleDateString("en-CA", { timeZone: "America/Chicago" }); }
    catch (e) { todayCT = new Date().toISOString().slice(0, 10); }
    rcItems.forEach(function (el) { if (el.getAttribute("data-release-date") < todayCT) el.hidden = true; });
    // Pre-order items: once the pre-order date arrives, also show the release date
    document.querySelectorAll(".rc-rel[data-show-from]").forEach(function (el) {
      if (el.getAttribute("data-show-from") <= todayCT) el.hidden = false;
    });
    document.querySelectorAll(".rc-week").forEach(function (w) {
      if (!w.querySelector("li[data-release-date]:not([hidden])")) w.hidden = true;
    });
    document.querySelectorAll(".rc-list[data-limit]").forEach(function (list) {
      var max = +list.getAttribute("data-limit"), shown = 0;
      list.querySelectorAll("li[data-release-date]").forEach(function (li) {
        if (li.hidden) return;
        if (shown >= max) li.hidden = true; else shown++;
      });
      if (!shown) { var sec = list.closest("section"); if (sec) sec.hidden = true; }
    });
  }

  // Score ticker: today's NFL, college football, MLB, NBA and college basketball games (ESPN public scoreboard feed).
  // Hides itself when there are no games today or the feed is unavailable.
  (function () {
    var header = document.querySelector(".nav");
    if (!header || !window.fetch || !window.Promise) return;
    var leagues = [["NFL", "football/nfl"], ["NCAAF", "football/college-football"], ["MLB", "baseball/mlb"],
                   ["NBA", "basketball/nba"], ["NCAAB", "basketball/mens-college-basketball"]];
    var tz = "America/Chicago";
    var dayCT = function (d) {
      try { return d.toLocaleDateString("en-CA", { timeZone: tz }); } catch (e) { return d.toISOString().slice(0, 10); }
    };
    var bar = document.createElement("div");
    bar.className = "ticker"; bar.hidden = true;
    bar.setAttribute("role", "region"); bar.setAttribute("aria-label", "Today's scores");
    var track = document.createElement("div"); track.className = "ticker-track";
    bar.appendChild(track); header.appendChild(bar);
    var timer = null;
    var txt = function (tag, cls, t) { var n = document.createElement(tag); if (cls) n.className = cls; n.textContent = t; return n; };
    var team = function (c, showScore) {
      var w = document.createElement("span");
      w.className = "tk-team" + (c.winner ? " win" : "");
      var rank = c.curatedRank && c.curatedRank.current && c.curatedRank.current <= 25 ? "#" + c.curatedRank.current + " " : "";
      w.appendChild(txt("span", "tk-abbr", rank + ((c.team && c.team.abbreviation) || "")));
      if (showScore) w.appendChild(txt("span", "tk-score", c.score != null ? String(c.score) : ""));
      return w;
    };
    var render = function (results) {
      var today = dayCT(new Date()), items = [], live = false;
      results.forEach(function (r) {
        if (!r[1] || !r[1].events) return;
        r[1].events.forEach(function (ev) {
          var st = ev.status && ev.status.type ? ev.status.type : {};
          var isToday = dayCT(new Date(ev.date)) === today;
          if (!isToday && st.state !== "in") return;
          var comp = ev.competitions && ev.competitions[0];
          if (!comp || !comp.competitors || comp.competitors.length < 2) return;
          var away = comp.competitors.filter(function (c) { return c.homeAway === "away"; })[0] || comp.competitors[1];
          var home = comp.competitors.filter(function (c) { return c.homeAway === "home"; })[0] || comp.competitors[0];
          var started = st.state === "in" || st.state === "post";
          var it = document.createElement("span");
          it.className = "tk-item" + (st.state === "in" ? " live" : "");
          it.appendChild(txt("span", "tk-league", r[0]));
          it.appendChild(team(away, started));
          it.appendChild(txt("span", "tk-at", started ? "" : "@"));
          it.appendChild(team(home, started));
          var status;
          if (st.state === "in") { status = st.shortDetail || "Live"; live = true; }
          else if (st.state === "post") { status = st.shortDetail || "Final"; }
          else {
            try { status = new Date(ev.date).toLocaleTimeString("en-US", { timeZone: tz, hour: "numeric", minute: "2-digit" }) + " CT"; }
            catch (e) { status = st.shortDetail || ""; }
          }
          it.appendChild(txt("span", "tk-status", status));
          items.push({ node: it, order: st.state === "in" ? 0 : st.state === "pre" ? 1 : 2, t: Date.parse(ev.date) || 0 });
        });
      });
      items.sort(function (a, b) { return a.order - b.order || a.t - b.t; });
      track.textContent = "";
      if (!items.length) { bar.hidden = true; }
      else {
        var src = txt("a", "tk-src", "Scores: ESPN");
        src.href = "https://www.espn.com/"; src.target = "_blank"; src.rel = "noopener";
        [0, 1].forEach(function (copy) {            // two copies for a seamless loop
          var g = document.createElement("span"); g.className = "tk-group";
          if (copy) g.setAttribute("aria-hidden", "true");
          items.forEach(function (i) { g.appendChild(copy ? i.node.cloneNode(true) : i.node); });
          g.appendChild(copy ? src.cloneNode(true) : src);
          track.appendChild(g);
        });
        bar.hidden = false;
        track.style.animationDuration = Math.max(25, items.length * 5) + "s";
      }
      clearTimeout(timer);
      timer = setTimeout(load, live ? 60000 : 600000);
    };
    var tkCached = cacheGet("onc-scores", 10 * 60e3);
    if (tkCached) { try { render(tkCached); clearTimeout(timer); } catch (e) {} }
    var load = function () {
      // ESPN's default scoreboard still shows last night's games until late morning, so also ask for
      // today's date (Central) explicitly and merge the two (default keeps late games still in progress).
      var ymd = dayCT(new Date()).replace(/-/g, "");
      var get = function (url) {
        return fetch(url).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; });
      };
      Promise.all(leagues.map(function (l) {
        var base = "https://site.api.espn.com/apis/site/v2/sports/" + l[1] + "/scoreboard";
        return Promise.all([get(base + "?dates=" + ymd), get(base)]).then(function (pair) {
          var seen = {}, events = [];
          pair.forEach(function (j) {
            ((j && j.events) || []).forEach(function (ev) { if (!seen[ev.id]) { seen[ev.id] = 1; events.push(ev); } });
          });
          return [l[0], pair[0] || pair[1] ? { events: events } : null];
        });
      })).then(function (res) { cacheSet("onc-scores", res); render(res); });
    };
    load();
  })();

  // Footer year
  var y = document.getElementById("year");
  if (y) y.textContent = new Date().getFullYear();

  // Mobile menu
  var toggle = document.querySelector(".nav-toggle");
  var links = document.querySelector(".nav-links");
  if (toggle && links) {
    toggle.addEventListener("click", function () {
      var open = links.classList.toggle("open");
      toggle.classList.toggle("open", open);
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    links.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () {
        links.classList.remove("open");
        toggle.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // Reveal-on-scroll
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      });
    }, { threshold: 0.12 });
    document.querySelectorAll(".pillar, .break-card, .steps li, .fb-poster, .fb-copy")
      .forEach(function (el) {
        var r = el.getBoundingClientRect();
        if (r.top < window.innerHeight && r.bottom > 0) return;   // already on screen: show right away
        el.classList.add("reveal"); io.observe(el);
      });
  }
})();

/* =========================================================
   Forms: show alerts (/api/subscribe.php) + sell your cards (/api/sell.php)
   Without JavaScript the forms still post normally and the server shows a result page.
   ========================================================= */
(function () {
  var forms = document.querySelectorAll("form.js-onc-form");
  if (!forms.length || !window.fetch || !window.FormData) return;

  var MAX_PHOTOS = 10;

  // Shrink phone photos before upload: max 2000px JPEG. Faster on cell data, strips location data.
  var shrink = function (file) {
    return new Promise(function (resolve) {
      if (!/^image\/(jpeg|png|webp)$/.test(file.type) || !window.URL || !document.createElement("canvas").toBlob) return resolve(file);
      var url = URL.createObjectURL(file);
      var img = new Image();
      img.onload = function () {
        var max = 2000, w = img.naturalWidth, h = img.naturalHeight, s = Math.min(1, max / Math.max(w, h));
        var c = document.createElement("canvas");
        c.width = Math.round(w * s); c.height = Math.round(h * s);
        var ctx = c.getContext("2d");
        ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, c.width, c.height);
        ctx.drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        c.toBlob(function (b) {
          if (!b || b.size >= file.size && s === 1 && file.type === "image/jpeg") return resolve(file);
          resolve(new File([b], file.name.replace(/\.\w+$/, "") + ".jpg", { type: "image/jpeg" }));
        }, "image/jpeg", 0.85);
      };
      img.onerror = function () { URL.revokeObjectURL(url); resolve(file); };
      img.src = url;
    });
  };

  forms.forEach(function (form) {
    var status = form.querySelector(".form-status");
    var btn = form.querySelector("button[type=submit]");
    var btnText = btn ? btn.innerHTML : "";
    var t = form.querySelector("input[name=t]");
    if (t) t.value = String(Date.now());

    var say = function (msg, kind) {
      if (!status) return;
      status.textContent = msg || "";
      status.className = "form-status" + (kind ? " " + kind : "");
    };
    var mark = function (name) {
      form.querySelectorAll(".invalid").forEach(function (n) { n.classList.remove("invalid"); });
      if (!name) return;
      var el = form.querySelector('[name="' + name + '"], [name="' + name + '[]"]');
      if (!el) return;
      var target = el.closest(".chips") || el.closest(".consent") || el;
      target.classList.add("invalid");
      if (el.focus) el.focus({ preventScroll: false });
    };

    // Texts need the consent box; email-only does not
    var phone = form.querySelector("input[name=phone]");
    var sms = form.querySelector("input[name=sms_ok]");
    var email = form.querySelector("input[name=email]");
    var syncContact = function () {
      if (sms && phone) sms.required = phone.value.trim() !== "";
      if (email && phone && form.hasAttribute("data-email-or-phone")) email.required = phone.value.trim() === "";
    };
    if (phone) { phone.addEventListener("input", syncContact); syncContact(); }

    // Photos: pick, drop, preview, remove
    var picked = [];
    var fileInput = form.querySelector("input[type=file]");
    var drop = form.querySelector(".drop");
    var thumbs = form.querySelector(".thumbs");
    var drawThumbs = function () {
      if (!thumbs) return;
      thumbs.innerHTML = "";
      picked.forEach(function (f, i) {
        var d = document.createElement("div");
        d.className = "thumb";
        var im = document.createElement("img");
        im.alt = f.name;
        try { im.src = URL.createObjectURL(f); } catch (e) {}
        var x = document.createElement("button");
        x.type = "button"; x.setAttribute("aria-label", "Remove " + f.name); x.textContent = "×";
        x.addEventListener("click", function () { picked.splice(i, 1); drawThumbs(); });
        d.appendChild(im); d.appendChild(x); thumbs.appendChild(d);
      });
      if (drop) {
        var s = drop.querySelector("small");
        if (s) s.textContent = picked.length ? picked.length + " of " + MAX_PHOTOS + " photos added. Tap to add more." : "Up to " + MAX_PHOTOS + " photos. Fronts and backs of the best cards help most.";
      }
    };
    var addFiles = function (list) {
      Array.prototype.forEach.call(list || [], function (f) {
        if (!/^image\//.test(f.type) && !/\.(heic|heif)$/i.test(f.name)) return;
        if (picked.length < MAX_PHOTOS) picked.push(f);
      });
      if ((list || []).length && picked.length >= MAX_PHOTOS) say("That's the max of " + MAX_PHOTOS + " photos. Email more to info@on-cards.com after you send this.", "work");
      drawThumbs();
    };
    if (fileInput) {
      fileInput.addEventListener("change", function () { addFiles(fileInput.files); fileInput.value = ""; });
    }
    if (drop && fileInput) {
      ["dragenter", "dragover"].forEach(function (ev) { drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.add("over"); }); });
      ["dragleave", "drop"].forEach(function (ev) { drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.remove("over"); }); });
      drop.addEventListener("drop", function (e) { if (e.dataTransfer) addFiles(e.dataTransfer.files); });
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      mark(null); say("");
      syncContact();
      // Chip groups marked data-required need at least one pick
      var missing = null;
      form.querySelectorAll(".chips[data-required]").forEach(function (g) {
        if (!missing && !g.querySelector("input:checked")) missing = g;
      });
      if (!form.checkValidity()) { form.reportValidity(); return; }
      if (missing) {
        missing.classList.add("invalid");
        say(missing.getAttribute("data-required"), "err");
        missing.scrollIntoView({ behavior: "smooth", block: "center" });
        return;
      }

      var fd = new FormData(form);
      if (fileInput) fd.delete(fileInput.name);
      if (btn) { btn.disabled = true; btn.innerHTML = "<span>Sending…</span>"; }
      say(picked.length ? "Getting your photos ready…" : "", picked.length ? "work" : "");

      Promise.all(picked.map(shrink)).then(function (files) {
        files.forEach(function (f) { fd.append(fileInput.name, f, f.name); });
        if (files.length) say("Sending your cards… (photos can take a minute on cell data)", "work");
        return fetch(form.action, { method: "POST", body: fd, headers: { "X-Requested-With": "fetch", "Accept": "application/json" } });
      }).then(function (r) {
        return r.json().catch(function () {
          return { ok: false, message: r.status === 413 ? "Those photos are too big to send at once. Try fewer photos." : "Something went wrong. Please try again, or email info@on-cards.com." };
        });
      }).then(function (res) {
        if (res && res.ok) {
          var done = document.createElement("div");
          done.className = "form-done";
          done.setAttribute("role", "status");
          var h = document.createElement("h3");
          h.innerHTML = form.getAttribute("data-done-title") || "You're <span>in.</span>";
          var p = document.createElement("p");
          p.textContent = res.message;
          done.appendChild(h); done.appendChild(p);
          form.innerHTML = "";
          form.appendChild(done);
          done.scrollIntoView({ behavior: "smooth", block: "center" });
        } else {
          say((res && res.message) || "Something went wrong. Please try again.", "err");
          mark(res && res.field);
          if (btn) { btn.disabled = false; btn.innerHTML = btnText; }
        }
      }).catch(function () {
        say("Couldn't reach the website. Check your connection and try again.", "err");
        if (btn) { btn.disabled = false; btn.innerHTML = btnText; }
      });
    });
  });
})();

/* Logo / brand name: on the homepage, jump all the way back to the top (the header is sticky,
   so a plain #top link didn't move the page). On other pages it goes to the homepage as normal. */
(function () {
  var brand = document.querySelector(".nav .brand");
  if (!brand) return;
  brand.addEventListener("click", function (e) {
    var home = location.pathname === "/" || location.pathname === "/index.html";
    if (!home || e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return;
    e.preventDefault();
    var links = document.querySelector(".nav-links"), toggle = document.querySelector(".nav-toggle");
    if (links && links.classList.contains("open")) {
      links.classList.remove("open");
      if (toggle) { toggle.classList.remove("open"); toggle.setAttribute("aria-expanded", "false"); }
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
    if (location.hash && history.replaceState) history.replaceState(null, "", location.pathname + location.search);
  });
})();
