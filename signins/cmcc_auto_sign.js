/**
 * 中国移动签到 — 打开页面即时签到（Loon v2 request 脚本）
 * 命中 wx.10086.cn/(qwhdhub|hlwyxhdhub)/ 时：
 *   1. 捕获该请求携带的新鲜 Cookie 到对应持久键
 *   2. 若当天（北京时间 UTC+8）未跑过，立即用 $httpClient 补发三端点签到
 * 令牌 Max-Age=1800 s，故必须由页面真实请求触发，cron + 静态 Cookie 必然过期
 */
var UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148/wkwebview leadeon/12.5.9/CMCCIT';
var Q_URL = 'https://wx.10086.cn/qwhdhub/api/mark/mark31/markstatus';
var H_URL1 = 'https://wx.10086.cn/hlwyxhdhub/api/nativeRetain/dailyWinPrizes';
var H_URL2 = 'https://wx.10086.cn/hlwyxhdhub/api/nativeRetain/actJoinConfirm';
var Q_REF = 'https://wx.10086.cn/qwhdhub/qwhdmark/1021122301';
var H_REF = 'https://wx.10086.cn/hlwyxhdhub/act-nativeRetain/1026101320';

function bjDay() {
  var d = new Date(Date.now() + 8 * 3600 * 1000);
  return d.toISOString().slice(0, 10).replace(/-/g, '');
}

var h = $request.headers || $request.header || {};
var parts = [];
for (var k in h) {
  if (k.toLowerCase() === 'cookie') parts.push(h[k]);
}
var ck = parts.join('; ');
var url = $request.url || '';
var key = url.indexOf('/qwhdhub/') > -1 ? 'cmcc_cookie_qwhd'
        : url.indexOf('/hlwyxhdhub/') > -1 ? 'cmcc_cookie_hlwy'
        : 'cmcc_cookie_wx';
if (ck && ck !== ($persistentStore.read(key) || '')) {
  $persistentStore.write(ck, key);
}

var DONE_KEY = 'cmcc_auto_done_' + bjDay();
if ($persistentStore.read(DONE_KEY)) {
  $done({});
} else {
  var q = $persistentStore.read('cmcc_cookie_qwhd') || ck;
  var v = (key === 'cmcc_cookie_hlwy' && ck) ? ck
        : ($persistentStore.read('cmcc_cookie_hlwy') || '');

  function post(u, cookie, ref, body, cb) {
    var hd = {
      'Content-Type': 'application/json;charset=UTF-8',
      'Cookie': cookie,
      'Origin': 'https://wx.10086.cn',
      'Referer': ref,
      'User-Agent': UA,
      'login-check': '1',
      'x-requested-with': 'XMLHttpRequest',
      'Accept': '*/*',
      'Accept-Language': 'zh-CN,zh-Hans;q=0.9'
    };
    $httpClient.post({ url: u, headers: hd, body: body }, function (e, r, d) {
      cb((r && r.status) || 0, String(d || '').slice(0, 200));
    });
  }

  var jobs = [
    [Q_URL, q, Q_REF, '{}'],
    [H_URL1, v, H_REF, '{}'],
    [H_URL2, v, H_REF, '{"activityId":"1026101320"}']
  ];
  var out = [];
  var i = 0;
  function next() {
    if (i >= jobs.length) {
      $notification.post('中国移动签到', bjDay(), out.join(' | '));
      var ok = 0;
      for (var n = 0; n < out.length; n++) {
        if (out[n].indexOf('SUCCESS') > -1 || out[n].indexOf('"code":0') > -1) ok++;
      }
      if (ok >= 2) $persistentStore.write(String(Date.now()), DONE_KEY);
      $done({});
      return;
    }
    var j = jobs[i++];
    post(j[0], j[1], j[2], j[3], function (st, body) {
      out.push(j[0].split('/').pop() + ':' + st + ':' + body.slice(0, 80));
      next();
    });
  }
  next();
}
