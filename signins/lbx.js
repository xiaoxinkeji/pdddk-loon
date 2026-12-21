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

//2025/07/26  22:55
/*
@Name：老百姓大药房小程序
@Author：怎么肥事
[rewrite_local]
^https:\/\/mall\.lbxcn\.com\/mall\/scc-point-member\/crm-api\/bonus\/sign-in url script-request-body https://raw.githubusercontent.com/ZenmoFeiShi/Qx/refs/heads/main/LKXDYF.js

[task_local]
1 0 * * * https://raw.githubusercontent.com/ZenmoFeiShi/Qx/refs/heads/main/LKXDYF.js, tag=老百姓大药房签到, enabled=true

[MITM]
hostname = mall.lbxcn.com

*/

const key = "lbx_signin_data";
const signUrl = "https://mall.lbxcn.com/mall/scc-point-member/crm-api/bonus/sign-in";

if ($request) {
  const saved = {
    url: $request.url,
    method: $request.method,
    headers: $request.headers,
    body: $request.body || ""
  };

  $prefs.setValueForKey(JSON.stringify(saved), key);
  $notify("老百姓大药房", "参数获取成功", "");
  $done({});
} else {
  const saved = $prefs.valueForKey(key);
  if (!saved) {
    $notify("老百姓大药房", "❌ 参数未获取", "请先手动打开App签到触发请求");
    $done();
    return;
  }

  const info = JSON.parse(saved);
  const request = {
    url: signUrl,
    method: "POST",
    headers: info.headers,
    body: info.body
  };

  $task.fetch(request).then(response => {
    try {
      const obj = JSON.parse(response.body);
      if (obj.code === 0) {
        const days = obj.data?.consecutiveDay ?? "未知";
        const bonus = obj.data?.bonus ?? "未知";
        $notify("老百姓大药房签到成功", "", `已签到${days}天，获得积分：${bonus}`);
      } else if (obj.message) {
        $notify("老百姓大药房签到失败", "", obj.message);
      } else {
        $notify("老百姓大药房签到返回异常", "", response.body);
      }
    } catch (e) {
      safeLog("解析失败: " + e);
      $notify("老百姓大药房签到异常", "", response.body);
    }
    $done();
  }, err => {
    safeLog("请求异常: " + JSON.stringify(err));
    $notify("老百姓大药房签到失败", "网络异常", JSON.stringify(err));
    $done();
  });
}
