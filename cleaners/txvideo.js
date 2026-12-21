/* Tencent Video safe JSON config cleanup, adapted from Txvideoad.js.
 * Original author: TG@ZenMoFiShi. JCE/gRPC/protobuf modifications are omitted.
 */
(function () {
  if (typeof $request === "undefined" || typeof $response === "undefined") { $done({}); return; }
  var url = String($request.url || ""), raw = $response.body;
  if (typeof raw !== "string" || !raw) { $done({}); return; }
  try {
    if (/\/tab\/GetTabRemoteConfig(?:\?|$)/.test(url)) {
      var cfg = JSON.parse(raw), changed = false;
      if (!cfg || typeof cfg !== "object" || Array.isArray(cfg)) { $done({}); return; }
      if (cfg.tab_gray === true) { cfg.tab_gray = false; changed = true; }
      $done(changed ? { body: JSON.stringify(cfg) } : {});
      return;
    }
    var obj = JSON.parse(raw), changedAny = false;
    if (/\/v1\/sdkconfig\/get(?:\?|$)/.test(url)) {
      var list = obj && obj.data && obj.data.items;
      if (Array.isArray(list)) {
        var kept = list.filter(function (x) { return !x || !/^(?:AdResponseInfo|InnerAd|LoadingConfig|PreloadResourceInfo|AdFeedInfo)$/.test(String(x.type || x.name || "")); });
        changedAny = kept.length !== list.length; obj.data.items = kept;
      }
    }
    $done(changedAny ? { body: JSON.stringify(obj) } : {});
  } catch (e) { $done({}); }
})();
