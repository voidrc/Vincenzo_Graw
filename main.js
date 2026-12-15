(() => {
  "use strict";

  /* ---------- role switch (also via ?role=devops links) ---------- */
  const TITLES = {
    all: "Backend · DevOps · Linux SysAdmin",
    backend: "Backend Developer · Java · Spring Boot · PostgreSQL",
    devops: "DevOps Engineer · Linux · Containers · Automation",
    sysadmin: "Linux System Administrator · Infrastructure · Security Hardening",
  };
  const roleButtons = document.querySelectorAll(".role-switch button");
  const cardsWrap = document.querySelector(".cards");
  const cards = Array.from(cardsWrap.children);

  function setRole(role, push) {
    if (!TITLES[role]) role = "all";
    roleButtons.forEach(b => b.setAttribute("aria-pressed", String(b.dataset.role === role)));
    document.getElementById("role-title").textContent = TITLES[role];

    document.querySelectorAll(".bullets li[data-roles], .skills > div[data-roles]").forEach(el => {
      const on = role === "all" || el.dataset.roles.split(" ").includes(role);
      el.classList.toggle("is-hidden", !on);
    });

    // Relevant project cards first, the rest dimmed.
    const ranked = cards.slice().sort((a, b) => {
      const ra = role === "all" || a.dataset.roles.includes(role) ? 0 : 1;
      const rb = role === "all" || b.dataset.roles.includes(role) ? 0 : 1;
      return ra - rb || cards.indexOf(a) - cards.indexOf(b);
    });
    ranked.forEach(c => {
      c.classList.toggle("is-off", !(role === "all" || c.dataset.roles.includes(role)));
      cardsWrap.appendChild(c);
    });

    if (push) {
      const url = new URL(location.href);
      if (role === "all") url.searchParams.delete("role"); else url.searchParams.set("role", role);
      history.replaceState(null, "", url);
    }
    return role;
  }
  roleButtons.forEach(b => b.addEventListener("click", () => setRole(b.dataset.role, true)));
  setRole(new URLSearchParams(location.search).get("role") || "all", false);

  /* ---------- active section in nav ---------- */
  const navLinks = document.querySelectorAll(".toc a");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          navLinks.forEach(a => a.classList.toggle("active", a.getAttribute("href") === "#" + e.target.id));
        }
      });
    }, { rootMargin: "-40% 0px -55% 0px" });
    document.querySelectorAll("main section").forEach(s => io.observe(s));
  }

  /* ---------- copy email ---------- */
  const copyBtn = document.getElementById("copy-email");
  copyBtn.addEventListener("click", async () => {
    const status = document.getElementById("copy-status");
    try { await navigator.clipboard.writeText(copyBtn.dataset.email); status.textContent = "Email copied."; }
    catch { status.textContent = copyBtn.dataset.email; }
  });

  /* ---------- terminal ---------- */
  const term = document.getElementById("term");
  const body = document.getElementById("term-body");
  const form = document.getElementById("term-form");
  const input = document.getElementById("term-in");
  const history_ = [];
  let hIdx = 0;
  let lastFocus = null;

  const esc = s => s.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const k = s => `<span class="k">${s}</span>`;
  const d = s => `<span class="d">${s}</span>`;

  const C = {
    help: () => [
      "Available commands:",
      `  ${k("whoami")}        who I am`,
      `  ${k("experience")}    work history`,
      `  ${k("projects")}      projects and achievements`,
      `  ${k("skills")}        technical skills`,
      `  ${k("education")}     School-21 and university`,
      `  ${k("contact")}       how to reach me`,
      `  ${k("role")} ${d("&lt;name&gt;")}   switch the page view: all, backend, devops, sysadmin`,
      `  ${k("open")} ${d("&lt;name&gt;")}   open a link: github, f3d, email`,
      `  ${k("clear")}         clear the screen`,
      `  ${k("exit")}          close the terminal`,
      d("Tip: ↑/↓ for history, Tab to autocomplete."),
    ].join("\n"),
    whoami: () => [
      `${k("Samandar Karimov")}`,
      "Backend · DevOps · Linux SysAdmin",
      "Andijan, Uzbekistan · open to relocation and remote",
      "School-21 graduate (Oct 2026)",
    ].join("\n"),
    experience: () => [
      `${k("Apr–Sep 2026")}  Software Development Intern, startup (4 people), Samarkand`,
      "  - Built Logipeek, Vigo and Stay-Go alone: Java/Spring Boot + PostgreSQL",
      "  - JWT auth, Spring Security, RBAC",
      "  - Docker Compose on Servercore servers; fixed Docker/Podman storage driver conflicts",
      "  - Server (old PC) failed: recovered source, moved the team to GitLab",
      `${k("Nov 2026")}      Bug bounty, frontofis.uz (invite-only, 2 weeks)`,
      "  - 5 vulnerabilities reported; details under NDA",
      `${k("Jun–Sep 2023")}  Quality Control Inspector, Trigonal GmbH, Dresden (Work & Travel)`,
    ].join("\n"),
    projects: () => [
      `${k("Sentinel")}         2nd place + Clean Code nomination, National AI Hackathon (Samarkand stage), Feb 2026`,
      "                 Python tool that detects illegal online drug stores",
      `${k("F3D")}              merged PR: alias command (C++) → <a href="https://github.com/f3d-app/f3d/pull/1895" target="_blank" rel="noopener">f3d-app/f3d#1895</a>`,
      `${k("Game server")}      Minecraft for friends: Nginx, SSH hardening, systemd, log rotation, backups`,
      `${k("Drive recovery")}   500 GB LUKS + BTRFS, failing USB-UAS bridge, block-layer recovery`,
      `${k("Security lab")}     attack/defence VMs for hardening and pentest practice`,
      `${k("Harness Agent")}    private self-hosted RAG assistant (Python, LangChain, pgvector)`,
    ].join("\n"),
    skills: () => Array.from(document.querySelectorAll(".skills > div"))
      .map(el => `${k(el.querySelector("dt").textContent.padEnd(19))}${esc(el.querySelector("dd").textContent)}`)
      .join("\n"),
    education: () => [
      `${k("Mar 2024–Oct 2026")}  School-21, Programming (Cyber Security), Samarkand · Certificate`,
      `${k("2022–on leave")}      "Silk Road" International University of Tourism and Cultural Heritage, Hotel Management`,
    ].join("\n"),
    contact: () => [
      `email   <a href="mailto:voidrc_10101@proton.me">voidrc_10101@proton.me</a>`,
      `github  <a href="https://github.com/voidrc" target="_blank" rel="noopener">github.com/voidrc</a>`,
      `${d("linkedin  coming soon")}`,
    ].join("\n"),
    role: (arg) => {
      if (!arg) return `usage: role <all|backend|devops|sysadmin>`;
      if (!TITLES[arg]) return `<span class="err">role: unknown role '${esc(arg)}'</span>`;
      setRole(arg, true);
      return `View switched to ${k(arg)}. Close the terminal to see the page.`;
    },
    open: (arg) => {
      const map = { github: "https://github.com/voidrc", f3d: "https://github.com/f3d-app/f3d/pull/1895", email: "mailto:voidrc_10101@proton.me" };
      if (!map[arg]) return "usage: open <github|f3d|email>";
      window.open(map[arg], "_blank", "noopener");
      return `Opening ${esc(map[arg])} …`;
    },
    ls: () => "experience  projects  skills  education  contact",
    pwd: () => "/home/samandar",
    date: () => new Date().toString(),
    echo: (...a) => esc(a.join(" ")),
    sudo: (...a) => a.join(" ") === "hire-me" || a.join(" ") === "hire me"
      ? `Permission granted. Run ${k("contact")}.`
      : `<span class="err">samandar is not in the sudoers file. This incident will be reported.</span>`,
    clear: () => { body.innerHTML = ""; return null; },
    exit: () => { closeTerm(); return null; },
  };
  C.cat = (f) => C[f] && ["experience", "projects", "skills", "education", "contact"].includes(f) ? C[f]() : `cat: ${esc(f || "")}: No such file`;
  const names = Object.keys(C);

  function print(html, cls) {
    const p = document.createElement("div");
    p.className = "out" + (cls ? " " + cls : "");
    p.innerHTML = html;
    body.appendChild(p);
    body.scrollTop = body.scrollHeight;
  }
  function run(line) {
    const raw = line.trim();
    print(`<span class="c-green">samandar@cv</span>:<span class="c-blue">~</span>$ <span class="cmd">${esc(raw)}</span>`);
    if (!raw) return;
    history_.push(raw); hIdx = history_.length;
    const [cmd, ...args] = raw.split(/\s+/);
    const fn = C[cmd.toLowerCase()];
    if (!fn) return print(`<span class="err">${esc(cmd)}: command not found</span>. Try ${k("help")}.`);
    const out = fn(...args.map(a => a.toLowerCase()));
    if (out != null) print(out);
  }

  function openTerm() {
    lastFocus = document.activeElement;
    term.hidden = false;
    if (!body.childElementCount) {
      print(`Welcome. Type ${k("help")} to see commands.`);
    }
    input.focus();
  }
  function closeTerm() {
    term.hidden = true;
    if (lastFocus) lastFocus.focus();
  }

  document.getElementById("term-open").addEventListener("click", openTerm);
  document.getElementById("term-close").addEventListener("click", closeTerm);
  term.addEventListener("click", e => { if (e.target === term) closeTerm(); });
  form.addEventListener("submit", e => { e.preventDefault(); run(input.value); input.value = ""; });

  input.addEventListener("keydown", e => {
    if (e.key === "ArrowUp" && hIdx > 0) { hIdx--; input.value = history_[hIdx]; e.preventDefault(); }
    else if (e.key === "ArrowDown") { hIdx = Math.min(history_.length, hIdx + 1); input.value = history_[hIdx] || ""; e.preventDefault(); }
    else if (e.key === "Tab") {
      e.preventDefault();
      const v = input.value.trim().toLowerCase();
      const m = names.filter(n => n.startsWith(v));
      if (m.length === 1) input.value = m[0] + " ";
      else if (m.length > 1) print(m.join("  "), "d");
    }
  });

  document.addEventListener("keydown", e => {
    if (e.key === "Escape" && !term.hidden) closeTerm();
    const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName);
    if (e.key === "`" && term.hidden && !typing) { e.preventDefault(); openTerm(); }
  });
})();
