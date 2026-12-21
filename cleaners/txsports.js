/* Tencent Sports JSON-only ad cleanup, adapted from txsports-ad-clean.js.
 * Original author: TG@ZenMoFiShi. Binary/protobuf rewriting is intentionally excluded.
 */
(function () {
  if (typeof $request === "undefined" || typeof $response === "undefined") { $done({}); return; }
  var url = String($request.url || ""), raw = $response.body;
  if (typeof raw !== "string" || !raw || ($response.statusCode && Number($response.statusCode) !== 200)) { $done({}); return; }

  function clearAdInfos(list) {
    var changed = false;
    if (!Array.isArray(list)) return false;
    list.forEach(function (item) {
      if (item && typeof item === "object" && Array.isArray(item.adInfos) && item.adInfos.length) {
        item.adInfos = []; changed = true;
      }
    });
    return changed;
  }
  function isTargetSspRequest() {
    var requestBody = $request.body;
    if (typeof requestBody !== "string" || !requestBody) return false;
    try {
      var req = JSON.parse(requestBody), ad = req && req.adReqData;
      if (!ad || ad.adtype !== 7 || ad.chid !== 5 || String(ad.launch) !== "0" || !Array.isArray(ad.slot)) return false;
      return ad.slot.some(function (slot) { return slot && String(slot.loid) === "71,73"; });
    } catch (e) { return false; }
  }

  try {
    var obj = JSON.parse(raw), data, changed = false;
    if (/^https?:\/\/app\.sports\.qq\.com\/feeds\/(?:home|list)(?:\?|$)/.test(url)) {
      data = obj && obj.data;
      if (!data || typeof data !== "object") { $done({}); return; }
      if (typeof data.adList === "string" && data.adList) { data.adList = ""; changed = true; }
      if (clearAdInfos(data.list)) changed = true;
      if (clearAdInfos(data.topItem)) changed = true;
      if (/\/feeds\/home(?:\?|$)/.test(url) && Array.isArray(data.hotWords) && data.hotWords.length) {
        data.hotWords = []; changed = true;
      }
    } else if (/^https?:\/\/sports\.ssp\.qq\.com\/app(?:\?|$)/.test(url)) {
      if (!isTargetSspRequest() || !obj || typeof obj.adList !== "string" || !obj.adList) { $done({}); return; }
      var inner;
      try { inner = JSON.parse(obj.adList); } catch (e2) { $done({}); return; }
      if (!inner || !Array.isArray(inner.index) || !inner.index.length || !Array.isArray(inner.order) || !inner.order.length) { $done({}); return; }
      if (!inner.index.every(function (item) { return item && Number(item.channel_id) === 7247; })) { $done({}); return; }
      inner.order = [];
      obj.adList = JSON.stringify(inner);
      changed = true;
    } else { $done({}); return; }
    $done(changed ? { body: JSON.stringify(obj) } : {});
  } catch (e3) { $done({}); }
})();
