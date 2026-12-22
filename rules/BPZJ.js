/*
================================================================
原始 QX 脚本备份: BPZJ.js
原始仓库: https://github.com/ZenmoFeiShi/Qx
原始站点: https://zenmofeishi.github.io/Qx/
原始来源: https://raw.githubusercontent.com/ZenmoFeiShi/Qx/main/BPZJ.js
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

//2025/5/13
/*
@Name：表盘专辑解锁🔓会员
@Author：怎么肥事
使用方法：打开重写进软件恢复购买
[rewrite_local]
^https:\/\/buy\.itunes\.apple\.com\/verifyReceipt url script-response-body https://raw.githubusercontent.com/ZenmoFeiShi/Qx/refs/heads/main/BPZJ.js



[MITM]
hostname = buy.itunes.apple.com

*/
const newExpires = {
  "expires_date": "2088-05-15 15:02:02 Etc/GMT",
  "expires_date_pst": "2088-05-15 08:02:02 America/Los_Angeles",
  "expires_date_ms": "3775321322000"
};

const body = {
  "environment": "Production",
  "receipt": {
    "receipt_type": "Production",
    "app_item_id": 1454621179,
    "receipt_creation_date": "2025-05-12 15:02:03 Etc/GMT",
    "bundle_id": "indie.davidwang.WatchWallpaper",
    "original_purchase_date": "2025-05-12 14:55:41 Etc/GMT",
    "in_app": [
      {
        "quantity": "1",
        "purchase_date_ms": "1747062122000",
        "is_in_intro_offer_period": "true",
        "transaction_id": "310002290692115",
        "is_trial_period": "true",
        "original_transaction_id": "310002290692115",
        "purchase_date": "2025-05-12 15:02:02 Etc/GMT",
        "product_id": "indie.davidwang.WatchWallpaper.yearsubscriptegold.b",
        "original_purchase_date_pst": "2025-05-12 08:02:03 America/Los_Angeles",
        "in_app_ownership_type": "PURCHASED",
        "original_purchase_date_ms": "1747062123000",
        "web_order_line_item_id": "310001080793106",
        "purchase_date_pst": "2025-05-12 08:02:02 America/Los_Angeles",
        "original_purchase_date": "2025-05-12 15:02:03 Etc/GMT",
        ...newExpires
      }
    ],
    "adam_id": 1454621179,
    "receipt_creation_date_pst": "2025-05-12 08:02:03 America/Los_Angeles",
    "request_date": "2025-05-12 15:02:06 Etc/GMT",
    "request_date_pst": "2025-05-12 08:02:06 America/Los_Angeles",
    "version_external_identifier": 874041734,
    "request_date_ms": "1747062126289",
    "original_purchase_date_pst": "2025-05-12 07:55:41 America/Los_Angeles",
    "application_version": "1588",
    "original_purchase_date_ms": "1747061741000",
    "receipt_creation_date_ms": "1747062123000",
    "original_application_version": "1588",
    "download_id": 504497044869877708
  },
  "pending_renewal_info": [
    {
      "product_id": "indie.davidwang.WatchWallpaper.yearsubscriptegold.b",
      "original_transaction_id": "310002290692115",
      "auto_renew_product_id": "indie.davidwang.WatchWallpaper.yearsubscriptegold.b",
      "auto_renew_status": "1"
    }
  ],
  "status": 0,
  "latest_receipt_info": [
    {
      "quantity": "1",
      "purchase_date_ms": "1747062122000",
      "is_in_intro_offer_period": "true",
      "transaction_id": "310002290692115",
      "is_trial_period": "true",
      "original_transaction_id": "310002290692115",
      "purchase_date": "2025-05-12 15:02:02 Etc/GMT",
      "product_id": "indie.davidwang.WatchWallpaper.yearsubscriptegold.b",
      "original_purchase_date_pst": "2025-05-12 08:02:03 America/Los_Angeles",
      "in_app_ownership_type": "PURCHASED",
      "subscription_group_identifier": "20610050",
      "original_purchase_date_ms": "1747062123000",
      "web_order_line_item_id": "310001080793106",
      "purchase_date_pst": "2025-05-12 08:02:02 America/Los_Angeles",
      "original_purchase_date": "2025-05-12 15:02:03 Etc/GMT",
      ...newExpires
    }
  ],
  "latest_receipt": "FAKE_BASE64=="
};

$done({ body: JSON.stringify(body) });
