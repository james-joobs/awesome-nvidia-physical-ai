"use strict";

// Small explanatory figures inside a chat answer: flow, compare, steps, bars.
// Self-contained: this script and figure.css. No framework, no network, no storage.
//
//   <link rel="stylesheet" href="figure.css"> <script src="figure.js" defer></script>
//
//   FalconFigure.parse(raw)                   a checked copy of one figure, or null
//   FalconFigure.list(visuals, text)          the figures of a saved answer: [{ at, figure }]
//   FalconFigure.place(text, at)              where in the text a figure may go (never inside a line or code)
//   FalconFigure.render(figure, options)      the <figure> element
//       options.lang    "en" | "ko"
//       options.cite    (n) => Node | null    a link to source n; it is called again for the large view
//       options.actions false leaves out "Enlarge" and "Copy as text"
//       options.labels  replaces some of the texts below
//   FalconFigure.toText(figure, lang)         the figure as plain text
//   FalconFigure.withText(text, visuals, lang)  an answer with its figures written out, for copying
//
// Colours: set --fig-text, --fig-muted, --fig-line, --fig-frame, --fig-box and --fig-accent on .fig.
//
// Input comes from a language model. It is checked here again whatever the server did: known keys
// only, length and count limits, text nodes only. There is no way to pass markup, links or colours.
(function (scope) {
  var TEXT = {
    en: { enlarge: "Enlarge", copy: "Copy as text", copied: "Copied", close: "Close", from: "From {name}", to: "To {name}", back: "Back to {name}", loop: "Repeat from {name}", loopStart: "Repeat from the start", ai: "Drawn by AI. Check it against the sources." },
    ko: { enlarge: "크게 보기", copy: "텍스트로 복사", copied: "복사했습니다", close: "닫기", from: "{name}에서", to: "{name}{ro}", back: "{name}{ro} 되돌아감", loop: "{name}부터 반복", loopStart: "처음부터 반복", ai: "AI가 그린 그림입니다. 출처와 함께 확인하세요." },
  };
  var MAX_FIGURES = 1; // per answer
  var KEYS = {
    flow: ["type", "title", "nodes", "edges", "loop", "caption", "cite", "at"],
    compare: ["type", "title", "columns", "rows", "caption", "cite", "at"],
    steps: ["type", "title", "steps", "caption", "cite", "at"],
    bars: ["type", "title", "unit", "rows", "caption", "cite", "at"],
  };

  /* ---- Checking ---- */

  function Bad() {}
  function need(ok) { if (!ok) throw new Bad(); }

  function record(value, keys) {
    need(value && typeof value === "object" && !Array.isArray(value));
    Object.keys(value).forEach(function (key) { need(keys.indexOf(key) >= 0); });
    return value;
  }

  // One line of plain text. Control characters and marks that reorder or hide text are taken out.
  function line(value, max, optional) {
    if (optional && (value === undefined || value === null)) return "";
    need(typeof value === "string" && value.length <= max * 4);
    var out = value.replace(/[\u0000-\u001f\u007f-\u009f\u2028\u2029]+/g, " ").replace(/[\u061c\u200b-\u200f\u202a-\u202e\u2060-\u206f\ufeff]/g, "").trim();
    need(Array.from(out).length <= max && (optional || out));
    return out;
  }

  function items(value, min, max) {
    need(Array.isArray(value) && value.length >= min && value.length <= max);
    return value;
  }

  function sources(value) {
    if (value === undefined || value === null) return [];
    return items(value, 0, 6).map(function (n) {
      need(Number.isInteger(n) && n > 0 && n < 100);
      return n;
    }).filter(function (n, i, all) { return all.indexOf(n) === i; });
  }

  var READ = {
    flow: function (raw, out) {
      var ids = [];
      out.nodes = items(raw.nodes, 2, 7).map(function (item) {
        record(item, ["id", "label", "note", "cite"]);
        need(typeof item.id === "string" && /^[\w-]{1,40}$/.test(item.id) && ids.indexOf(item.id) < 0);
        ids.push(item.id);
        return { label: line(item.label, 40), note: line(item.note, 90, true), cite: sources(item.cite) };
      });
      var seen = {};
      out.edges = items(raw.edges, 1, 9).map(function (item) {
        record(item, ["from", "to", "label"]);
        var from = ids.indexOf(item.from), to = ids.indexOf(item.to);
        need(from >= 0 && to >= 0 && from !== to && !seen[from + ">" + to]);
        seen[from + ">" + to] = true;
        return { from: from, to: to, label: line(item.label, 40, true) };
      });
      need(raw.loop === undefined || typeof raw.loop === "boolean");
      out.loop = raw.loop === true;
    },
    compare: function (raw, out) {
      out.columns = items(raw.columns, 2, 3).map(function (name) { return line(name, 40); });
      out.rows = items(raw.rows, 2, 6).map(function (item) {
        record(item, ["label", "cells", "cite"]);
        return {
          label: line(item.label, 40),
          cells: items(item.cells, out.columns.length, out.columns.length).map(function (cell) { return line(cell, 90); }),
          cite: sources(item.cite),
        };
      });
    },
    steps: function (raw, out) {
      out.steps = items(raw.steps, 3, 7).map(function (item) {
        record(item, ["label", "note", "cite"]);
        return { label: line(item.label, 40), note: line(item.note, 90, true), cite: sources(item.cite) };
      });
    },
    bars: function (raw, out) {
      out.unit = line(raw.unit, 16, true);
      out.rows = items(raw.rows, 2, 8).map(function (item) {
        record(item, ["label", "value", "cite"]);
        need(typeof item.value === "number" && isFinite(item.value) && Math.abs(item.value) < 1e15);
        return { label: line(item.label, 40), value: item.value, cite: sources(item.cite) };
      });
    },
  };

  function parse(raw) {
    try {
      need(raw && typeof raw === "object" && typeof raw.type === "string" && Object.prototype.hasOwnProperty.call(KEYS, raw.type));
      record(raw, KEYS[raw.type]);
      var out = { type: raw.type, title: line(raw.title, 60), caption: line(raw.caption, 140, true), cite: sources(raw.cite) };
      READ[raw.type](raw, out);
      return out;
    } catch (error) {
      if (error instanceof Bad) return null;
      throw error;
    }
  }

  // Offsets count UTF-16 units, as JavaScript and the server do. A figure goes to the start of a
  // line, after the paragraph it was written into, and never inside a code block.
  function place(text, at) {
    var index = Number.isInteger(at) ? Math.max(0, Math.min(at, text.length)) : text.length;
    var fence = null, start = 0;
    var lines = text.split("\n");
    for (var i = 0; i < lines.length; i += 1) {
      if (!fence && start >= index) return start;
      var mark = /^\s{0,3}(`{3,}|~{3,})/.exec(lines[i]);
      if (mark && !fence) fence = mark[1];
      else if (mark && mark[1][0] === fence[0] && mark[1].length >= fence.length) fence = null;
      start += lines[i].length + 1;
    }
    return text.length;
  }

  function list(visuals, text) {
    if (!Array.isArray(visuals)) return [];
    return visuals.slice(0, 5).map(function (raw) {
      var figure = parse(raw);
      return figure && { at: place(text, raw.at), figure: figure };
    }).filter(Boolean).slice(0, MAX_FIGURES);
  }

  /* ---- The figure as text ---- */

  // Korean writes "로" after a vowel or ㄹ and "으로" after other consonants.
  function ro(name) {
    var tail = (name.charCodeAt(name.length - 1) - 0xac00) % 28;
    return /[가-힣]$/.test(name) && tail !== 0 && tail !== 8 ? "으로" : "로";
  }
  function put(template, name) {
    return template.replace(/\{(name|ro)\}/g, function (all, key) { return key === "ro" ? ro(name) : name; });
  }
  function words(lang, own) { return Object.assign({}, TEXT[lang === "ko" ? "ko" : "en"], own); }
  function marks(numbers) { return numbers.length ? " [" + numbers.join(", ") + "]" : ""; }
  function amount(value, unit, lang) {
    var number = new Intl.NumberFormat(lang === "ko" ? "ko" : "en", { maximumFractionDigits: 6 }).format(value);
    return unit ? number + (/^[%°]/.test(unit) ? "" : " ") + unit : number;
  }

  function toText(figure, lang) {
    var t = words(lang);
    var out = [figure.title + marks(figure.cite)];
    var item = function (n, row) { return n + ". " + row.label + (row.note ? ": " + row.note : "") + marks(row.cite); };
    if (figure.type === "flow") {
      var arrows = plan(figure).edges;
      figure.nodes.forEach(function (node, i) {
        out.push(item(i + 1, node));
        arrows.forEach(function (edge) {
          if (edge.from === i) out.push("   → " + figure.nodes[edge.to].label + (edge.label ? ": " + edge.label : ""));
        });
      });
      out = out.concat(loopText(figure, t) || []);
    } else if (figure.type === "steps") {
      figure.steps.forEach(function (step, i) { out.push(item(i + 1, step)); });
    } else if (figure.type === "compare") {
      figure.rows.forEach(function (row) {
        out.push(row.label + marks(row.cite));
        row.cells.forEach(function (cell, i) { out.push("   " + figure.columns[i] + ": " + cell); });
      });
    } else {
      figure.rows.forEach(function (row) { out.push(row.label + ": " + amount(row.value, figure.unit, lang) + marks(row.cite)); });
    }
    if (figure.caption) out.push(figure.caption);
    out.push("(" + t.ai + ")");
    return out.join("\n");
  }

  function withText(text, visuals, lang) {
    var out = text;
    list(visuals, text).reverse().forEach(function (item) {
      out = [text.slice(0, item.at).trimEnd(), toText(item.figure, lang), out.slice(item.at).trimStart()].filter(Boolean).join("\n\n");
    });
    return out;
  }

  /* ---- Drawing ---- */

  var SVG = "http://www.w3.org/2000/svg";

  function el(tag, className, children) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    [].concat(children === undefined ? [] : children).forEach(function (child) {
      if (child !== null && child !== "") node.append(child);
    });
    return node;
  }

  function svg(className, box, paths) {
    var node = document.createElementNS(SVG, "svg");
    node.setAttribute("class", className);
    node.setAttribute("viewBox", box);
    node.setAttribute("aria-hidden", "true");
    node.setAttribute("focusable", "false");
    paths.forEach(function (d) {
      var path = document.createElementNS(SVG, "path");
      path.setAttribute("d", d);
      node.append(path);
    });
    return node;
  }
  function head() { return svg("fig-head", "0 0 10 10", ["M1.5 2.5 5 7.5 8.5 2.5"]); }

  function cites(numbers, options) {
    var nodes = options.cite ? numbers.map(options.cite).filter(Boolean) : [];
    return nodes.length ? el("span", "fig-cites", nodes) : null;
  }

  function named(row, options) {
    return [el("p", "fig-name", [el("strong", "", row.label), cites(row.cite, options)]), row.note ? el("p", "fig-note", row.note) : null];
  }

  // Ranks from top to bottom: a node comes after everything that leads to it. Edges that would
  // point upwards ("back") and edges that skip a rank ("skip") are kept apart.
  function plan(figure) {
    var count = figure.nodes.length;
    var state = [], rank = [], edges = figure.edges.map(function (edge) { return Object.assign({ kind: "down" }, edge); });
    var visit = function (i) {
      state[i] = 1;
      edges.forEach(function (edge) {
        if (edge.from !== i) return;
        if (state[edge.to] === 1) edge.kind = "back";
        else if (!state[edge.to]) visit(edge.to);
      });
      state[i] = 2;
    };
    // Start where nothing leads in, so that a loop is cut where the reader starts.
    figure.nodes.forEach(function (node, i) {
      if (!state[i] && !edges.some(function (edge) { return edge.to === i; })) visit(i);
    });
    for (var i = 0; i < count; i += 1) { if (!state[i]) visit(i); rank[i] = 0; }
    for (var round = 0; round < count; round += 1) {
      edges.forEach(function (edge) { if (edge.kind !== "back") rank[edge.to] = Math.max(rank[edge.to], rank[edge.from] + 1); });
    }
    var ranks = [];
    rank.forEach(function (r, node) { (ranks[r] = ranks[r] || []).push(node); });
    edges.forEach(function (edge) { if (edge.kind === "down" && rank[edge.to] - rank[edge.from] > 1) edge.kind = "skip"; });
    ranks.forEach(function (row, r) { // children below their parents, so lines cross less
      if (!r) return;
      var parent = function (node) {
        var from = edges.filter(function (edge) { return edge.to === node && edge.kind === "down"; }).map(function (edge) { return ranks[r - 1].indexOf(edge.from); });
        return from.length ? from.reduce(function (a, b) { return a + b; }) / from.length : row.length;
      };
      row.sort(function (a, b) { return parent(a) - parent(b) || a - b; });
    });
    var down = edges.filter(function (edge) { return edge.kind === "down"; });
    edges.forEach(function (edge) {
      var many = down.filter(function (other) { return other.to === edge.to; }).length > 1;
      var alone = down.filter(function (other) { return other.from === edge.from; }).length === 1;
      edge.atSource = edge.kind === "back" || (edge.kind === "down" && many && alone);
      // The other end is written out wherever the lines alone would leave a doubt.
      edge.named = edge.kind !== "down" || (many && !alone) || (ranks[rank[edge.from]].length > 1 && ranks[rank[edge.to]].length > 1);
    });
    // A loop may come as `loop`, as an arrow from the last part back to the first, or as both: draw it once.
    var first = ranks[0], last = ranks[ranks.length - 1], loop = figure.loop, loopLabel = "";
    if (first.length === 1 && last.length === 1) {
      edges = edges.filter(function (edge) {
        if (edge.kind !== "back" || edge.from !== last[0] || edge.to !== first[0]) return true;
        loop = true;
        loopLabel = edge.label;
        return false;
      });
    }
    return { ranks: ranks, rank: rank, edges: edges, loop: loop, loopLabel: loopLabel };
  }

  function loopText(figure, t) {
    var map = plan(figure);
    if (!map.loop) return "";
    var first = map.ranks[0];
    return (first.length === 1 ? put(t.loop, figure.nodes[first[0]].label) : t.loopStart) + (map.loopLabel ? ": " + map.loopLabel : "");
  }

  function edgeLabel(figure, edge, t) {
    var other = figure.nodes[edge.atSource ? edge.to : edge.from].label;
    var name = el("span", edge.named ? "fig-end" : "fig-sr", put(edge.kind === "back" ? t.back : edge.atSource ? t.to : t.from, other) + (edge.label ? ": " : ""));
    return el("p", edge.named || edge.label ? "fig-label" : "fig-sr", [name, edge.label]);
  }

  function drawFlow(figure, options, t) {
    var map = plan(figure);
    var flow = el("div", "fig-flow");
    flow.setAttribute("role", "list");
    var boxes = [], cells = [], rows = [], gaps = [];
    map.ranks.forEach(function (row, r) {
      if (r) {
        var between = map.edges.filter(function (edge) { return edge.kind === "down" && map.rank[edge.to] === r; });
        var fan = map.ranks[r - 1].length > 1 || row.length > 1;
        var x = function (node, all) { return ((all.indexOf(node) + 0.5) / all.length) * 100; };
        var lines = svg("fig-lines", "0 0 100 100", between.map(function (edge) {
          var a = x(edge.from, map.ranks[r - 1]), b = x(edge.to, row);
          return a === b ? "M" + a + " 0V100" : "M" + a + " 0V50H" + b + "V100";
        }));
        lines.setAttribute("preserveAspectRatio", "none");
        var gap = el("div", "fig-gap" + (fan ? " is-fan" : ""), lines);
        gap.setAttribute("aria-hidden", "true");
        gaps.push(gap);
        flow.append(gap);
      }
      var rankNode = el("div", "fig-rank");
      rankNode.setAttribute("role", "presentation");
      rankNode.style.setProperty("--fig-columns", String(row.length));
      row.forEach(function (index) {
        var incoming = map.edges.filter(function (edge) { return edge.to === index && edge.kind === "down"; });
        var outgoing = map.edges.filter(function (edge) { return edge.from === index && edge.kind === "down"; });
        var labels = function (atSource) {
          return map.edges.filter(function (edge) { return edge.atSource === atSource && (atSource ? edge.from : edge.to) === index; })
            .map(function (edge) { return edgeLabel(figure, edge, t); });
        };
        var before = el("div", "fig-in", labels(false).concat(incoming.length ? el("span", "fig-arrow", head()) : []));
        var box = el("div", "fig-node", named(figure.nodes[index], options).concat(head()));
        var after = el("div", "fig-out", labels(true));
        var cell = el("div", "fig-cell" + (incoming.length ? " has-in" : "") + (outgoing.length ? " has-out" : ""), [before, box, after]);
        cell.setAttribute("role", "listitem");
        boxes[index] = box;
        cells[index] = cell;
        rankNode.append(cell);
      });
      rows.push(rankNode);
      flow.append(rankNode);
    });
    if (map.loop) {
      var again = el("p", "fig-again", loopText(figure, t));
      flow.append(el("div", "fig-loop", again));
      flow.lastChild.setAttribute("role", "listitem");
    }

    // Lines down the side: the loop, and edges that skip a rank or go back. At most two, to stay
    // readable; every one of them is also written out in words.
    var last = map.ranks[map.ranks.length - 1], first = map.ranks[0];
    var sides = map.edges.filter(function (edge) { return edge.kind !== "down"; }).map(function (edge) { return { from: edge.from, to: edge.to }; });
    if (map.loop && last.length === 1 && first.length === 1 && last[0] !== first[0]) sides.unshift({ from: last[0], to: first[0], loop: true });
    var lanes = [];
    sides.slice(0, 2).forEach(function (side, i) {
      var lane = el("div", "fig-lane", head());
      lane.setAttribute("aria-hidden", "true");
      lane.style.setProperty("--fig-lane", String(i));
      lanes.push(Object.assign({ node: lane }, side));
      flow.append(lane);
    });

    var chain = map.ranks.every(function (row) { return row.length === 1; }) && map.edges.every(function (edge) { return edge.kind === "down"; });
    var n = map.ranks.length;
    function layout(width) {
      var across = chain && width >= n * 150 + (n - 1) * 104;
      flow.classList.toggle("is-across", across);
      var stacked = map.ranks.map(function (row) { return row.length > (width >= 600 ? 3 : width >= 330 ? 2 : 1); });
      rows.forEach(function (row, r) {
        row.classList.toggle("is-stack", stacked[r]);
        var list = map.ranks[r].map(function (index) { return cells[index]; });
        list.forEach(function (cell, i) {
          cell.classList.toggle("rail-in", list.slice(i + 1).some(function (other) { return other.classList.contains("has-in"); }));
          cell.classList.toggle("rail-out", list.slice(0, i).some(function (other) { return other.classList.contains("has-out"); }));
          cell.classList.toggle("in-right", !stacked[r] && r > 0 && stacked[r - 1]);
        });
      });
      gaps.forEach(function (gap, i) {
        gap.classList.toggle("to-stack", stacked[i + 1]);
        gap.classList.toggle("from-stack", stacked[i]);
      });
      var clear = function (index) {
        var r = map.rank[index], row = map.ranks[r];
        return row.length === 1 || (!stacked[r] && row[row.length - 1] === index);
      };
      lanes.forEach(function (lane) { lane.shown = across ? Boolean(lane.loop) : clear(lane.from) && clear(lane.to); });
      flow.style.setProperty("--fig-lanes", String(across ? 0 : lanes.filter(function (lane) { return lane.shown; }).length));
      flow.classList.toggle("has-return", across && lanes.some(function (lane) { return lane.shown; }));
      var base = flow.getBoundingClientRect();
      lanes.forEach(function (lane) {
        lane.node.hidden = !lane.shown;
        if (!lane.shown) return;
        var a = boxes[lane.from].getBoundingClientRect(), b = boxes[lane.to].getBoundingClientRect();
        var style = lane.node.style;
        lane.node.classList.toggle("is-beside", !across);
        lane.node.classList.toggle("is-up", !across && b.top < a.top);
        if (across) {
          style.right = "auto";
          style.top = b.bottom - base.top + "px";
          style.height = "22px";
          style.left = (b.left + b.right) / 2 - base.left + "px";
          style.width = (a.left + a.right) / 2 - (b.left + b.right) / 2 + "px";
        } else {
          var high = Math.min(a.top, b.top) + 20, low = Math.max(a.bottom, b.bottom) - 16;
          var edge = Math.min(a.right, b.right);
          style.top = high - base.top + "px";
          style.height = low - high + "px";
          style.left = "auto";
          style.right = base.right - edge + "px"; // from the right, so it also fits a printed page
          style.width = "";
        }
      });
    }
    return { node: flow, layout: layout };
  }

  function role(node, name) { node.setAttribute("role", name); return node; }

  // Roles are written out because the narrow layout changes how the rows are displayed, and some
  // browsers then stop treating them as a table.
  function drawCompare(figure, options) {
    var scopeOf = function (node, value) { node.scope = value; return node; };
    var top = role(el("tr", "", [role(el("td", "fig-corner"), "cell")].concat(figure.columns.map(function (name) { return role(scopeOf(el("th", "", name), "col"), "columnheader"); }))), "row");
    var body = figure.rows.map(function (row) {
      return role(el("tr", "", [role(scopeOf(el("th", "", [el("span", "", row.label), cites(row.cite, options)]), "row"), "rowheader")]
        .concat(row.cells.map(function (cell, i) {
          var name = el("span", "fig-column", figure.columns[i]);
          name.setAttribute("aria-hidden", "true");
          return role(el("td", "", [name, cell]), "cell");
        }))), "row");
    });
    var table = role(el("table", "fig-compare", [role(el("thead", "", top), "rowgroup"), role(el("tbody", "", body), "rowgroup")]), "table");
    table.style.setProperty("--fig-columns", String(figure.columns.length));
    return { node: table, layout: function (width) {
      table.classList.toggle("is-narrow", width < 200 + figure.columns.length * 150);
      table.classList.toggle("is-list", width < figure.columns.length * 125);
    } };
  }

  function drawSteps(figure, options) {
    return { node: role(el("ol", "fig-steps", figure.steps.map(function (step) { return el("li", "", el("div", "", named(step, options))); })), "list") };
  }

  function drawBars(figure, options, t, lang) {
    var values = figure.rows.map(function (row) { return row.value; });
    var low = Math.min.apply(null, [0].concat(values)), high = Math.max.apply(null, [0].concat(values));
    var span = high - low || 1;
    return { node: role(el("ul", "fig-bars", figure.rows.map(function (row) {
      var bar = el("i", row.value < 0 ? "is-below" : "");
      bar.style.left = ((Math.min(0, row.value) - low) / span) * 100 + "%";
      bar.style.width = (Math.abs(row.value) / span) * 100 + "%";
      var track = el("span", "fig-track", bar);
      track.setAttribute("aria-hidden", "true");
      track.style.setProperty("--fig-zero", (-low / span) * 100 + "%");
      return el("li", "", [el("span", "fig-bar-label", [row.label, cites(row.cite, options)]), track, el("span", "fig-value", amount(row.value, figure.unit, lang))]);
    })), "list") };
  }

  var DRAW = { flow: drawFlow, compare: drawCompare, steps: drawSteps, bars: drawBars };
  var ICON = { enlarge: "M14 5h5v5M19 5l-6 6M10 19H5v-5M5 19l6-6", copy: "M9 9h10v10H9zM5 15V5h10" };
  var serial = 0;

  function button(icon, text, onClick) {
    var node = el("button", "fig-action", [svg("fig-icon", "0 0 24 24", [ICON[icon]]), text]);
    node.type = "button";
    node.addEventListener("click", onClick);
    return node;
  }

  function render(figure, given) {
    var options = given || {};
    var t = words(options.lang, options.labels);
    var id = "fig-" + (serial += 1);
    var title = el("p", "fig-title", [el("strong", "", figure.title), cites(figure.cite, options)]);
    title.id = id;
    var drawn = DRAW[figure.type](figure, options, t, options.lang);
    var root = el("figure", "fig fig-is-" + figure.type, [title, el("div", "fig-body", drawn.node)]);
    root.setAttribute("aria-labelledby", id);
    if (figure.caption) root.append(el("figcaption", "fig-caption", figure.caption));
    root.append(el("p", "fig-ai", t.ai));
    if (options.actions !== false) {
      var said = el("span", "fig-said");
      said.setAttribute("role", "status");
      root.append(el("div", "fig-actions", [
        button("enlarge", t.enlarge, function () { enlarge(figure, options, t); }),
        button("copy", t.copy, function () {
          navigator.clipboard.writeText(toText(figure, options.lang)).then(function () {
            said.textContent = t.copied;
            setTimeout(function () { said.textContent = ""; }, 2500);
          }, function () { /* clipboard blocked */ });
        }),
        said,
      ]));
      root.lastChild.firstChild.setAttribute("aria-haspopup", "dialog");
    }
    if (drawn.layout) {
      // The first call comes before the figure is painted, so nothing is seen to move.
      var body = root.querySelector(".fig-body");
      new ResizeObserver(function () { if (body.clientWidth) drawn.layout(body.clientWidth); }).observe(body);
    }
    return root;
  }

  /* ---- Large view: Escape, the button and the browser's Back close it ---- */

  var FLAG = "falconFigure";
  function flagged() { return Boolean(history.state && history.state[FLAG]); }

  function enlarge(figure, options, t) {
    var close = el("button", "fig-close", t.close);
    close.type = "button";
    var large = render(figure, Object.assign({}, options, { actions: false }));
    var dialog = el("dialog", "fig-dialog", [close, large]);
    dialog.setAttribute("aria-labelledby", large.getAttribute("aria-labelledby"));
    var then = null;
    var back = function () { if (!flagged() && dialog.open) dialog.close(); };
    var left = false;
    dialog.addEventListener("close", function () {
      removeEventListener("popstate", back);
      var finish = function () {
        if (left) return;
        left = true;
        dialog.remove();
        if (then) then();
      };
      if (!flagged()) { finish(); return; }
      addEventListener("popstate", finish, { once: true });
      history.back();
    });
    close.addEventListener("click", function () { dialog.close(); });
    dialog.addEventListener("click", function (event) {
      if (event.target === dialog) { dialog.close(); return; } // beside the figure
      // A source number leads to the list under the answer, which is behind this view.
      var link = event.target.closest("a");
      if (!link || !dialog.open) return;
      event.preventDefault();
      event.stopPropagation();
      then = function () { link.click(); };
      dialog.close();
    }, true);
    document.body.append(dialog);
    addEventListener("popstate", back);
    history.pushState(Object.assign({}, history.state, (function () { var o = {}; o[FLAG] = true; return o; })()), "");
    dialog.showModal();
  }

  // The large view does not survive a reload; neither should its mark.
  if (typeof history !== "undefined" && flagged()) {
    var rest = Object.assign({}, history.state);
    delete rest[FLAG];
    history.replaceState(rest, "");
  }

  scope.FalconFigure = { parse: parse, list: list, place: place, render: render, toText: toText, withText: withText, plan: plan };
})(globalThis);
