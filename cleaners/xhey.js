/* Xhey ad SDK configuration cleanup only.
 * Original author: TG@ZenMoFiShi. AB-test/project-key rewriting is excluded.
 */
(function () {
  if (typeof $request === "undefined" || typeof $response === "undefined") { $done({}); return; }
  var url = String($request.url || ""), raw = $response.body;
  if (!/\/iOSConfig\.txt(?:\?|$)/.test(url) || typeof raw !== "string" || !raw) { $done({}); return; }
  try {
    var obj = JSON.parse(raw);
    if (!obj || typeof obj !== "object" || Array.isArray(obj)) { $done({}); return; }
    obj.enableAppStoreOpt = 0;
    obj.adWindowEnable = 0;
    obj.splashShowType = 0;
    obj.interstitialShowType = 0;
    obj.rewardShowType = 0;
    $done({ body: JSON.stringify(obj) });
  } catch (e) { $done({}); }
})();
