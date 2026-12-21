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
    safeLog(response.statusCode + "\n\n" + output);
    if (firstMediaCover) {
        $notify("bilibili星榜", "按过去两周热门稿件数量排序，每日18点更新", notificationBody, { 'media-url': firstMediaCover });
    } else {
        $notify("bilibili星榜", "按过去两周热门稿件数量排序，每日18点更新", notificationBody);
    }
    $done();
}, reason => {
    safeLog(reason.error);
    $done();
});
