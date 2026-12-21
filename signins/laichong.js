// Loon-native adapter; credentials remain in local persistent storage.
var $prefs = {
  valueForKey: function (key) { try { return $persistentStore.read(String(key)); } catch (_) { return null; } },
  setValueForKey: function (value, key) { try { return $persistentStore.write(value == null ? "" : String(value), String(key)); } catch (_) { return false; } }
};
var $task = { fetch: function (request) {
  return new Promise(function (resolve, reject) {
    if (typeof $httpClient === "undefined") { reject(new Error("Loon httpClient unavailable")); return; }
    var method = String(request.method || "GET").toLowerCase();
    var client = $httpClient[method];
    if (typeof client !== "function") { reject(new Error("Loon HTTP method unavailable")); return; }
    var options = { url: request.url, headers: request.headers || {}, timeout: request.timeout || 20000 };
    if (request.body !== undefined && request.body !== null) options.body = request.body;
    client.call($httpClient, options, function (error, response, body) {
      if (error) { reject(new Error(String(error))); return; }
      resolve({ statusCode: Number(response && (response.status || response.statusCode)) || 0, headers: (response && response.headers) || {}, body: body == null ? "" : String(body) });
    });
  });
} };
function safeNotify(title, body) { return $notification.post("莱充签到", title, body || ""); }
var console = { log: function () {} };

var LC_NAME = "莱充签到";
var LC_STORE = "laichon_qx_auth_v1";
var LC_HOST = "https://saas.laichon.com/api/app";
var LC_UA = "Mozilla/5.0 (iPhone; CPU iPhone OS 27_2_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 MicroMessenger/8.0.81(0x1800512c) NetType/WIFI Language/zh_CN";
var LC_REFERER = "https://servicewechat.com/wxa68db1dabe823e7e/668/page-frame.html";
function lcHeader(headers, name) {
  var keys = Object.keys(headers || {});
  for (var i = 0; i < keys.length; i++) if (keys[i].toLowerCase() === name.toLowerCase()) return String(headers[keys[i]] || "");
  return "";
}
function lcLoad() { try { return JSON.parse($prefs.valueForKey(LC_STORE) || "{}"); } catch (_) { return {}; } }
function lcDate() {
  var d = new Date(Date.now() + 8 * 3600000), z = function (n) { return String(n).padStart(2, "0"); };
  return d.getUTCFullYear() + "-" + z(d.getUTCMonth() + 1) + "-" + z(d.getUTCDate());
}
function lcServerDate(value) {
  if (!value) return "";
  var s = String(value);
  if (/^\d{4}-\d\d-\d\d/.test(s)) return s.slice(0, 10);
  var n = Date.parse(s.replace(" ", "T") + (/[zZ]|[+-]\d\d:\d\d$/.test(s) ? "" : "+08:00"));
  return isNaN(n) ? "" : new Date(n + 8 * 3600000).toISOString().slice(0, 10);
}
async function lcApi(auth, path, body) {
  var headers = {
    "Content-Type": "application/json", "Authorization": auth.authorization,
    "Service-Code": auth.serviceCode || "WYC-MI-WEIXIN", "openid": auth.openid || "",
    "User-Agent": auth.ua || LC_UA, "Referer": LC_REFERER, "Accept": "application/json"
  };
  var resp = await $task.fetch({ url: LC_HOST + path, method: "POST", headers: headers, body: JSON.stringify(body || {}) });
  var obj;
  try { obj = JSON.parse(resp.body || "{}"); } catch (_) { throw new Error("HTTP " + resp.statusCode + "，返回非 JSON"); }
  if (resp.statusCode !== 200 || Number(obj.code) !== 0) throw new Error("HTTP " + resp.statusCode + " / 业务码 " + String(obj.code == null ? "?" : obj.code));
  return obj.data || {};
}
async function lcRun() {
  var auth = lcLoad();
  if (!auth.authorization || !auth.openid) { safeNotify("尚未获取凭证", "请打开莱充小程序的积分任务页面一次"); return; }
  var sign = await lcApi(auth, "/task/signInfo", {});
  if (!sign || !sign.id) { safeNotify("签到状态未知", "接口未返回签到任务；本轮未提交操作"); return; }
  if (sign.is_signed === true || Number(sign.is_signed) === 1 || (Number(sign.current_progress) > 0 && lcServerDate(sign.updated_at) === lcDate())) {
    safeNotify("今日已签到", "未执行其他任务或奖励操作"); return;
  }
  var result = await lcApi(auth, "/task/complete", { period_id: sign.id });
  var lines = ["每日签到：已提交"];
  if (Number(result.unclaimed_points) > 0) {
    await lcApi(auth, "/task/claim", { period_id: sign.id });
    lines.push("签到奖励：已领取");
  }
  safeNotify("签到完成", lines.join("\n"));
}
if (typeof $request !== "undefined" && $request) {
  try {
    var authorization = lcHeader($request.headers, "Authorization");
    if (/^bearer\s+\S+/i.test(authorization)) {
      var old = lcLoad();
      var next = {
        authorization: authorization,
        openid: lcHeader($request.headers, "openid") || old.openid || "",
        serviceCode: lcHeader($request.headers, "Service-Code") || old.serviceCode || "WYC-MI-WEIXIN",
        ua: lcHeader($request.headers, "User-Agent") || old.ua || LC_UA,
        updatedAt: Date.now()
      };
      if (next.authorization !== old.authorization || next.openid !== old.openid || next.serviceCode !== old.serviceCode) {
        $prefs.setValueForKey(JSON.stringify(next), LC_STORE);
        safeNotify("凭证已保存", "凭证仅保存在本机；每日签到已启用");
      }
    }
  } catch (_) { safeNotify("凭证保存失败", "请重开莱充积分任务页面后再试"); }
  $done({});
} else {
  lcRun().catch(function () { safeNotify("执行失败", "签到接口请求失败；请检查登录状态"); }).then(function () { $done({}); }, function () { $done({}); });
}
