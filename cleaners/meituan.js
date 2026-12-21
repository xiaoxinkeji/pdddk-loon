/* Meituan ordinary page cleaner, adapted from Qx MT.js. */
(function () {
  var url = (typeof $request !== "undefined" && $request && $request.url) || "";
  var body = (typeof $response !== "undefined" && $response && $response.body) || "";
  if (typeof body !== "string" || !body) { $done({}); return; }
  function isObj(v) { return v !== null && typeof v === "object" && !Array.isArray(v); }
  function clearArea(root, key) {
    var changed = false;
    [root, root && root.data].forEach(function (h) {
      if (!isObj(h)) return;
      [h.resourcesMap, h.resource].forEach(function (r) {
        if (isObj(r) && Array.isArray(r[key]) && r[key].length) { r[key] = []; changed = true; }
      });
    });
    return changed;
  }
  var obj;
  try { obj = JSON.parse(body); } catch (e) { $done({}); return; }
  var changed = false;
  try {
    if (/\/aggroup\/indexTab/.test(url)) {
      var res = obj && obj.data && obj.data.resource;
      if (isObj(res) && Array.isArray(res.tabArea)) {
        var names = res.tabArea.map(function (t) { return isObj(t) ? t.tabName : ""; });
        if (names.indexOf("homepage") >= 0 && names.indexOf("mine") >= 0) {
          var tabs = res.tabArea.filter(function (t) { return !(isObj(t) && (t.tabName === "video" || t.tabName === "xiaotuan")); });
          changed = tabs.length !== res.tabArea.length; res.tabArea = tabs;
        }
      }
    } else if (/\/lycoris\/scene\/(gwc_feed1_2265|personalcenter_2154)/.test(url)) {
      if (isObj(obj) && Array.isArray(obj.data)) { obj.data = []; obj.bottom = true; if (!isObj(obj.ext)) obj.ext = {}; obj.ext.forbidByExp = true; changed = true; }
    } else if (/\/usercenter\/display/.test(url)) {
      if (isObj(obj) && Array.isArray(obj.children)) {
        var kept = obj.children.filter(function (x) { return !(isObj(x) && x.name === "mine_cross_recommend"); });
        changed = kept.length !== obj.children.length; obj.children = kept;
      }
    } else if (/\/searchpage\/defaultword/.test(url)) {
      var sr = obj && obj.searchIntroduceResponse;
      if (isObj(sr)) {
        if (isObj(sr.defaultWordRes) && Array.isArray(sr.defaultWordRes.defaultWordItems)) { changed = changed || sr.defaultWordRes.defaultWordItems.length > 0; sr.defaultWordRes.defaultWordItems = []; }
        if (Array.isArray(sr.HotWordInfos)) { changed = changed || sr.HotWordInfos.length > 0; sr.HotWordInfos = []; }
      }
    } else if (/\/searchpage\/hotword\/city\/divide\/hotrecommend\//.test(url)) {
      var d = obj && obj.data;
      if (isObj(d) && Array.isArray(d.segmentsV2)) {
        d.segmentsV2.forEach(function (s) { if (isObj(s) && Array.isArray(s.hotwordSegments)) { var a = s.hotwordSegments.filter(function (h) { return !(isObj(h) && (h.pageName === "EntranceHotwordsV2Hotwords" || h.pageName === "EntranceHotwordsV2ContentCard")); }); if (a.length !== s.hotwordSegments.length) { s.hotwordSegments = a; changed = true; } } });
        if (isObj(d.aiSearchBubble) && Array.isArray(d.aiSearchBubble.bubbleTexts) && d.aiSearchBubble.bubbleTexts.length) { d.aiSearchBubble.bubbleTexts = []; changed = true; }
      }
    } else if (/\/assistant\/getAppClientHornConfig/.test(url)) {
      if (isObj(obj) && typeof obj.data === "string") { var aic = JSON.parse(obj.data); if (isObj(aic) && isObj(aic.skills) && Object.keys(aic.skills).length) { aic.skills = {}; obj.data = JSON.stringify(aic); changed = true; } }
    } else if (/\/mop\/entry\/shoppingCartEntry/.test(url)) changed = clearArea(obj, "topBannerArea");
    else if (/\/entryModule\/startupPicture/.test(url)) changed = clearArea(obj, "startupPicArea");
  } catch (e2) { changed = false; }
  $done(changed ? { body: JSON.stringify(obj) } : {});
})();
