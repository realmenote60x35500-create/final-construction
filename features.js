(function () {
  var header = document.querySelector("header");
  var contact = document.getElementById("contact");
  var hero = document.querySelector(".hero-section");

  function money(n) {
    return "PKR " + Math.round(n).toLocaleString("en-PK");
  }

  var toast = document.createElement("div");
  toast.className = "toast";
  toast.setAttribute("role", "status");
  document.body.appendChild(toast);
  var toastTimer;
  function showToast(text) {
    toast.textContent = text;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toast.classList.remove("show");
    }, 3600);
  }

  if (hero) {
    var band = document.createElement("section");
    band.className = "stats-band";
    band.innerHTML =
      '<div class="section-content stats-grid">' +
      '<div class="stat-item"><b data-count="15" data-suffix="+">0</b><span>Years of experience</span></div>' +
      '<div class="stat-item"><b data-count="300" data-suffix="+">0</b><span>Projects completed</span></div>' +
      '<div class="stat-item"><b data-count="120" data-suffix="">0</b><span>Skilled workers</span></div>' +
      '<div class="stat-item"><b data-count="98" data-suffix="%">0</b><span>Happy clients</span></div>' +
      "</div>";
    hero.parentNode.insertBefore(band, hero.nextSibling);

    var counters = band.querySelectorAll("b");
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var runCount = function (el) {
      var end = Number(el.getAttribute("data-count"));
      var suffix = el.getAttribute("data-suffix");
      if (reduce) {
        el.textContent = end + suffix;
        return;
      }
      var start = null;
      var step = function (t) {
        if (start === null) start = t;
        var p = Math.min((t - start) / 1600, 1);
        var eased = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(end * eased) + suffix;
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (en) {
            if (en.isIntersecting) {
              runCount(en.target);
              io.unobserve(en.target);
            }
          });
        },
        { threshold: 0.6 }
      );
      for (var c = 0; c < counters.length; c++) io.observe(counters[c]);
    } else {
      for (var d = 0; d < counters.length; d++) runCount(counters[d]);
    }
  }

  var RATES = { economy: 2600, standard: 3400, premium: 4600 };
  var SCOPE = { complete: 1, grey: 0.55 };
  var PARTS = {
    complete: [
      ["Structure & masonry", 0.38],
      ["Finishing & paint", 0.24],
      ["Electrical", 0.1],
      ["Plumbing & sanitary", 0.1],
      ["Doors, windows & woodwork", 0.18]
    ],
    grey: [
      ["Excavation & foundation", 0.25],
      ["RCC structure", 0.45],
      ["Brick masonry", 0.3]
    ]
  };

  var FAQS = [
    ["How long does it take to build a house?", "A typical 10 marla house takes about 8 to 12 months from grey structure to finishing. The exact time depends on the design, size and weather."],
    ["Can you build only the grey structure?", "Yes. You can choose grey structure only, or a complete project with finishing, electrical, plumbing and woodwork."],
    ["Can I use my own architect or design?", "Yes. We can build from your drawings, or our team can prepare the architectural and structural design for you."],
    ["How are payments handled?", "Payments are linked to completed stages of the work, such as foundation, roof and finishing, and agreed before the project starts."],
    ["Do you offer a site visit and a free quote?", "Yes. Send us your plot details through the contact form and we will arrange a site visit. You can also use the cost estimator for a quick budget."]
  ];

  if (contact) {
    var est = document.createElement("section");
    est.className = "estimator-section";
    est.id = "estimator";
    est.innerHTML =
      '<h2 class="section-title">Cost Estimator</h2>' +
      '<div class="section-content">' +
      '<div class="est-card">' +
      '<div class="est-form">' +
      "<h3>Plan your budget</h3>" +
      '<div class="est-field"><label for="estArea">Covered area per floor (sq ft)</label><input type="number" id="estArea" min="1" value="1800" /></div>' +
      '<div class="est-two">' +
      '<div class="est-field"><label for="estFloors">Floors</label><select id="estFloors"><option value="1">1 floor</option><option value="2">2 floors</option><option value="3">3 floors</option><option value="4">4 floors</option></select></div>' +
      '<div class="est-field"><label for="estQuality">Quality</label><select id="estQuality"><option value="economy">Economy</option><option value="standard" selected>Standard</option><option value="premium">Premium</option></select></div>' +
      "</div>" +
      '<div class="est-two">' +
      '<div class="est-field"><label for="estScope">Scope</label><select id="estScope"><option value="complete">Complete</option><option value="grey">Grey structure</option></select></div>' +
      '<div class="est-field"><label for="estRate">Rate per sq ft (PKR)</label><input type="number" id="estRate" min="1" value="3400" /></div>' +
      "</div>" +
      "</div>" +
      '<div class="est-result" id="estOut"></div>' +
      "</div>" +
      "</div>";
    contact.parentNode.insertBefore(est, contact);

    var faq = document.createElement("section");
    faq.className = "faq-section";
    faq.id = "faq";
    var items = "";
    for (var q = 0; q < FAQS.length; q++) {
      items += "<details><summary>" + FAQS[q][0] + "</summary><p>" + FAQS[q][1] + "</p></details>";
    }
    faq.innerHTML =
      '<h2 class="section-title">Questions &amp; Answers</h2>' +
      '<div class="section-content"><div class="faq-list">' + items + "</div></div>";
    contact.parentNode.insertBefore(faq, contact);

    var area = document.getElementById("estArea");
    var floors = document.getElementById("estFloors");
    var quality = document.getElementById("estQuality");
    var scope = document.getElementById("estScope");
    var rate = document.getElementById("estRate");
    var out = document.getElementById("estOut");
    var last = "";

    var render = function () {
      var a = Number(area.value);
      var f = Number(floors.value);
      var r = Number(rate.value);
      if (!(a > 0) || !(r > 0)) {
        out.innerHTML = '<div class="est-error">Enter a valid area and rate to see your estimate.</div>';
        last = "";
        return;
      }
      var key = scope.value;
      var effective = r * SCOPE[key];
      var totalArea = a * f;
      var total = totalArea * effective;
      var months = Math.max(3, Math.round(totalArea / (key == "grey" ? 450 : 300)));
      var parts = PARTS[key];
      var rows = "";
      for (var i = 0; i < parts.length; i++) {
        var pct = Math.round(parts[i][1] * 100);
        rows +=
          "<li><div><span>" + parts[i][0] + " (" + pct + "%)</span><strong>" + money(total * parts[i][1]) + '</strong></div><div class="est-track"><i style="width:' + pct + '%"></i></div></li>';
      }
      last =
        "Cost estimate: " + a + " sq ft x " + f + " floor(s), " + quality.options[quality.selectedIndex].text + ", " +
        (key == "grey" ? "grey structure" : "complete") + ", approx " + money(total) + ". Please contact me.";
      out.innerHTML =
        "<small>Estimated total cost</small>" +
        '<b class="est-total">' + money(total) + "</b>" +
        '<ul class="est-meta">' +
        "<li>Total built area<strong>" + totalArea.toLocaleString("en-PK") + " sq ft</strong></li>" +
        "<li>Effective rate<strong>" + money(effective) + " / sq ft</strong></li>" +
        "<li>Approx. duration<strong>" + months + " months</strong></li>" +
        "<li>Scope<strong>" + (key == "grey" ? "Grey structure" : "Complete") + "</strong></li>" +
        "</ul>" +
        '<ul class="est-break">' + rows + "</ul>" +
        '<p class="est-note">Rough planning estimate only. The final quote depends on site survey, material prices and design.</p>' +
        '<button type="button" class="est-btn" id="estQuote">Request this quote</button>';
      document.getElementById("estQuote").onclick = function () {
        var msg = document.querySelector(".contact-form textarea");
        if (msg) msg.value = last;
        contact.scrollIntoView({ behavior: "smooth" });
        setTimeout(function () {
          var nm = document.querySelector('.contact-form input[type="text"]');
          if (nm) nm.focus({ preventScroll: true });
        }, 700);
      };
    };

    quality.addEventListener("change", function () {
      rate.value = RATES[quality.value];
      render();
    });
    area.addEventListener("input", render);
    floors.addEventListener("change", render);
    scope.addEventListener("change", render);
    rate.addEventListener("input", render);
    render();
  }

  var portfolioLink = document.querySelector('.nav-context a[href="#portfolio"]');
  if (portfolioLink && portfolioLink.parentNode) {
    var li2 = document.createElement("li");
    li2.className = "nav-item";
    li2.innerHTML = '<a href="#faq" class="nav-link">FAQ</a>';
    portfolioLink.parentNode.parentNode.insertBefore(li2, portfolioLink.parentNode.nextSibling);
    var li1 = document.createElement("li");
    li1.className = "nav-item";
    li1.innerHTML = '<a href="#estimator" class="nav-link">Estimator</a>';
    portfolioLink.parentNode.parentNode.insertBefore(li1, li2);
  }

  var navLinks = document.querySelectorAll(".nav-link");
  for (var n = 0; n < navLinks.length; n++) {
    navLinks[n].addEventListener("click", function () {
      document.body.classList.remove("show-mobile-menu");
    });
  }

  var bar = document.createElement("div");
  bar.className = "scroll-progress";
  document.body.appendChild(bar);

  var topBtn = document.createElement("button");
  topBtn.type = "button";
  topBtn.className = "to-top";
  topBtn.setAttribute("aria-label", "Back to top");
  topBtn.textContent = "\u2191";
  topBtn.addEventListener("click", function () {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
  document.body.appendChild(topBtn);

  var spyIds = ["about", "services", "engineers", "portfolio", "estimator", "faq", "contact"];
  var ticking = false;
  function onScroll() {
    var y = window.pageYOffset || document.documentElement.scrollTop;
    var h = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.width = (h > 0 ? (y / h) * 100 : 0) + "%";
    if (header) header.classList.toggle("scrolled", y > 20);
    topBtn.classList.toggle("show", y > 600);
    var current = "";
    for (var i = 0; i < spyIds.length; i++) {
      var s = document.getElementById(spyIds[i]);
      if (s && s.getBoundingClientRect().top <= 120) current = spyIds[i];
    }
    var links = document.querySelectorAll(".nav-link");
    for (var j = 0; j < links.length; j++) {
      var href = links[j].getAttribute("href");
      var on = current ? href == "#" + current : href == "#";
      links[j].classList.toggle("active", on);
    }
    ticking = false;
  }
  window.addEventListener(
    "scroll",
    function () {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(onScroll);
      }
    },
    { passive: true }
  );
  window.addEventListener("resize", onScroll);
  onScroll();

  var shots = document.querySelectorAll(".portfolio-image");
  if (shots.length) {
    var box = document.createElement("div");
    box.className = "lightbox";
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-modal", "true");
    box.innerHTML =
      '<button type="button" class="lb-close" aria-label="Close">\u00d7</button>' +
      '<button type="button" class="lb-prev" aria-label="Previous">\u2039</button>' +
      '<button type="button" class="lb-next" aria-label="Next">\u203a</button>' +
      "<figure><img alt=\"\" /><figcaption></figcaption></figure>";
    document.body.appendChild(box);
    var lbImg = box.querySelector("img");
    var lbCap = box.querySelector("figcaption");
    var idx = 0;

    var show = function (i) {
      idx = (i + shots.length) % shots.length;
      lbImg.src = shots[idx].src;
      lbCap.textContent = "Project " + (idx + 1) + " of " + shots.length;
    };
    var openBox = function (i) {
      show(i);
      box.classList.add("open");
      document.body.style.overflow = "hidden";
    };
    var closeBox = function () {
      box.classList.remove("open");
      document.body.style.overflow = "";
    };

    for (var k = 0; k < shots.length; k++) {
      (function (i) {
        shots[i].addEventListener("click", function () {
          openBox(i);
        });
      })(k);
    }
    box.querySelector(".lb-close").addEventListener("click", closeBox);
    box.querySelector(".lb-prev").addEventListener("click", function () {
      show(idx - 1);
    });
    box.querySelector(".lb-next").addEventListener("click", function () {
      show(idx + 1);
    });
    box.addEventListener("click", function (e) {
      if (e.target === box) closeBox();
    });
    document.addEventListener("keydown", function (e) {
      if (!box.classList.contains("open")) return;
      if (e.key == "Escape") closeBox();
      if (e.key == "ArrowLeft") show(idx - 1);
      if (e.key == "ArrowRight") show(idx + 1);
    });
  }
})();
