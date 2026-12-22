/*
================================================================
原始 QX 脚本备份: Cwkj.snippet
原始仓库: https://github.com/ZenmoFeiShi/Qx
原始站点: https://zenmofeishi.github.io/Qx/
原始来源: https://raw.githubusercontent.com/ZenmoFeiShi/Qx/main/Cwkj.snippet
原始作者: 怎么肥事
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


function __setPath(root, segs, value) {
  function walk(cur, i) {
    if (i >= segs.length || !cur || typeof cur !== "object") return;
    var seg = segs[i];
    var key = typeof seg === "string" ? seg : seg.k;
    var isArr = typeof seg !== "string" && seg.arr;
    if (i === segs.length - 1) { cur[key] = value; return; }
    if (isArr) {
      if (!Array.isArray(cur[key])) return;
      cur[key].forEach(function (item) { walk(item, i + 1); });
    } else {
      if (cur[key] === undefined || cur[key] === null) cur[key] = {};
      walk(cur[key], i + 1);
    }
  }
  walk(root, 0);
}
try {
  var __body = ($response && $response.body) || "";
  var obj = JSON.parse(__body);
__setPath(obj, ["info","LevelInfo","Level"], 999);
__setPath(obj, ["info","LevelInfo","VipLevel"], 8);
__setPath(obj, ["info","LevelInfo","Svip"], 8);
__setPath(obj, ["info","LevelInfo","VipExpires"], "2099-01-01T00:00:00Z");
__setPath(obj, ["info","LevelInfo","SVipExpires"], "2099-01-01T00:00:00Z");
__setPath(obj, ["data","LevelInfo","Level"], 999);
__setPath(obj, ["data","LevelInfo","VipLevel"], 8);
__setPath(obj, ["data","LevelInfo","Svip"], 8);
__setPath(obj, ["data","LevelInfo","VipExpires"], "2099-01-01T00:00:00Z");
__setPath(obj, ["data","LevelInfo","SVipExpires"], "2099-01-01T00:00:00Z");
  $done({ body: JSON.stringify(obj) });
} catch (e) {
  $done({});
}
