/**
 * 中国移动签到登录态捕获 — Loon 请求头脚本
 * 按域名分别保存 Cookie 集合：wx.10086.cn 的 qwhdhub 与 hlwyxhdhub 会话独立
 */
var h = $request.header || {};
var parts = [];
for (var k in h) {
  if (k.toLowerCase() === 'cookie') parts.push(h[k]);
}
var ck = parts.join('; ');
var url = $request.url || '';
var key;
if (url.indexOf('/qwhdhub/') > -1) key = 'cmcc_cookie_qwhd';
else if (url.indexOf('/hlwyxhdhub/') > -1) key = 'cmcc_cookie_hlwy';
else key = 'cmcc_cookie_wx';
if (ck && ck !== ($persistentStore.read(key) || '')) {
  $persistentStore.write(ck, key);
}
$done();
