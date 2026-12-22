/*
================================================================
原始 QX 脚本备份: xhey-ad-clean.js
原始仓库: https://github.com/ZenmoFeiShi/Qx
原始站点: https://zenmofeishi.github.io/Qx/
原始来源: https://raw.githubusercontent.com/ZenmoFeiShi/Qx/main/xhey-ad-clean.js
原始作者: 见原始脚本注释
转换说明: Quantumult X(QX) -> Loon；仅注入运行时 API 兼容适配层，脚本业务逻辑未改动。
Loon Script API: https://nsloon.app/docs/Script/script_api/
转换时间: 2026-12-22
================================================================
*/

// ===== Loon / QX 兼容层（自动生成；原始脚本作者与版权信息完整保留于下方原注释，未做抹除） =====
(function (__qx_globals) {
  var g = typeof globalThis !== "undefined" ? globalThis : this;
  function def(name, val) { try { Object.defineProperty(g, name, { value: val, writable: true, configurable: true }); } catch (e) { g[name] = val; } }

  // QX $prefs <-> Loon $persistentStore
  var prefs = {};
  if (typeof $persistentStore !== "undefined") {
    prefs = {
      valueForKey: function (key) { try { return $persistentStore.read(key); } catch (e) { return null; } },
      setValueForKey: function (value, key) { try { return $persistentStore.write(value == null ? "" : String(value), key); } catch (e) { return false; } }
    };
  } else {
    prefs = {
      valueForKey: function (k) { return Object.prototype.hasOwnProperty.call(prefs._m, k) ? prefs._m[k] : null; },
      setValueForKey: function (v, k) { prefs._m[k] = v == null ? "" : String(v); return true; },
      _m: {}
    };
  }
  def("$prefs", prefs);

  // QX $notify <-> Loon $notification.post
  def("$notify", typeof $notification !== "undefined"
    ? function (title, subtitle, content) { try { $notification.post(title || "", subtitle || "", content || ""); } catch (e) {} }
    : function () {});

  // QX $task.fetch -> Loon $httpClient (Promise)
  function loonFetch(opts) {
    return new Promise(function (resolve, reject) {
      if (typeof $httpClient === "undefined") { reject(new Error("Loon $httpClient unavailable")); return; }
      opts = opts || {};
      var method = (opts.method || "GET").toUpperCase();
      var fn = method === "GET" ? $httpClient.get : (method === "POST" ? $httpClient.post : $httpClient[method.toLowerCase()]);
      if (typeof fn !== "function") { reject(new Error("Loon $httpClient." + method + " unavailable")); return; }
      fn.call($httpClient, opts, function (error, response, data) {
        if (error) { reject(error instanceof Error ? error : new Error(typeof error === "string" ? error : JSON.stringify(error))); return; }
        var res = response || {};
        var body = typeof data === "string" ? data : ((res.body && typeof res.body === "string") ? res.body : "");
        resolve({
          statusCode: res.statusCode !== undefined ? res.statusCode : res.status,
          status: res.status !== undefined ? res.status : res.statusCode,
          body: body,
          headers: res.headers || {}
        });
      });
    });
  }
  def("$task", { fetch: loonFetch });
  def("$http", { get: loonFetch, post: function (o) { o = Object.assign({}, o || {}, { method: "POST" }); return loonFetch(o); } });

  // QX 同步 $httpClient 包装（供依赖同步返回的精简脚本使用）
  def("$qxSyncHttp", function (opts) {
    opts = opts || {};
    var method = (opts.method || "GET").toUpperCase();
    var fn = method === "GET" ? $httpClient.get : $httpClient.post;
    if (typeof fn !== "function") return { response: { status: 0 }, body: "" };
    var out = { response: { status: 0 }, body: "" };
    try {
      fn.call($httpClient, opts, function (err, resp, data) {
        out.response = resp || { status: 0 };
        out.body = typeof data === "string" ? data : "";
        out.error = err || null;
      });
    } catch (e) { out.error = e; }
    return out;
  });

  // 兼容部分脚本里 CryptoJS 的 $super 调用与局部 $ 变量误匹配
  def("$super", { init: function () {} });

  __qx_globals.forEach(function (k) {
    try { if (g[k] === undefined && typeof global[k] !== "undefined") def(k, global[k]); } catch (e) {}
  });
})(["$argument", "$notification", "$persistentStore", "$httpClient"]);
// ===== 兼容层结束 =====

