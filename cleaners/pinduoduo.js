/* Pinduoduo ordinary page cleanup, adapted from Pinduoduo.js.
 * Original author: 怎么肥事 (@ZenMoFeiShi).
 */
(function () {
  var url = (typeof $request !== "undefined" && $request && $request.url) || "";
  var body = (typeof $response !== "undefined" && $response && $response.body) || "";
  var keepTabs = ["index.html", "chat_list.html", "personal.html"];

  function scanFields(s, depthWant, keys) {
    var found = {}, depth = 0, i = 0, n = s.length, lastKey = null, keyDepth = -1;
    while (i < n) {
      var c = s[i];
      if (c === '"') {
        var j = i + 1;
        while (j < n && s[j] !== '"') j += s[j] === "\\" ? 2 : 1;
        var str = s.slice(i + 1, j), k = j + 1;
        while (k < n && /\s/.test(s[k])) k++;
        if (s[k] === ":" && depth === depthWant && keys.indexOf(str) >= 0) {
          lastKey = str; keyDepth = depth; k++;
          while (k < n && /\s/.test(s[k])) k++;
          found[str] = { start: k }; i = k; continue;
        }
        i = j + 1; continue;
      }
      if (c === "{" || c === "[") depth++;
      else if (c === "}" || c === "]") {
        depth--;
        if (lastKey && depth === keyDepth && found[lastKey].end === undefined) {
          found[lastKey].end = i + 1; lastKey = null;
        }
      } else if (lastKey && depth === keyDepth && c === ",") {
        if (found[lastKey].end === undefined) found[lastKey].end = i;
        lastKey = null;
      }
      i++;
    }
    return found;
  }

  function splice(s, found, fn) {
    var items = Object.keys(found).map(function (k) { return { k: k, start: found[k].start, end: found[k].end }; })
      .filter(function (x) { return x.end > x.start; }).sort(function (a, b) { return b.start - a.start; });
    var changed = false;
    items.forEach(function (it) {
      var raw = s.slice(it.start, it.end), rep = fn(it.k, raw);
      if (rep !== null && rep !== raw) { s = s.slice(0, it.start) + rep + s.slice(it.end); changed = true; }
    });
    return changed ? s : null;
  }
  function pageOf(link) { return String(link || "").split("?")[0].split("#")[0]; }

  if (typeof body !== "string" || !body) { $done({}); return; }
  try {
    var out = null;
    if (/\/api\/alexa\/homepage\/hub(?:\/refresh)?(?:\?|$)/.test(url)) {
      out = splice(body, scanFields(body, 2, ["bottom_tabs", "buffer_bottom_tabs"]), function (key, raw) {
        var arr = JSON.parse(raw);
        if (!Array.isArray(arr)) return null;
        var kept = arr.filter(function (t) { return t && keepTabs.indexOf(pageOf(t.link)) >= 0; });
        return !kept.length || kept.length === arr.length ? null : JSON.stringify(kept);
      });
    } else if (/\/api\/(?:aquarius|flow)\/hungary\/(?:window\/)?global\//.test(url)) {
      out = splice(body, scanFields(body, 1, ["list"]), function (key, raw) {
        var arr = JSON.parse(raw);
        return Array.isArray(arr) && arr.length ? "[]" : null;
      });
    } else if (/\/api\/growth\/nagato\/app\/index\/gather(?:\?|$)/.test(url)) {
      out = splice(body, scanFields(body, 1, ["newer_index_banner", "push_banner"]), function (key, raw) {
        var obj = JSON.parse(raw);
        return obj && typeof obj === "object" && obj.valid_data !== false ? '{"valid_data":false}' : null;
      });
    }
    $done(out !== null ? { body: out } : {});
  } catch (e) { $done({}); }
})();
