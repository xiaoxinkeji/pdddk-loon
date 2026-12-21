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

//2025/07/04  14:17
/*
@Name：随乐游公众号
@Author：TG@ZenMoFiShi
[rewrite_local]
^https:\/\/m\.suileyoo\.com\/api\/user\/profile url script-request-header https://raw.githubusercontent.com/ZenmoFeiShi/Qx/refs/heads/main/SLY.js

[task_local]
1 0 * * * https://raw.githubusercontent.com/ZenmoFeiShi/Qx/refs/heads/main/SLY.js, tag=随乐游, enabled=true

[MITM]
hostname = m.suileyoo.com

*/

const ckKey = "suileyoo_signin_headers";

if ($request) {
  const headers = $request.headers;

  const ckObj = {
    "User-Agent": headers["User-Agent"] || "",
    "Cookie": headers["Cookie"] || "",
    "Yoo-Uuid": headers["Yoo-Uuid"] || "",
    "x-csrf-token": headers["x-csrf-token"] || ""
  };

  $prefs.setValueForKey(JSON.stringify(ckObj), ckKey);

  safeLog(`【随乐游】请求头获取成功：\n${JSON.stringify(ckObj, null, 2)}`);

  $notify("随乐游 签到", "请求头获取成功", "已保存，详情见日志");
  $done({});
} else {
  const headersRaw = $prefs.valueForKey(ckKey);

  if (!headersRaw) {
    $notify("随乐游 签到", "⚠️ 未获取到请求头", "请先手动打开App触发获取");
    safeLog("【随乐游】未获取到请求头，无法执行签到");
    $done();
  }
  
  const ckObj = JSON.parse(headersRaw);

  const url = "https://m.suileyoo.com/api/v3/activity/signin/latest";

  const request = {
    url: url,
    method: "POST",
    headers: {
      "User-Agent": ckObj["User-Agent"],
      "Cookie": ckObj["Cookie"],
      "Yoo-Uuid": ckObj["Yoo-Uuid"],
      "x-csrf-token": ckObj["x-csrf-token"]
    }
  };

  $task.fetch(request).then(res => {
    safeLog(`【随乐游】签到响应：\n状态码：${res.statusCode}\n返回内容：\n${res.body}`);

    try {
      const data = JSON.parse(res.body);

      if (data.code === 0) {
        const rewardTime = data.data?.reward_play_time || "未知";
        $notify("随乐游 签到成功", "", `赠送游戏时间：${rewardTime}分钟`);
      } else if (data.code === 10001) {
        $notify("随乐游 签到提示", "", data.message || "无返回信息");
      } else {
        safeLog(`【随乐游】签到失败，返回内容：${res.body}`);
      }
    } catch (e) {
      safeLog(`【随乐游】解析失败，异常信息：${e}\n原始响应：${res.body}`);
    }
    $done();
  }, err => {
    safeLog(`【随乐游】请求失败，错误信息：${err.error}`);
    $done();
  });
}