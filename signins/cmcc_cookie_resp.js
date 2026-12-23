/**
 * 中国移动签到登录态捕获 — 响应阶段 Set-Cookie 合并
 * 目标字段：HLWHD_SESSION_TOKEN（HttpOnly, Max-Age=1800, path=/）
 * 触发位置：wx.10086.cn/hlwyxhdhub/ 下任意响应的 set-cookie 头
 */
var h = ($response && $response.headers) ? $response.headers : {};
var set = [];
for (var k in h) {
  if (k.toLowerCase() === 'set-cookie') set.push(String(h[k]));
}
var m = set.join('; ').match(/HLWHD_SESSION_TOKEN=([^;\s]+)/);
if (!m) $done();
var cur = $persistentStore.read('cmcc_cookie_hlwy') || '';
var next = /HLWHD_SESSION_TOKEN=[^;]+/.test(cur)
  ? cur.replace(/HLWHD_SESSION_TOKEN=[^;]+/, 'HLWHD_SESSION_TOKEN=' + m[1])
  : (cur ? cur + '; ' : '') + 'HLWHD_SESSION_TOKEN=' + m[1];
if (next !== cur) $persistentStore.write(next, 'cmcc_cookie_hlwy');
$done({token: m[1], len: next.length});
