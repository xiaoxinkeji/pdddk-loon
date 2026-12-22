/**
 * 中国移动每日签到 — Loon 定时任务脚本（v1.1.0）
 * 登录态由 cmcc_cookie.js 从真实流量分别捕获到 cmcc_cookie_qwhd / cmcc_cookie_hlwy。
 * 签到端点（2026-12-22 抓包确认）：
 *   POST /qwhdhub/api/mark/mark31/markstatus          签到打卡
 *   POST /hlwyxhdhub/api/nativeRetain/dailyWinPrizes  每日抽奖
 *   POST /hlwyxhdhub/api/nativeRetain/actJoinConfirm  活动确认
 */
var UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148/wkwebview leadeon/12.5.9/CMCCIT';
var REF_QWHD = 'https://wx.10086.cn/qwhdhub/qwhdmark/1021122301';
var REF_HLWY = 'https://wx.10086.cn/hlwyxhdhub/act-nativeRetain/1026101320';

function basicHeaders(cookie, referer) {
  return {
    'Content-Type': 'application/json;charset=UTF-8',
    'Cookie': cookie,
    'Origin': 'https://wx.10086.cn',
    'Referer': referer,
    'User-Agent': UA,
    'login-check': '1',
    'x-requested-with': 'XMLHttpRequest',
    'Accept': '*/*',
    'Accept-Language': 'zh-CN,zh-Hans;q=0.9',
    'sec-fetch-site': 'same-origin',
    'sec-fetch-mode': 'cors',
    'sec-fetch-dest': 'empty'
  };
}

var jobs = [
  { name: '签到打卡', url: 'https://wx.10086.cn/qwhdhub/api/mark/mark31/markstatus',
    ck: 'cmcc_cookie_qwhd', ref: REF_QWHD, body: '{}' },
  { name: '每日抽奖', url: 'https://wx.10086.cn/hlwyxhdhub/api/nativeRetain/dailyWinPrizes',
    ck: 'cmcc_cookie_hlwy', ref: REF_HLWY, body: '{}' },
  { name: '活动确认', url: 'https://wx.10086.cn/hlwyxhdhub/api/nativeRetain/actJoinConfirm',
    ck: 'cmcc_cookie_hlwy', ref: REF_HLWY, body: '{"activityId":"1026101320"}' }
];

var results = [];
function run(i) {
  if (i >= jobs.length) {
    var summary = results.join('；');
    $notification.post('中国移动签到', summary, '完成 ' + results.length + '/' + jobs.length + ' 项');
    $done({ results: results, total: jobs.length });
    return;
  }
  var j = jobs[i];
  var cookie = $persistentStore.read(j.ck) || '';
  if (!cookie) {
    results.push(j.name + ':未捕获登录态');
    run(i + 1);
    return;
  }
  $httpClient.post({ url: j.url, headers: basicHeaders(cookie, j.ref), body: j.body },
    function (err, resp, data) {
      var ok = !err && resp && resp.status >= 200 && resp.status < 300;
      var body = String(data || '');
      var parsed = body;
      try {
        var o = JSON.parse(body);
        parsed = 'code=' + (o.code != null ? o.code : (o.code != null ? o.code : o.rtnCode)) + ',msg=' + (o.msg || o.rtnMsg || '');
      } catch (e) { parsed = body.replace(/<[^>]+>/g, '').trim().slice(0, 60); }
      results.push(j.name + ':' + (ok ? 'OK' : 'FAIL') + '(' + (resp && resp.status) + ')' + parsed.slice(0, 80));
      if (/401|403|未登录|登录失效|SESSION.*(expire|invalid)/i.test(body)) {
        $notification.post('中国移动签到', '登录态失效：' + j.name, '请重新打开活动页更新 Cookie');
      }
      run(i + 1);
    });
}
run(0);
