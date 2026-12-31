// What somebody sees before they are in: four screens about the app, then sign up, the code from the email, and log in.
// "account" is the only part that talks to a server. Until there is one it answers by itself: nothing is sent, the
// password is never kept, and each new account is a cookbook in this browser.
const account = {
  live: false, codes: false, resets: false, CODE: "123456", // the email with 6 numbers. codes: for signing up and for a lost password, resets: only for a lost password
  id: (email) => [...email.trim().toLowerCase()].reduce((n, c) => Math.imul(n ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261).toString(36),
  async signUp(email) { if (store.saved(account.id(email))) throw { code: "taken" }; const n = email.split(/[@+._\d-]/)[0].slice(0, 24); store.begin(account.id(email), n && n[0].toUpperCase() + n.slice(1)); },
  async logIn(email) { const id = account.id(email); await store.open(store.saved(id) ? id : ""); }, async sendCode(email) {}, async newPassword(password) {},
  // Who an invitation is from: { from, face, book, email }, or null when it has run out. Sending one: { sent } or an error.
  async invitation(id) { return null; }, async invite(email, book) { throw { code: "off" }; },
  async check(email, code) { if (code !== account.CODE) throw { code: "wrong" }; },
};
const LONG = 12; // letters a password needs at least
const door = (() => {
  const el = document.querySelector("#door"), $ = (s) => el.querySelector(s), esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const calm = () => motion.less;
  // The onboarding has pictures of its own, never the ones from someone's recipes. Where they come from: PHOTOS in app.js.
  const pic = (n) => `<img src="assets/hello-${n}.jpg" alt="">`, veg = (n, i) => `<img class="veg v${i}" src="assets/veg/${n}.webp" alt="">`, who = (n, i) => `<img class="who w${i}" src="assets/me-${n}.svg" alt="">`;
  const tick = `<svg viewBox="0 0 24 24" aria-hidden="true"><path pathLength="1" d="M5 12.5l4.5 4.5L19 7"/></svg>`;
  const star = `<svg viewBox="0 0 24 24"><path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4L2.8 9.5l6.4-.8z"/></svg>`;
  const SLIDES = [
    { ground: "orange", title: "Just the recipes", text: "Paste a link, save a video into written steps, take a picture of a page or write your own. All your recipes in the same format.",
      art: `<div class="wcard c2">${pic("noodles")}<b>Soy sauce noodles</b></div><div class="wcard c1">${pic("okonomiyaki-grill")}<i>Izakaya</i><b>Okonomiyaki</b></div><div class="wlink"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/></svg><span>https://a-recipe-you-love</span></div>` },
    { ground: "purple", title: "Weekly planner and shared shopping list", text: "Your weekly menu goes straight onto the shopping list. Share it with anyone, so everyone can add what's missing.",
      art: `<div class="wfrom"><b>This week</b>${[["Mon", "agedashi-tofu", "Agedashi tofu"], ["Tue", "noodles", "Soy sauce noodles"], ["Wed", "okonomiyaki-grill", "Okonomiyaki"]].map(([d, p, t]) => `<p><i>${d}</i>${pic(p)}<span>${t}</span></p>`).join("")}</div><div class="wlist"><header><b>Shopping list</b><span class="wbadge"><i>C</i><i>M</i></span></header>${[["Tofu", ""], ["Egg noodles", ""], ["Cabbage", ""], ["Oat milk", "M"], ["Coffee", "C"]].map(([t, by], i) => `<p class="t${i}"><i>${i ? "" : tick}</i><span>${t}</span>${by ? `<em class="by${by}">${by}</em>` : ""}</p>`).join("")}</div>` },
    { ground: "black", title: "Better every time you cook it", text: "Adjust and fine tune at every step. Your note in the continuation of the recipe, fit every dish to your diet, and see what is in season near you.",
      art: `<div class="wdish"><div><b>Okonomiyaki</b><span class="wstars">${`<i>${star}</i>`.repeat(5)}</span></div>${pic("okonomiyaki-wide")}</div><div class="wstep"><b>2</b><div><p>Fry for 5 minutes a side.</p>${[["tall-purple", "Keep the lid on"], ["round-orange", "Medium heat, not high"]].map(([n, t], i) => `<p class="wpin p${i}"><img src="assets/me-${n}.svg" alt=""><span>${t}</span></p>`).join("")}</div></div>` },
    { ground: "lime", title: "Never run out of ideas", text: "See what your friends have been cooking, keep the recipes you like and fill a cookbook together.",
      art: `<div class="wgang">${["tall-purple", "round-orange", "side-black", "small-violet"].map((n, i) => `<span class="g${i}"><img src="assets/me-${n}.svg" alt=""></span>`).join("")}${["noodles-plate", "okonomiyaki-grill"].map((n, i) => `<span class="fly f${i}"><span>${pic(n)}</span></span>`).join("")}</div><div class="wbook"><div>${pic("okonomiyaki-grill")}${pic("beer")}${pic("noodles-plate")}</div><b>Izakaya night</b><span class="wbadge"><i>C</i><i>M</i></span></div>` },
  ];
  // The landing for whoever is not signed in: the characters look up from the bottom edge, never in the colour behind them.
  const CREW = { lime: ["tall-purple", "round-orange", "side-black", "small-rose", "round-violet"], orange: ["tall-violet", "round-lime", "side-black", "small-purple", "round-green"], purple: ["tall-lime", "round-orange", "side-black", "small-rose", "round-lime"], black: ["tall-purple", "round-lime", "side-orange", "small-violet", "round-green"] };
  const start = (ground) => { el.className = `start ${ground}`; el.innerHTML = `<div class="mid">${logo(ground === "black")}<h1>Recipes, shopping and friends in one place</h1><div class="doors"><a class="dbtn" href="#welcome">Sign up</a><a class="dbtn line" href="#login">Sign in</a></div></div><div class="crew" aria-hidden="true">${CREW[ground].map((n, i) => `<span style="--i:${i}"><img src="assets/me-${n}.svg" alt=""></span>`).join("")}</div>`; };
  let at = 0, now = null, mail = "", why = "signup", timer, busy = false;
  const logo = (dark) => `<img class="dlogo" src="assets/logo-${dark ? "white" : "black"}.svg" alt="Cook Book" width="242" height="156">`;

  // Someone who comes in with an invitation sees the same screens, with who invited them on top. They end at the form to join.
  const welcome = (by) => {
    el.innerHTML = `<header><a class="dl" href="#start" aria-label="Back to the first page">${logo(false)}${logo(true)}</a>${by ? `<p class="hostpill"><img src="assets/me-${esc(by.face)}.svg" alt=""><span><b>${esc(by.from)}</b> ${by.home ? "wants to cook with you" : "invited you"}</span></p>` : ""}<a class="dlink" href="${ahead()}">Skip</a></header>
      <div class="slides">${SLIDES.map((s, i) => `<article class="slide s${i}" aria-hidden="true"><div class="art" aria-hidden="true">${s.art}</div><div class="say"><h1>${s.title}</h1><p>${s.text}</p></div></article>`).join("")}</div>
      <footer><div class="steps4" role="group" aria-label="Screens">${SLIDES.map((s, i) => `<button type="button" data-slide="${i}" aria-label="Screen ${i + 1}: ${s.title}"></button>`).join("")}</div><button type="button" class="dbtn next"><span>Next</span></button></footer>`;
    slide(at);
  };
  function slide(i, focus) {
    at = Math.max(0, Math.min(SLIDES.length - 1, i)); el.className = `intro ${SLIDES[at].ground}`;
    el.querySelectorAll(".slide").forEach((s, k) => { s.classList.toggle("on", k === at); s.classList.toggle("past", k < at); s.setAttribute("aria-hidden", k !== at); });
    el.querySelectorAll(".steps4 button").forEach((b, k) => { if (k === at) b.setAttribute("aria-current", "step"); else b.removeAttribute("aria-current"); });
    $(".next span").textContent = at === SLIDES.length - 1 ? (touring() ? `Join ${guest.from}` : "Create my cookbook") : "Next"; if (focus) $(".next").focus({ preventScroll: true });
  }

  const eye = `<svg viewBox="0 0 32 24" aria-hidden="true"><ellipse cx="16" cy="12" rx="13" ry="9.5"/><circle cx="18" cy="12" r="5"/><path d="M4 12c6 6 18 6 24 0M8 15.5l-2 3.5M16 17v4M24 15.5l2 3.5"/></svg>`;
  const email = (v = "") => `<div class="in"><label for="mail">Email</label><input id="mail" type="email" autocomplete="email" autocapitalize="none" spellcheck="false" inputmode="email" value="${esc(v)}" aria-describedby="oops"></div>`;
  const password = (label, fresh) => `<div class="in"><label for="pass">${label}</label><span class="hide"><input id="pass" type="password" autocomplete="${fresh ? "new-password" : "current-password"}" aria-describedby="${fresh ? "long oops" : "oops"}"><button type="button" class="eye" aria-label="Show password" aria-pressed="false">${eye}</button></span>${fresh ? `<small id="long"><i><b></b></i><span>At least ${LONG} characters</span></small>` : ""}</div>`;
  const oops = `<p class="doops" id="oops" role="alert"></p>`, demo = (t) => (account.live ? "" : `<p class="demo">${t}</p>`);
  let guest = null; // the invitation someone came in with
  const touring = () => !!now?.startsWith("join-") && !now.endsWith("/go") && !!guest, ahead = () => (touring() ? `#${now}/go` : "#signup");
  const FORMS = {
    join: () => guest ? `<img class="host" src="assets/me-${esc(guest.face)}.svg" alt=""><h1>${esc(guest.from)} ${guest.home ? "wants to cook together with you" : "invited you to Cook&nbsp;Book"}</h1><p class="lead2">${guest.home ? "Make your own profile. Your recipes, week and shopping list are for both of you." : guest.book ? `Make your own cookbook, and fill “${esc(guest.book)}” together.` : "Make your own cookbook, and swap recipes."}</p>${email(guest.email || mail)}${password("Password", true)}${oops}<button class="dbtn">Join ${esc(guest.from)}</button><p class="alt"><span>Already have an account?</span><a href="#login">Sign in</a></p>`
      : `<h1>This invitation has run out</h1><p class="lead2">Ask your friend for a new one, or start a cookbook of your own.</p><a class="dbtn" href="#signup">Create a cookbook</a><p class="alt"><span>Already have an account?</span><a href="#login">Sign in</a></p>`,
    login: () => `${email(mail)}${password("Password")}${oops}<button class="dbtn">Sign in</button><p class="alt">${account.codes || account.resets ? `<a href="#forgot">Forgot password?</a>` : "<span>New here?</span>"}<a href="#signup">Sign up</a></p>`,
    signup: () => `<h1>Create your account</h1>${email(mail)}${password("Password", true)}${oops}<button class="dbtn">${account.codes ? "Send me a code" : "Create my cookbook"}</button><p class="alt"><span>Already have an account?</span><a href="#login">Sign in</a></p>`,
    code: () => `<h1>Check your email</h1><p class="lead2">${why === "signup" ? `Type the 6 numbers we sent to <b>${esc(mail)}</b>` : `If <b>${esc(mail)}</b> has a cookbook, we sent it 6 numbers. Type them here.`}</p><div class="code"><input id="code" inputmode="numeric" autocomplete="one-time-code" maxlength="6" pattern="[0-9]*" aria-label="Code of 6 numbers" aria-describedby="oops"><div aria-hidden="true">${"<i></i>".repeat(6)}</div></div>${oops}<p class="alt"><button type="button" class="again" disabled></button><a href="#${why === "signup" ? "signup" : "forgot"}">Change email</a></p>${demo(`No email is sent yet. The code is <b>${account.CODE}</b>.`)}`,
    forgot: () => `<h1>Forgot your password?</h1><p class="lead2">We'll email you a code to choose a new one.</p>${email(mail)}${oops}<button class="dbtn">Send me a code</button><p class="alt"><a href="#login">Back to sign in</a></p>`,
    newpass: () => `<h1>Choose a new password</h1>${password("New password", true)}${oops}<button class="dbtn">Save and sign in</button>`,
  };
  const form = (name) => { el.className = "lime gate"; el.innerHTML = `<a class="dback" href="#${["login", "signup", "join"].includes(name) ? "start" : name === "code" && why === "signup" ? "signup" : name === "code" ? "forgot" : "login"}" aria-label="Back"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5M12 19l-7-7 7-7"/></svg></a><div class="mid">${logo(false)}<form class="dform" data-form="${name}" novalidate>${FORMS[name]()}</form></div>`; if (name === "code") again(60); const first = $(name === "code" ? "#code" : "input"); if (first && matchMedia("(hover:hover)").matches || name === "code") first.focus({ preventScroll: true }); };
  function again(s) { clearInterval(timer); const b = $(".again"), say = () => { b.disabled = s > 0; b.textContent = s > 0 ? `Send again in ${s} s` : "Send a new code"; if (s-- <= 0) clearInterval(timer); }; say(); timer = setInterval(() => (b.isConnected ? say() : clearInterval(timer)), 1000); }
  const no = (text, field) => { $("#oops").textContent = text; const box = field && $(field); if (box) { box.setAttribute("aria-invalid", "true"); box.focus(); } };
  const WHY = { wrong: "That code isn't right. Check the last email we sent.", late: "That code is too old. Ask for a new one.", login: "That email and password don't go together.", many: "Too many tries. Wait a few minutes.", taken: "There is already a cookbook with this email. Sign in instead.", same: "That is already your password. Choose another one, or sign in with it.", weak: "That password is easy to guess. Try a few words that don't belong together.", confirm: "This account isn't confirmed yet. Open the link in the email you got.", email: "That email address doesn't work. Check it for typos.", offline: "Cook Book can't be reached. Check your connection and try again.", other: "Something went wrong. Try again." };

  async function send(f) {
    if (busy) return; const name = f.dataset.form, m = $("#mail")?.value.trim(), p = $("#pass")?.value; $("#oops").textContent = ""; f.querySelectorAll("[aria-invalid]").forEach((x) => x.removeAttribute("aria-invalid"));
    if (m !== undefined && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(m)) return no("Type your email, like name@example.com", "#mail");
    if (p !== undefined && !p) return no("Type your password", "#pass");
    if (["signup", "join", "newpass"].includes(name) && p.length < LONG) return no(`Your password needs ${LONG - p.length} more ${LONG - p.length === 1 ? "character" : "characters"}.`, "#pass");
    if (m) mail = m; busy = true; f.classList.add("busy");
    try {
      if (name === "signup" || name === "join") { await account.signUp(mail, p); if (!account.codes) return done(name === "join" && guest?.took !== false ? `You and ${guest.from} ${guest.home ? "cook together now" : "are friends now"}` : "Your cookbook is ready"); why = "signup"; to("#code"); }
      else if (name === "forgot") { await account.sendCode(mail); why = "forgot"; to("#code"); }
      else if (name === "login") { await account.logIn(mail, p); done("Welcome back"); }
      else if (name === "newpass") { await account.newPassword(p); done("New password saved"); }
      else if (name === "code") {
        const c = $("#code").value; if (c.length < 6) return no("The code has 6 numbers.", "#code");
        await account.check(mail, c); if (why === "forgot") return to("#newpass", why = "ready"); f.querySelector(".code").classList.add("yes"); await new Promise((r) => setTimeout(r, calm() ? 0 : 620)); if (now === "code") done("Your cookbook is ready");
      }
    } catch (e) {
      no(WHY[e?.code] || WHY.other, name === "code" ? "#code" : ["taken", "email", "confirm"].includes(e?.code) ? "#mail" : "#pass"); const c = $(".code"); if (c) { c.classList.remove("no"); void c.offsetWidth; c.classList.add("no"); $("#code").value = ""; cells(); }
    } finally { busy = false; f.classList.remove("busy"); }
  }
  // The invitation is looked up first. Until then there is only the logo, so that nothing jumps.
  function join(name) {
    const id = name.slice(5).split("/")[0], go1 = () => { if (name.endsWith("/go") || !guest) { form("join"); if (guest) $(".dback").href = `#join-${id}`; } else welcome(guest); };
    if (guest?.id === id) return go1();
    el.className = "lime gate"; el.innerHTML = `<div class="mid">${logo(false)}<p class="lead2" role="status">Opening your invitation</p></div>`;
    account.invitation(id).catch(() => null).then((x) => { if (now !== name) return; guest = x; if (x) x.id = id; account.guest = x; at = 0; go1(); });
  }
  const to = (h) => { location.hash = h; };
  function done(text) { mail = ""; why = "signup"; at = 0; door.onin(text); }
  const cells = () => { const v = $("#code").value; $(".code div").querySelectorAll("i").forEach((c, i) => { c.textContent = v[i] || ""; c.classList.toggle("cur", i === Math.min(v.length, 5)); }); };

  el.addEventListener("click", (e) => {
    const s = e.target.closest("[data-slide]"); if (s) return slide(+s.dataset.slide);
    if (e.target.closest(".next")) return at === SLIDES.length - 1 ? to(ahead()) : slide(at + 1);
    const b = e.target.closest(".eye"); if (b) { const open = $("#pass").type === "password"; $("#pass").type = open ? "text" : "password"; b.setAttribute("aria-pressed", open); b.setAttribute("aria-label", open ? "Hide password" : "Show password"); return $("#pass").focus(); }
    if (e.target.closest(".again")) { const f = $("form"); $("#oops").textContent = ""; account.sendCode(mail).then(() => { if (f.isConnected) again(60); }, () => no(WHY.many)); }
  });
  // The characters take off when the mouse touches them: up, a salto or two in the air, and a soft landing. The ones beside them hop.
  // The browser's own bars take the colour of the page, so that it fills the whole phone.
  const tint = document.querySelector("meta[name=theme-color]"), hero = document.querySelector("#hero"), paint = () => { const on = [el, hero].find((x) => !x.hidden), c = on ? getComputedStyle(on).getPropertyValue("--bg").trim() : ""; document.documentElement.style.backgroundColor = c; tint.content = c || (document.documentElement.classList.contains("night") ? "#000000" : "#ffffff"); };
  const seen = new MutationObserver(paint); for (const x of [el, hero]) seen.observe(x, { attributes: true, attributeFilter: ["class", "hidden"] }); seen.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  // What is really on the screen, for the phones whose own measure leaves out the part under their bar.
  const tall = () => document.documentElement.style.setProperty("--tall", `${innerHeight}px`); tall(); addEventListener("resize", tall);
  // A page that was open while Cook Book got a new version asks for pictures that are gone. It then loads itself again, once.
  el.addEventListener("error", (e) => { if (e.target.tagName !== "IMG") return; try { if (sessionStorage.again) return; sessionStorage.again = 1; } catch { return; } location.reload(); }, true);
  let turnTo = 1;
  function salto(box, alone) {
    const img = box.firstElementChild; if (calm() || img.dataset.up) return; img.dataset.up = 1; turnTo = -turnTo;
    const high = Math.min(innerHeight * .42, box.offsetHeight * 1.9) * (.8 + Math.random() * .3), spin = turnTo * (high > 230 && Math.random() > .5 ? 720 : 360), side = turnTo * box.offsetWidth * .35, soft = "cubic-bezier(.45,0,.75,.5)";
    box.style.zIndex = 2;
    img.animate([
      { transform: "none", easing: "ease-out" }, { transform: "translateY(5%) scale(1.1,.86)", offset: .1, easing: "cubic-bezier(.15,.7,.4,1)" },
      { transform: `translate(${side}px,${-high}px) rotate(${spin * .55}deg) scale(1)`, offset: .5, easing: soft },
      { transform: `translate(0,0) rotate(${spin}deg) scale(1)`, offset: .84, easing: "ease-out" }, { transform: `translateY(5%) rotate(${spin}deg) scale(1.1,.87)`, offset: .91, easing: "ease-out" }, { transform: `rotate(${spin}deg)` },
    ], { duration: 1050 + Math.abs(spin) * .35 }).finished.catch(() => {}).then(() => { delete img.dataset.up; box.style.zIndex = ""; });
    if (!alone) for (const b of [box.previousElementSibling, box.nextElementSibling]) if (b && !b.firstElementChild.dataset.up) b.firstElementChild.animate([{ transform: "none" }, { transform: "translateY(-9%)" }, { transform: "none" }], { duration: 380, delay: 90, easing: "ease-out" });
  }
  // A finger can't hover. So they jump for it: a few of them once the page is there, and all of them when a button is tapped, just before the next page.
  let leaving = false, showing = 0;
  const jumps = (order, gap) => order.forEach((n, i) => setTimeout(() => { const box = el.querySelectorAll(".crew span")[n]; if (box) salto(box, true); }, i * gap));
  const greet = () => { clearTimeout(showing); if (!calm() && matchMedia("(hover:none)").matches) showing = setTimeout(() => { if (now === "start" && !leaving) jumps([1, 3, 2], 260); }, 1700); };
  el.addEventListener("click", (e) => {
    const b = e.target.closest(".doors .dbtn"); if (!b || calm() || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault(); if (leaving) return; leaving = true; clearTimeout(showing); hand.tick(); jumps([2, 1, 3, 0, 4], 70);
    setTimeout(() => { leaving = false; if (now === "start") to(b.getAttribute("href")); }, 950);
  });
  el.addEventListener("pointerover", (e) => { const box = e.target.closest(".crew span"); if (box && !box.contains(e.relatedTarget)) salto(box); });
  document.querySelector("#hero").addEventListener("pointerover", (e) => { const box = e.target.closest(".huddle span"); if (box && !box.contains(e.relatedTarget)) salto(box); });
  // The rule for a password shows while its field is in use. It leaves after a press has ended, so that the button under it stays put.
  let down = false; const tuck = () => { const box = $(".in.tip"); if (box && !box.contains(document.activeElement)) box.classList.remove("tip"); };
  el.addEventListener("focusin", (e) => { if (e.target.id === "pass" && $("#long")) e.target.closest(".in").classList.add("tip"); });
  el.addEventListener("focusout", () => setTimeout(() => { if (!down) tuck(); }, 0));
  addEventListener("pointerdown", () => { down = true; }, true);
  for (const end of ["pointerup", "pointercancel"]) addEventListener(end, () => { down = false; setTimeout(tuck, 60); }, true);
  el.addEventListener("submit", (e) => { e.preventDefault(); e.stopPropagation(); send(e.target); });
  el.addEventListener("input", (e) => {
    e.stopPropagation(); e.target.removeAttribute("aria-invalid"); $("#oops").textContent = "";
    if (e.target.id === "code") { e.target.value = e.target.value.replace(/\D/g, "").slice(0, 6); cells(); if (e.target.value.length === 6) send($("form")); }
    if (e.target.id === "pass" && $("#long")) { const n = Math.min(1, e.target.value.length / LONG); $("#long b").style.transform = `scaleX(${n})`; $("#long").classList.toggle("ok", n === 1); }
  });
  addEventListener("keydown", (e) => { if (now !== "welcome" && !touring() || e.altKey || e.metaKey || e.ctrlKey) return; if (e.key === "ArrowRight") slide(at + 1); if (e.key === "ArrowLeft") slide(at - 1); });
  let x0 = null, y0 = 0; // a swipe on the phone
  el.addEventListener("touchstart", (e) => { x0 = (now === "welcome" || touring()) && e.touches.length === 1 ? e.touches[0].clientX : null; y0 = e.touches[0].clientY; }, { passive: true });
  el.addEventListener("touchend", (e) => { if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null; if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.4) slide(at + (dx < 0 ? 1 : -1)); }, { passive: true });

  return {
    crew: (ground) => CREW[ground], salto, onin() {}, is: (name) => name === "start" || name === "welcome" || name.startsWith("join-") || (name !== "join" && Object.hasOwn(FORMS, name) && (account.codes || account.resets || !["code", "forgot", "newpass"].includes(name))),
    show(name, ground) {
      if (name === now) return; if (name === "code" && !mail) return void location.replace("#signup"); if (name === "newpass" && why !== "ready") return void location.replace("#forgot");
      clearInterval(timer); el.hidden = false; if (name === "start") { at = 0; start(ground); greet(); } else if (name === "welcome") welcome(); else if (name.startsWith("join-")) { now = name; join(name); } else form(name); scrollTo({ top: 0, behavior: "instant" }); now = name; if (name === "code") cells(); document.documentElement.classList.add("out");
    },
    hide() { if (!now) return; now = null; clearInterval(timer); el.hidden = true; el.innerHTML = ""; document.documentElement.classList.remove("out"); },
  };
})();
