/*
================================================================
原始 QX 脚本备份: qx/js/MeiTuanNoAd.js
原始仓库: https://github.com/ZenmoFeiShi/Qx
原始站点: https://zenmofeishi.github.io/Qx/
原始来源: https://raw.githubusercontent.com/ZenmoFeiShi/Qx/refs/heads/main/MeiTuanNoAd.js
原始作者: 见原始脚本注释
转换说明: Quantumult X(QX) -> Loon；仅注入运行时 API 兼容适配层，脚本业务逻辑未改动。
Loon Script API: https://nsloon.app/docs/Script/script_api/
转换时间: 2026-12-19
================================================================
*/

// ===== Loon / QX 兼容层（自动生成；原始脚本作者与版权信息完整保留于下方原注释，未做抹除） =====
const $prefs = typeof $persistentStore !== "undefined" ? {
    valueForKey: function (key) {
        try { return $persistentStore.read(key); } catch (e) { return null; }
    },
    setValueForKey: function (value, key) {
        try { return $persistentStore.write(value == null ? "" : String(value), key); } catch (e) { return false; }
    }
} : undefined;

const $notify = typeof $notification !== "undefined"
    ? function (title, subtitle, content) { $notification.post(title || "", subtitle || "", content || ""); }
    : undefined;

function loonFetch(opts) {
    return new Promise(function (resolve, reject) {
        if (typeof $httpClient === "undefined") { reject(new Error("Loon $httpClient unavailable")); return; }
        const method = ((opts && opts.method) || "POST").toUpperCase();
        const fn = method === "GET" ? $httpClient.get : $httpClient.post;
        if (typeof fn !== "function") { reject(new Error("Loon $httpClient." + method + " unavailable")); return; }
        fn.call($httpClient, opts, function (error, response, data) {
            if (error) { reject(error instanceof Error ? error : new Error(typeof error === "string" ? error : JSON.stringify(error))); return; }
            const res = response || {};
            resolve({
                statusCode: res.statusCode !== undefined ? res.statusCode : res.status,
                status: res.status !== undefined ? res.status : res.statusCode,
                body: typeof data === "string" ? data : ((res.body && typeof res.body === "string") || ""),
                headers: res.headers || {}
            });
        });
    });
}

const $task = { fetch: loonFetch };
// ===== 兼容层结束 =====



let body = $response.body;

try {
    let obj = JSON.parse(body);

    if (obj?.data) {
        if (Array.isArray(obj.data)) {
            obj.data = obj.data.filter(item => {
                if (item && item.name) {
                    return ["首页", "神券", "我的"].includes(item.name);
                }
                return false;
            });
        } else {
            if (obj.data.oneCentBuy) {
                delete obj.data.oneCentBuy;
            }
        }
    }

    body = JSON.stringify(obj);
} catch (e) {
    console.log("处理响应出错: " + e);
}

$done({ body });
