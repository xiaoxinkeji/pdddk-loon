/*
================================================================
原始 QX 脚本备份: TaskHotBiliVideo.js
原始仓库: https://github.com/ZenmoFeiShi/Qx
原始站点: https://zenmofeishi.github.io/Qx/
原始来源: https://raw.githubusercontent.com/ZenmoFeiShi/Qx/main/TaskHotBiliVideo.js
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

/*
#!name = bilibili星榜全网热播
#!author = 怎么肥事
#!update = 2024-07-07 12:25

[task_local]
0 18 * * * https://raw.githubusercontent.com/ZenmoFeiShi/Qx/main/TaskHotBiliVideo.js, tag=bilibili星榜, img-url=https://raw.githubusercontent.com/fmz200/wool_scripts/main/icons/apps/BiliBili.png, enabled=true

*/

const url = `https://api.bilibili.com/pgc/review/gateway/movie/rank/infos?rank_type=COMBINATION&scene_type=1`;
const method = `GET`;
const headers = {
'Sec-Fetch-Dest' : `empty`,
'Connection' : `keep-alive`,
'Accept-Encoding' : `gzip, deflate, br`,
'Sec-Fetch-Site' : `same-site`,
'Origin' : `https://m.bilibili.com`,
'Sec-Fetch-Mode' : `cors`,
'Host' : `api.bilibili.com`,
'Referer' : `https://m.bilibili.com/bangumi/v2/rank-list?navhide=1&from_spmid=creation.hot-tab.0.0&native.theme=1&night=0`,
'Accept-Language' : `zh-CN,zh-Hans;q=0.9`,
'Accept' : `application/json, text/plain, */*`
};
const body = ``;

const myRequest = {
    url: url,
    method: method,
    headers: headers,
    body: body
};

$task.fetch(myRequest).then(response => {
    const obj = JSON.parse(response.body);
    let output = "";
    let notificationBody = "";
    let firstMediaCover = ""; 
    if (obj && obj.data && obj.data.rank_media_list) {
        obj.data.rank_media_list.forEach((item, index) => {
            const title = item.media_title;
            const styles = item.media_style_list.map(style => style.name).join(", ");
            const category = item.category_name;
            
            output += (index + 1) + ". " + title + " [" + category + "]\n   - " + styles + "\n\n";
            
            notificationBody += (index + 1) + ". " + title + " (" + styles + ") - " + category + "\n";
            
            if (index === 0) { 
                firstMediaCover = item.media_cover;
            }
        });
    }
    console.log(response.statusCode + "\n\n" + output);
    if (firstMediaCover) {
        $notify("bilibili星榜", "按过去两周热门稿件数量排序，每日18点更新", notificationBody, { 'media-url': firstMediaCover });
    } else {
        $notify("bilibili星榜", "按过去两周热门稿件数量排序，每日18点更新", notificationBody);
    }
    $done();
}, reason => {
    console.log(reason.error);
    $done();
});
