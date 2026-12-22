"use strict";

// Email inquiry draft. Self-contained: one script tag, one stylesheet, one text file.
//
//   <script src="inquiry.js" defer data-lang="ko" data-to="name@example.com"
//     data-text="inquiry-ko.json" data-css="inquiry.css" data-endpoint="https://…/api/inquiry/draft"></script>
//
// Any link or button with data-inquiry="training|deployment|technology|pilot|" opens the
// draft; without this script its href (mailto: or #contact) still works. data-inquiry-blank
// ignores the chat. A chat on the page can offer its conversation:
//   window.FalconChat = { conversation() { return {
//     history: [{answer_id}],              stored answers, oldest first
//     turns: [{q, a, answer_id?}],         as shown; answer_id "" or null: the server has no copy
//     unanswered: ["…"],                   optional: questions without a usable answer
//     intake: {team, task, equipment, data, goal, timing},   optional: what the visitor told us
//   } } }
// and call FalconInquiry.open({ topic, note, blank, intake, unanswered }). The last two
// replace what conversation() returns. An opened draft sends "falcon:inquiry-open".
//
// The buttons carry neutral icons drawn below, in the colour of the text. Gmail and Outlook
// have no logo: both companies ask for permission first (docs/BRAND_ASSETS.md). Once it is
// there, data-logo-gmail="…" and data-logo-outlook="…" on the script tag, each the address
// of the official file, put the logo in place of the icon. If the file fails, the icon stays.
//
// Nothing is emailed from here: the visitor copies the draft or opens it in a mail
// program. Text from the server goes into textareas only, the recipient comes from
// the script tag, and the draft is kept in memory only.
(function () {
  var script = document.currentScript;
  if (!script || !window.HTMLDialogElement || !window.fetch) return;
  var config = script.dataset;

  // Longest URL that each way of sending takes, measured on the finished link.
  //   mailto   Chrome on Windows ignores links over 2,046 characters. Phones and Macs have
  //            no such published limit, so they get the whole message, and it is copied too.
  //   gmail    signed out, Google's sign-in page fails between 5,000 and 6,000.
  //   outlook  signed out, Microsoft's sign-in redirect fails between 2,500 and 3,000.
  var SAFE_MAILTO = 1900;
  var LIMIT = { mailto: /Windows/.test(navigator.userAgent) ? SAFE_MAILTO : 8000, gmail: 4500, outlook: 2000 };
  var WAIT_MS = 14000; // the server gives up after about 9 s
  var INTAKE = ["team", "task", "equipment", "data", "goal", "timing"];
  var MAX_ANSWER = 320; // characters of an answer in a draft made in the browser

  var text = null;
  var ui = null;
  var draft = null; // { key, edited }
  var request = null;
  var copiedByHand = false;
  var oldServer = false; // the answer server does not know "intake" and "unanswered" yet

  var phone = window.matchMedia("(pointer: coarse)").matches;

  function say(key, values) {
    return String(text[key] || "").replace(/\{(\w+)\}/g, function (all, name) {
      return values && name in values ? values[name] : all;
    });
  }

  function el(tag, props, children) {
    var node = document.createElement(tag);
    Object.keys(props || {}).forEach(function (name) {
      if (name === "text") node.textContent = props.text;
      else if (name in node && name !== "list") node[name] = props[name];
      else node.setAttribute(name, props[name]);
    });
    (children || []).forEach(function (child) { node.append(child); });
    return node;
  }

  // From Lucide v0.468.0 (https://lucide.dev), ISC License, copyright Lucide Contributors.
  // Parts are held by Cole Bemis 2013-2022 as part of Feather (MIT).
  var ICONS = {
    copy: ["M10 8h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H10a2 2 0 0 1-2-2V10a2 2 0 0 1 2-2Z", "M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"],
    mail: ["M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z", "m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"],
    share: ["M15 5a3 3 0 1 0 6 0 3 3 0 1 0-6 0", "M3 12a3 3 0 1 0 6 0 3 3 0 1 0-6 0", "M15 19a3 3 0 1 0 6 0 3 3 0 1 0-6 0", "m8.59 13.51 6.83 3.98", "m15.41 6.51-6.82 3.98"],
    tab: ["M7 7h10v10", "M7 17 17 7"],
  };

  // Decoration beside a text label, so hidden from screen readers.
  function icon(name, logo) {
    var space = "http://www.w3.org/2000/svg";
    var svg = document.createElementNS(space, "svg");
    svg.setAttribute("class", "iq-icon");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("aria-hidden", "true");
    ICONS[name].forEach(function (d) {
      var path = document.createElementNS(space, "path");
      path.setAttribute("d", d);
      svg.append(path);
    });
    if (!logo) return svg;
    var image = el("img", { className: "iq-icon", alt: "", width: 20, height: 20 });
    image.onerror = function () { image.replaceWith(svg); };
    image.src = logo;
    return image;
  }

  /* ---- The draft as text ---- */

  // Own keys only: a server value such as "__proto__" must not count as a topic.
  function known(topic) { return Object.prototype.hasOwnProperty.call(text.topics, topic) ? topic : ""; }

  function clean(value, max, oneLine) {
    var out = typeof value === "string" ? value.replace(/\r\n?/g, "\n").replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, " ").trim() : "";
    if (oneLine) out = out.replace(/\s+/g, " ");
    return out.slice(0, max);
  }

  function list(value, max) { return Array.isArray(value) ? value.slice(0, max) : []; }

  // Same shape as the server's answer, whatever arrived.
  function normalize(raw) {
    var fields = {};
    Object.keys(text.labels).forEach(function (key) { fields[key] = clean(raw.fields && raw.fields[key], 400, true); });
    return {
      topic: known(raw.topic) || "other",
      subject: clean(raw.subject, 150, true),
      summary: clean(raw.summary, 1200),
      fields: fields,
      questions: list(raw.questions, 5).map(function (q) { return clean(q, 500, true); }).filter(Boolean),
      discussed: list(raw.discussed, 5).map(function (turn) {
        return { q: clean(turn && turn.q, 500, true), a: clean(turn && turn.a, 1500) };
      }).filter(function (turn) { return turn.q; }),
      note: clean(raw.discussed_note, 300, true) || text.format.chatNotice,
    };
  }

  // What the visitor typed for us, one line each.
  function cleanIntake(raw) {
    var out = {};
    INTAKE.forEach(function (key) {
      var value = clean(raw && raw[key], 300, true);
      if (value) out[key] = value;
    });
    return out;
  }

  function cleanList(raw) {
    return list(raw, 50).map(function (q) { return clean(q, 500, true); }).filter(function (q, i, all) {
      return q && all.lastIndexOf(q) === i;
    }).slice(-5); // the latest matter most
  }

  // Answers carry citations and light markup that make no sense in an email.
  function plain(answer) {
    var out = answer
      .replace(/\[(\d{1,2}(?:\s*,\s*\d{1,2})*)\]/g, "")
      .replace(/\[([^\]\n]+)\]\((https?:[^\s)]+)\)/g, "$1 ($2)")
      .replace(/\*\*|`|^#{1,6}\s+/gm, "")
      .replace(/ +([.,])/g, "$1")
      .replace(/[ \t]+/g, " ")
      .replace(/\n{2,}/g, "\n")
      .trim();
    if (out.length <= MAX_ANSWER) return out;
    var cut = out.slice(0, MAX_ANSWER);
    var stop = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf(".\n"), cut.lastIndexOf("\n"));
    return cut.slice(0, stop > MAX_ANSWER / 3 ? stop + 1 : MAX_ANSWER).trim() + text.format.shortened;
  }

  function fromPage(topic, chat, note) {
    // Without a list of unanswered questions every question goes in, as before.
    var asked = chat.unanswered.length || chat.known ? chat.unanswered.slice() : chat.turns.map(function (turn) { return turn.q; });
    if (note && asked.indexOf(note) < 0) asked.push(note);
    return normalize({
      topic: topic,
      subject: localSubject(topic, chat.intake),
      summary: chat.turns.length ? text.format.chatSummary : "",
      questions: asked.slice(-5),
      discussed: chat.turns.slice(-5).map(function (turn) { return { q: turn.q, a: plain(turn.a) }; }),
    });
  }

  // "Team training inquiry: ACME robotics", as long as it stays readable in an inbox.
  function localSubject(topic, intake) {
    var subject = text.topics[known(topic) || "other"].subject;
    var who = intake.team || intake.task || "";
    return who && (subject + ": " + who).length <= 60 ? subject + ": " + who : subject;
  }

  // Is this question already in the draft, perhaps in other words? Compares letter pairs,
  // which works for Korean and English alike.
  function pairs(value) {
    var bare = value.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
    var out = {};
    for (var i = 0; i < bare.length - 1; i += 1) out[bare.slice(i, i + 2)] = true;
    return Object.keys(out);
  }
  function covered(question, data) {
    var there = {};
    pairs([data.subject, data.summary].concat(data.questions).join(" ")).forEach(function (pair) { there[pair] = true; });
    var own = pairs(question);
    return own.length > 0 && own.filter(function (pair) { return there[pair]; }).length / own.length >= 0.6;
  }

  // The visitor's own words win. An older server does not see the open questions, so they are
  // added here; the present one has weighed them and leaves out what is not about the request.
  function complete(data, chat, note, weighed) {
    data.typed = chat.intake;
    Object.keys(chat.intake).forEach(function (key) { data.fields[key] = chat.intake[key]; });
    if (weighed) return data;
    var open = note && chat.unanswered.indexOf(note) < 0 ? chat.unanswered.concat(note) : chat.unanswered;
    var missing = open.filter(function (q) { return !covered(q, data); });
    data.questions = data.questions.slice(0, Math.max(0, 5 - missing.length)).concat(missing).slice(-5);
    return data;
  }

  function compose(data, asTopic) {
    var topic = text.topics[known(asTopic) || data.topic];
    var f = text.format;
    var used = {};
    // The task and the goal are often the same sentence: keep the fuller one once.
    var bare = function (value) { return value.replace(/[\s.,]/g, "").toLowerCase(); };
    var task = bare(data.fields.task);
    var goal = bare(data.fields.goal);
    var typed = data.typed || {};
    // A typed answer stays on its own line; only an exact copy next to it goes.
    if (task && task === goal && !(typed.task && typed.goal)) data.fields[typed.goal ? "task" : "goal"] = "";
    var same = Boolean(task && goal) && !typed.task && !typed.goal && (task.indexOf(goal) >= 0 || goal.indexOf(task) >= 0);
    if (same && goal.length > task.length) data.fields.task = data.fields.goal;
    var lines = [f.greeting, ""];
    if (data.summary) lines.push(data.summary, "");
    lines.push(f.details);
    if (topic.name) lines.push("- " + f.topic + ": " + topic.name);
    topic.fields.forEach(function (field) {
      used[field[0]] = true;
      if (same && field[0] === "goal") return;
      lines.push("- " + field[1] + ": " + (data.fields[field[0]] || ""));
    });
    Object.keys(text.labels).forEach(function (key) {
      if (!used[key] && data.fields[key] && !(same && key === "goal")) lines.push("- " + text.labels[key] + ": " + data.fields[key]);
    });
    if (data.questions.length) {
      lines.push("", f.questions);
      data.questions.forEach(function (q, i) { lines.push(i + 1 + ". " + q); });
    }
    lines.push("", f.reply, "- " + f.name + ": ", "- " + f.contact + ": ");
    var chat = data.discussed.map(function (turn) {
      return f.q + ": " + turn.q + (turn.a ? "\n" + f.a + ": " + turn.a : "");
    });
    return {
      subject: data.subject || topic.subject,
      body: lines.join("\n"),
      chat: chat.length ? [f.chat, data.note, ""].concat(chat.join("\n\n")).join("\n") : "",
    };
  }

  /* ---- What will be sent ---- */

  function message() {
    var body = ui.body.value.trim();
    if (ui.include.checked && ui.chat.value.trim()) body += "\n\n" + ui.chat.value.trim();
    return { subject: ui.subject.value.replace(/\s+/g, " ").trim(), body: body };
  }

  function everything() {
    var mail = message();
    return text.format.to + ": " + config.to + "\n" + text.format.subject + ": " + mail.subject + "\n\n" + mail.body;
  }

  function encode(value) {
    // encodeURIComponent throws on half of a surrogate pair, which an edit can leave behind.
    return encodeURIComponent(value.replace(/[\ud800-\udbff](?![\udc00-\udfff])|(^|[^\ud800-\udbff])[\udc00-\udfff]/g, "$1"));
  }

  var LINKS = {
    mailto: function (to, subject, body) { return "mailto:" + to + "?subject=" + encode(subject) + "&body=" + encode(body.replace(/\n/g, "\r\n")); },
    gmail: function (to, subject, body) { return "https://mail.google.com/mail/?tf=cm&to=" + encode(to) + "&su=" + encode(subject) + "&body=" + encode(body.replace(/\n/g, "\r\n")); },
    outlook: function (to, subject, body) { return "https://outlook.office.com/mail/deeplink/compose?to=" + encode(to) + "&subject=" + encode(subject) + "&body=" + encode(body.replace(/\n/g, "\r\n")); },
  };

  // The whole message if it fits, else as many whole lines as fit and a note that says so.
  function linkFor(kind, mail) {
    var whole = LINKS[kind](config.to, mail.subject, mail.body);
    if (whole.length <= LIMIT[kind]) return { href: whole, short: false };
    var subject = mail.subject;
    var build = function (lines) {
      return LINKS[kind](config.to, subject, (lines.length ? lines.join("\n") + "\n\n" : "") + text.truncated);
    };
    while (build([]).length > LIMIT[kind]) subject = subject.slice(0, Math.floor(subject.length * 0.8));
    var lines = mail.body.split("\n");
    var count = 0;
    while (count < lines.length && build(lines.slice(0, count + 1)).length <= LIMIT[kind]) count += 1;
    return { href: build(lines.slice(0, count)), short: true };
  }

  function refresh() {
    var mail = message();
    var long = [];
    [["mailto", say("nameMailApp")], ["gmail", "Gmail"], ["outlook", "Outlook"]].forEach(function (pair) {
      var link = ui[pair[0]];
      if (!link) return;
      var made = linkFor(pair[0], mail);
      link.href = made.href;
      link.dataset.short = made.short ? "1" : "";
      link.dataset.copy = made.short || pair[0] !== "mailto" || made.href.length > SAFE_MAILTO ? "1" : "";
      if (made.short) long.push(pair[1]);
    });
    // A usual draft is too long for some of these, so this is a plain hint, not a warning.
    ui.long.textContent = long.length ? say("longNote", { names: long.join(", ") }) : say("webNote");
    ui.long.hidden = !long.length && !ui.gmail;
    copiedByHand = false;
    ui.manual.hidden = true;

    var blanks = (ui.body.value.match(/^- [^\n]+: *$/gm) || []).filter(function (line) {
      return line.indexOf("- " + text.format.name + ":") && line.indexOf("- " + text.format.contact + ":");
    });
    ui.blanks.hidden = !blanks.length;
    ui.blankList.replaceChildren.apply(ui.blankList, blanks.map(function (line) {
      var label = line.slice(2).replace(/: *$/, "");
      return el("li", {}, [el("button", { type: "button", text: label.replace(/\(.*\)$/, ""), onclick: function () { fill(line); } })]);
    }));
  }

  // Put the cursor at the end of a blank line and make sure that line is visible.
  function fill(line) {
    var at = ("\n" + ui.body.value + "\n").indexOf("\n" + line + "\n");
    if (at < 0) return;
    var end = at + line.length;
    ui.body.focus();
    ui.body.setSelectionRange(end, end);
    var before = ui.body.value.slice(0, end);
    ui.body.scrollTop = Math.max(0, ui.body.scrollHeight * (before.length / ui.body.value.length) - ui.body.clientHeight / 2);
  }

  /* ---- Copying ---- */

  // Works inside a click even when the page is about to lose focus to a new tab.
  function copyNow(value) {
    var box = el("textarea", { value: value, readOnly: true, className: "iq-offscreen" });
    var back = document.activeElement;
    ui.dialog.append(box);
    box.select();
    box.setSelectionRange(0, value.length);
    var done = false;
    try { done = document.execCommand("copy"); } catch (error) { /* refused */ }
    box.remove();
    if (back && back.focus) back.focus({ preventScroll: true });
    return done;
  }

  function showManual(value, key) {
    ui.manual.hidden = false;
    ui.manualNote.textContent = say(key);
    ui.manualText.value = value;
    ui.manualText.focus();
    ui.manualText.select();
    ui.status.textContent = "";
    ui.live.textContent = say(key);
  }

  function copy(value, done) {
    var good = function () { ui.manual.hidden = true; tell(say(done)); };
    var bad = function () { if (copyNow(value)) good(); else showManual(value, "manual"); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(value).then(good, bad);
    else bad();
  }

  function tell(words) {
    ui.status.textContent = "";
    window.setTimeout(function () { ui.status.textContent = words; }, 30);
  }

  function openLink(event) {
    var link = event.currentTarget;
    var short = Boolean(link.dataset.short);
    if (!link.dataset.copy) { tell(say("opened")); return; }
    var body = message().body;
    if (!copyNow(body) && short && !copiedByHand) {
      // Never open a shortened email without the full text in the visitor's hands.
      event.preventDefault();
      copiedByHand = true;
      showManual(body, "manualThenOpen");
      return;
    }
    tell(say(short ? "openedShort" : "openedCopied"));
  }

  /* ---- The window ---- */

  function build() {
    var id = "inquiry-";
    ui = {};
    var field = function (key, node) {
      node.id = id + key;
      ui[key] = node;
      node.addEventListener("input", function () { draft.edited = true; refresh(); });
      return [el("label", { htmlFor: node.id, text: say(key === "chat" ? "chatLabel" : key) }), node];
    };
    var way = function (name, label, logo) { return [icon(name, logo), el("span", { text: label })]; };
    var action = function (key, name, label, extra, logo) {
      ui[key] = el("a", Object.assign({ className: "iq-button", href: "#", onclick: openLink }, extra), way(name, label, logo));
      return el("li", {}, [ui[key]]);
    };
    var web = { target: "_blank", rel: "noopener noreferrer" };

    ui.title = el("h2", { id: id + "title", tabIndex: -1, text: say("title") });
    ui.working = el("div", { className: "iq-working", hidden: true }, [
      el("p", { text: say("working") }), el("div", { className: "iq-bar" }),
      ui.skip = el("button", { type: "button", className: "iq-button", text: say("skip") }),
    ]);
    ui.note = el("p", { className: "iq-note", hidden: true });
    ui.kept = el("p", { className: "iq-note", hidden: true }, [say("kept") + " ", ui.rebuild = el("button", { type: "button", className: "iq-text", text: say("rebuild") })]);
    ui.include = el("input", { type: "checkbox", id: id + "include", checked: true, onchange: refresh });
    ui.chatPart = el("div", { className: "iq-chat" }, [
      el("label", { className: "iq-switch", htmlFor: id + "include" }, [ui.include, say("includeChat")]),
      ui.chatEdit = el("details", {}, [el("summary", { text: say("editChat") })].concat(field("chat", el("textarea", { rows: 8 })))),
    ]);
    ui.include.addEventListener("change", function () { draft.edited = true; ui.chatEdit.hidden = !ui.include.checked; });
    ui.blankList = el("ul");
    ui.blanks = el("div", { className: "iq-blanks" }, [el("p", { id: id + "blanks" }, [el("strong", { text: say("blanks") }), " " + say("blanksHint")]), ui.blankList]);
    ui.blankList.setAttribute("aria-labelledby", id + "blanks");

    ui.copyDraft = el("button", { type: "button", className: "iq-button", onclick: function () { copy(everything(), "copied"); } }, way("copy", say("copy")));
    var ways = [el("li", {}, [ui.copyDraft]), action("mailto", "mail", say("mailApp"))];
    if (phone) ways.reverse(); // on a phone the mail app is the shortest way
    ways[0].firstChild.classList.add("is-main");
    if (phone && navigator.share) {
      ways.push(el("li", {}, [el("button", { type: "button", className: "iq-button", onclick: function () {
        navigator.share({ title: message().subject, text: everything() }).catch(function (error) {
          if (error.name !== "AbortError") tell(say("shareFailed"));
        });
      } }, way("share", say("share")))]));
    }
    // Gmail and Outlook ignore a prepared message in a phone browser.
    if (!phone) ways.push(action("gmail", "tab", say("gmail"), web, config.logoGmail), action("outlook", "tab", say("outlook"), web, config.logoOutlook));

    ui.long = el("p", { className: "iq-small" });
    ui.manualNote = el("p");
    ui.manualText = el("textarea", { rows: 6, readOnly: true, id: id + "manual" });
    ui.manual = el("div", { className: "iq-manual", hidden: true }, [ui.manualNote, el("label", { htmlFor: id + "manual", text: say("manualLabel") }), ui.manualText]);
    ui.status = el("p", { className: "iq-status", role: "status" });

    ui.form = el("div", { className: "iq-form" }, [
      el("div", { className: "iq-edit" }, [ui.note, ui.kept]
        .concat(field("subject", el("input", { type: "text", maxLength: 150, autocomplete: "off" })), field("body", el("textarea", { rows: 14 })), [ui.blanks, ui.chatPart])),
      el("div", { className: "iq-send" }, [
        el("h3", { text: say("send") }),
        el("ul", { className: "iq-ways" }, ways),
        ui.status, ui.manual, ui.long,
        el("p", { className: "iq-address" }, [say("address") + " ", el("strong", { text: config.to }), " ",
          el("button", { type: "button", className: "iq-text", text: say("copyAddress"), onclick: function () { copy(config.to, "copiedAddress"); } })]),
        el("p", { className: "iq-small", text: say("naver") }),
      ]),
    ]);
    ui.live = el("p", { className: "iq-offscreen", role: "status" });
    ui.dialog = el("dialog", { className: "iq-dialog" }, [
      el("div", { className: "iq-head" }, [ui.title, el("button", { type: "button", className: "iq-text", text: say("close"), onclick: function () { ui.dialog.close(); } })]),
      el("p", { className: "iq-lede", text: say("lede") }),
      ui.working, ui.form, ui.live,
    ]);
    ui.dialog.setAttribute("aria-labelledby", id + "title");
    ui.dialog.addEventListener("close", function () { if (request) request.abort(); });
    document.body.append(ui.dialog);
  }

  function show(parts, noteKey) {
    ui.working.hidden = true;
    ui.form.hidden = false;
    ui.kept.hidden = true;
    ui.note.hidden = !noteKey;
    ui.note.textContent = noteKey ? say(noteKey) : "";
    ui.subject.value = parts.subject;
    ui.body.value = parts.body;
    ui.chat.value = parts.chat;
    ui.include.checked = true;
    ui.chatEdit.hidden = false;
    ui.chatEdit.open = false;
    ui.chatPart.hidden = !parts.chat;
    ui.status.textContent = "";
    refresh();
    ui.live.textContent = say(noteKey || "ready");
  }

  // Questions first, latest first, then the facts, in whole pieces up to the server's limit.
  function asNote(note, chat) {
    var pieces = (note ? [note] : []).concat(chat.unanswered.slice().reverse().filter(function (q) { return q !== note; }))
      .concat(Object.keys(chat.intake).map(function (key) { return (text.labels[key] || key) + ": " + chat.intake[key]; }));
    var out = "";
    pieces.forEach(function (piece) {
      var next = out ? out + "\n" + piece : piece.slice(0, 500);
      if (next.length <= 500) out = next;
    });
    return out;
  }

  async function make(options, chat, key) {
    draft = { key: key, edited: false };
    var topic = known(options.topic || "");
    var note = options.note || "";
    var local = function () { return compose(complete(fromPage(topic || "other", chat, note), chat, note), topic); };
    var told = Object.keys(chat.intake).length > 0;
    var open = note || chat.unanswered.length > 0;
    if (!chat.turns.length && !open && !told) { show(local()); return; } // the blank form
    if (!config.endpoint || !(chat.history.length || open || told)) { show(local(), "fallback"); return; }

    ui.form.hidden = true;
    ui.working.hidden = false;
    ui.live.textContent = say("working");
    var call = (request = new AbortController());
    var skipped = false;
    var timer = window.setTimeout(function () { call.abort(); }, WAIT_MS);
    ui.skip.onclick = function () { skipped = true; call.abort(); };
    var ask = function (payload) {
      return fetch(config.endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(payload),
        credentials: "omit",
        cache: "no-store",
        signal: call.signal,
      });
    };
    var payload = { lang: config.lang, history: chat.history.slice(-10) };
    if (topic) payload.topic = text.topics[topic].api || topic;
    var data = null;
    try {
      var response = null;
      if (!oldServer || !(told || chat.unanswered.length)) {
        var full = Object.assign({}, payload);
        if (note) full.note = note.slice(0, 500);
        if (told) full.intake = chat.intake;
        if (chat.unanswered.length) full.unanswered = chat.unanswered;
        response = await ask(full);
        if (response.ok) data = await response.json();
        // A server that knows the new parts always returns fields.timing.
        var ignored = data ? !(data.fields && "timing" in data.fields) : response.status === 400 || response.status === 404;
        if (ignored && (told || chat.unanswered.length)) oldServer = true;
      }
      if (oldServer && (told || chat.unanswered.length)) {
        // The only place for the visitor's words on that server is the note.
        payload.note = asNote(note, chat);
        response = await ask(payload);
        if (response.ok) data = await response.json();
      }
    } catch (error) { /* offline, too slow, skipped or closed: use what there is */ }
    window.clearTimeout(timer);
    if (request !== call) return;
    request = null;
    if (!ui.dialog.open) { draft = null; return; } // closed while waiting: start again next time
    var onSkip = document.activeElement === ui.skip;
    if (data && data.summary) show(compose(complete(normalize(data), chat, note, !oldServer && "timing" in (data.fields || {})), topic), data.edited === true ? "" : "fallback");
    else show(local(), "fallback");
    if (onSkip || skipped) ui.title.focus();
  }

  function open(options) {
    options = options || {};
    if (!text) return false;
    if (!ui) build();
    var talk = !options.blank && window.FalconChat ? window.FalconChat.conversation() : null;
    var turns = talk ? list(talk.turns, 50) : [];
    var lost = turns.filter(function (turn) { return "answer_id" in turn && !turn.answer_id; });
    var given = options.unanswered || (talk && talk.unanswered);
    var chat = {
      history: talk ? talk.history : [],
      turns: turns,
      unanswered: cleanList((given || []).concat(lost.map(function (turn) { return turn.q; }))),
      known: Boolean(given || lost.length),
      intake: cleanIntake(options.intake || (talk && talk.intake)),
    };
    var last = turns[turns.length - 1];
    var key = [options.topic || "", options.note || "", turns.length, last ? last.q + last.a.length : "", JSON.stringify([chat.intake, chat.unanswered])].join("|");
    var again = function () { make(options, chat, key); };
    if (!ui.dialog.open) {
      ui.dialog.showModal();
      document.dispatchEvent(new CustomEvent("falcon:inquiry-open"));
    }
    ui.title.focus();
    ui.dialog.scrollTop = 0;
    if (draft && (draft.key === key || draft.edited)) {
      // Never throw away what the visitor wrote: show it and offer to start over.
      ui.kept.hidden = draft.key === key;
      ui.rebuild.onclick = function () { again(); ui.title.focus(); };
      ui.status.textContent = "";
      return true;
    }
    again();
    return true;
  }

  /* ---- Page wiring ---- */

  document.addEventListener("click", function (event) {
    if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || !event.target.closest) return;
    var trigger = event.target.closest("[data-inquiry]");
    if (trigger && open({ topic: trigger.dataset.inquiry, blank: trigger.hasAttribute("data-inquiry-blank") })) event.preventDefault();
  });

  // Loaded after the page, so the draft costs nothing until then. A click before that
  // follows the ordinary link.
  function load() {
    document.head.append(el("link", { rel: "stylesheet", href: config.css }));
    fetch(config.text).then(function (response) { return response.ok ? response.json() : null; }).then(function (json) {
      if (!json) return;
      text = json;
      document.dispatchEvent(new CustomEvent("falcon:inquiry-ready"));
    }).catch(function () { /* the mailto links stay */ });
  }

  window.FalconInquiry = {
    open: open,
    isReady: function () { return Boolean(text); },
    text: function (key) { return text ? say(key) : ""; },
  };
  if (document.readyState === "complete") load();
  else window.addEventListener("load", load);
})();
