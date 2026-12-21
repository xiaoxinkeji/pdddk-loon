// Loon compatibility layer for the original QX API surface.
var $prefs = {
  valueForKey: function (key) { return $persistentStore.read(key); },
  setValueForKey: function (value, key) { return $persistentStore.write(String(value), key); }
};
var $task = {
  fetch: function (request) {
    return new Promise(function (resolve, reject) {
      var method = String(request.method || "GET").toLowerCase();
      var client = $httpClient[method];
      if (typeof client !== "function") { reject({ error: "Loon HTTP method unavailable" }); return; }
      var options = { url: request.url, headers: request.headers || {} };
      if (request.body !== undefined && request.body !== null) options.body = request.body;
      client(options, function (error, response, body) {
        if (error) { reject({ error: String(error) }); return; }
        resolve({ statusCode: Number(response && response.status) || 0,
          headers: (response && response.headers) || {}, body: body == null ? "" : String(body) });
      });
    });
  }
};
function redactNotice(value) {
  return String(value == null ? "" : value)
    .replace(/((?:authorization|cookie|(?:access|refresh)[_-]?token|token|api[_-]?key|app[_-]?secret|secret|sign(?:ature|key)|refract-(?:key|sign))\s*[\"']?\s*[:=]\s*[\"']?)[^\"',;\s}\]]+/gi, "$1[REDACTED]")
    .replace(/\b[A-Za-z0-9._~+\/=-]{48,}\b/g, "[REDACTED]");
}
var $notify = function (title, subtitle, body, options) {
  return $notification.post(redactNotice(title), redactNotice(subtitle), redactNotice(body), options || {});
};
// Source console calls are mapped to a sink, never to the Loon log.
var safeLog = function () {};

//2026/07/06
/*
@Name：洪泽论坛 每日签到（多账号）
@Author：怎么肥事
[rewrite_local]
^https:\/\/app\.hongze\.net\/mag\/user\/v1\/User\/getUserInfo url script-request-header https://raw.githubusercontent.com/ZenmoFeiShi/Qx/refs/heads/main/hongze.js

[task_local]
8 1 * * * https://raw.githubusercontent.com/ZenmoFeiShi/Qx/refs/heads/main/hongze.js, tag=洪泽论坛签到, enabled=true

[MITM]
hostname = app.hongze.net

*/

const ckKey = "hongze_accounts";

function readAccounts() {
  try {
    const raw = $prefs.valueForKey(ckKey);
    const obj = raw ? JSON.parse(raw) : {};
    return obj && typeof obj === "object" ? obj : {};
  } catch (e) {
    return {};
  }
}

function saveAccounts(obj) {
  $prefs.setValueForKey(JSON.stringify(obj), ckKey);
}

if ($request) {
  const headers = $request.headers;

  const cookie = headers["Cookie"] || headers["cookie"] || "";
  const ua = headers["User-Agent"] || headers["user-agent"] || "";

  const persist = cookie
    .split(";")
    .map(s => s.trim())
    .filter(s => /^[a-f0-9]{32}=[a-f0-9]{32}$/i.test(s))
    .join("; ");

  if (!persist) {
    $done({});
  } else {
    const uid = persist.split("=")[1];

    const accounts = readAccounts();
    const isNew = !accounts[uid];

    accounts[uid] = {
      "User-Agent": ua || "MAGAPPX",
      "Cookie": persist
    };

    saveAccounts(accounts);

    const total = Object.keys(accounts).length;
    safeLog(`【洪泽论坛】${isNew ? "新增" : "更新"}账号 ${uid}，当前共 ${total} 个`);

    $notify("洪泽论坛签到", `${isNew ? "新增" : "更新"}账号成功`, `当前共 ${total} 个账号，凭证已保存`);
    $done({});
  }
} else {
  const accounts = readAccounts();
  const uids = Object.keys(accounts);

  if (uids.length === 0) {
    $notify("洪泽论坛签到", "⚠️ 未获取到账号", "请先打开App进入「我的」页面触发获取");
    safeLog("【洪泽论坛】无账号，无法执行签到");
    $done();
    return;
  }

  function signIn(uid, ckObj) {
    const request = {
      url: "https://app.hongze.net/mag/sign/v1/sign/sign",
      method: "GET",
      headers: {
        "Host": "app.hongze.net",
        "User-Agent": ckObj["User-Agent"],
        "Cookie": ckObj["Cookie"],
        "Accept": "*/*",
        "Accept-Encoding": "gzip, deflate, br",
        "Accept-Language": "zh-CN,zh-Hans;q=0.9",
        "X-Requested-With": "XMLHttpRequest"
      }
    };

    return new Promise(resolve => {
      $task.fetch(request).then(res => {
        safeLog(`【洪泽论坛】账号${uid} 响应：${res.statusCode}\n${res.body}`);
        let line;
        try {
          const data = JSON.parse(res.body);
          if (data.success === true || data.code === 100 || data.code === 0) {
            const des = data.data?.des || "签到成功";
            const cont = data.data?.continue_des || "";
            line = `✅ 账号${uids.indexOf(uid) + 1} ${des}${cont ? ` | ${cont}` : ""}`;
          } else {
            line = `⚠️ 账号${uids.indexOf(uid) + 1} ${data.msg || "失败"}`;
          }
        } catch (e) {
          line = `⚠️ 账号${uids.indexOf(uid) + 1} 解析失败，Cookie可能失效`;
        }
        resolve(line);
      }, err => {
        safeLog(`【洪泽论坛】账号${uid} 请求失败：${err.error}`);
        resolve(`⚠️ 账号${uids.indexOf(uid) + 1} 请求失败 ${err.error || ""}`);
      });
    });
  }

  (async () => {
    const results = [];
    for (const uid of uids) {
      results.push(await signIn(uid, accounts[uid]));
    }
    $notify("洪泽论坛签到完成", `共 ${uids.length} 个账号`, results.join("\n"));
    safeLog(`【洪泽论坛】全部完成：\n${results.join("\n")}`);
    $done();
  })();
}