var xhUrl = ($request && $request.url) || "";
var xhFinished = false;

function xhDone(body) {
  if (xhFinished) return;
  xhFinished = true;
  $done(typeof body === "string" ? { body: body } : {});
}

function xhParse(text) {
  try {
    var o = JSON.parse(text);
    return o && typeof o === "object" && !Array.isArray(o) ? o : null;
  } catch (e) {
    return null;
  }
}

var XH_FORCE = {
  CloseAllAd: { type: "BOOLEAN", value: "true" }
};

function xhHasForced(item) {
  if (!item || !Array.isArray(item.variables)) return false;
  for (var i = 0; i < item.variables.length; i++) {
    var v = item.variables[i];
    if (v && Object.prototype.hasOwnProperty.call(XH_FORCE, v.name)) return true;
  }
  return false;
}

function xhSubject(results) {
  for (var i = 0; i < results.length; i++) {
    var r = results[i];
    if (r && r.subject_id) return { id: String(r.subject_id), name: r.subject_name || "USER" };
  }
  var req = xhParse(($request && $request.body) || "");
  if (req) {
    var id = req.login_id || req.distinct_id || req.anonymous_id;
    if (id) return { id: String(id), name: "USER" };
  }
  return null;
}

function xhSensorsAB(text) {
  var o = xhParse(text);
  if (!o || o.status !== "SUCCESS") return null;
  var results = Array.isArray(o.results) ? o.results : [];
  var subject = xhSubject(results);
  var kept = [];
  for (var i = 0; i < results.length; i++) {
    if (!xhHasForced(results[i])) kept.push(results[i]);
  }
  var seq = 0;
  for (var name in XH_FORCE) {
    if (!Object.prototype.hasOwnProperty.call(XH_FORCE, name)) continue;
    seq++;
    var expId = String(990000 + seq);
    var item = {
      abtest_experiment_id: expId,
      abtest_experiment_group_id: "1",
      is_control_group: false,
      is_white_list: true,
      experiment_type: "CODE",
      variables: [{ name: name, type: XH_FORCE[name].type, value: XH_FORCE[name].value }],
      abtest_experiment_result_id: expId + "0101",
      abtest_experiment_version: "1",
      cacheable: true
    };
    if (subject) {
      item.subject_id = subject.id;
      item.subject_name = subject.name;
    }
    kept.push(item);
  }
  o.results = kept;
  if (Array.isArray(o.out_list)) {
    o.out_list = o.out_list.filter(function (x) { return !xhHasForced(x); });
  }
  if (Array.isArray(o.fuzzy_experiments)) {
    o.fuzzy_experiments = o.fuzzy_experiments.filter(function (n) {
      return !Object.prototype.hasOwnProperty.call(XH_FORCE, n);
    });
  }
  return JSON.stringify(o);
}

function xhJtConfig(text) {
  var o = xhParse(text);
  if (!o) return null;
  o.enableAppStoreOpt = 0;
  o.adWindowEnable = 0;
  o.splashShowType = 0;
  o.interstitialShowType = 0;
  o.rewardShowType = 0;
  return JSON.stringify(o);
}

try {
  var xhBody = ($response && $response.body) || "";
  var xhOut = null;
  if (xhBody) {
    if (/\/api\/v2\/abtest\/online\/results/.test(xhUrl)) {
      xhOut = xhSensorsAB(xhBody);
    } else if (/\/iOSConfig\.txt/.test(xhUrl)) {
      xhOut = xhJtConfig(xhBody);
    }
  }
  xhDone(xhOut);
} catch (e) {
  xhDone(null);
}
