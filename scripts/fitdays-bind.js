/**
 * Legacy request-name rewrite from the community workaround.
 * NOT verified against the newer cn-api.fitdays.com endpoints.
 * Only apply after confirming the actual request path and format.
 */
(function () {
  try {
    var req = JSON.parse($request.body);
    if (!req || typeof req.name !== "string" ||
        req.name.indexOf("AFU-WL-TZ") !== 0) {
      $done({});
      return;
    }

    req.name = typeof req.model === "string" && req.model.trim()
      ? req.model
      : "FG2421LB";
    $done({ body: JSON.stringify(req) });
  } catch (_) {
    $done({});
  }
})();
