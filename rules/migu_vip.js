/*
================================================================
原始 QX 脚本备份: migu_vip.js
原始仓库: https://github.com/ZenmoFeiShi/Qx
原始站点: https://zenmofeishi.github.io/Qx/
原始来源: https://raw.githubusercontent.com/ZenmoFeiShi/Qx/main/migu_vip.js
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

//2026/6/1
const AUTH = {
  userToken: "nlpsDFE0F729D453874D754D",
  userId:    "1245377469",
  passId:    "395831016729557547",
  userNum:   "NTDrsyM1kTO5YTNwcTNxYDO",
  encrypted: "1",
  carrierCode: "CM",
  areaId: "551",
  cityId: "0551",
  expiredOn: "1785428352000",
  sign:      "BD34A413A150FE91AED7241A9A03E3A4",
  clientId:  "809f891b829f43ad8105bfd7e82335fb",
  l_s:       "49192dbaa7c6b70f42a07906fbc6200b",
  l_t:       "1780244351",
  csid_suffix: "478679DA-BEF3-458E-996F-C965F27F369D"
};
const MIGU_UID = "2377a93d-03c8-447b-a82d-84687dd522ac";
const LOGIN_DEVICE_ID = "95cf83d8-2e8e-4f43-bf96-0b0d61cbb37a";

const FORCE_RATE = "4";

function setQ(u, k, v) {
  const re = new RegExp("([?&]" + k + "=)[^&]*", "i");
  if (re.test(u)) return u.replace(re, "$1" + v);
  return u + (u.indexOf("?") >= 0 ? "&" : "?") + k + "=" + v;
}

let url = $request.url;
if (/play(-pre)?\.miguvideo\.com\/playurl\//.test(url)) {
  url = setQ(url, "rateType", FORCE_RATE);
  url = setQ(url, "4kDifinition", "true");
  url = setQ(url, "4kvivid", "true");
  url = setQ(url, "2Kvivid", "true");
  url = setQ(url, "super4k", "true");
  url = setQ(url, "superPlay", "1");
  url = setQ(url, "h265", "true");
  url = setQ(url, "h265N", "true");
  url = setQ(url, "xh265", "true");
  url = setQ(url, "dolby", "true");
  url = setQ(url, "vivid", "2");
  url = setQ(url, "needDrm", "1");
  url = setQ(url, "drm", "true");
  url = setQ(url, "drmN2", "1");
}

const userInfo = JSON.stringify({
  areaId: AUTH.areaId, cityId: AUTH.cityId, expiredOn: AUTH.expiredOn,
  mobile: AUTH.mobile, passId: AUTH.passId, userId: AUTH.userId,
  carrierCode: AUTH.carrierCode, encrypted: AUTH.encrypted,
  userNum: AUTH.userNum, userToken: AUTH.userToken, blurMobile: AUTH.blurMobile
});

const H = {
  userToken: AUTH.userToken,
  userId:    AUTH.userId,
  userInfo:  userInfo,
  sign:      AUTH.sign,
  clientId:  AUTH.clientId,
  l_c:       AUTH.clientId,
  l_s:       AUTH.l_s,
  l_t:       AUTH.l_t,
  csessionId: AUTH.clientId + AUTH.csid_suffix
};
const COOKIE = `MIGU_UID=${MIGU_UID}; REMEMBER_CODE=${MIGU_UID}; login_deviceId=${LOGIN_DEVICE_ID}`;

const headers = $request.headers;
for (const k in H) {
  headers[k] = H[k];
  const lk = k.toLowerCase();
  if (lk !== k && headers[lk] !== undefined) headers[lk] = H[k];
}
headers["Cookie"] = COOKIE;
if (headers["cookie"] !== undefined) headers["cookie"] = COOKIE;

$done({ url, headers });
