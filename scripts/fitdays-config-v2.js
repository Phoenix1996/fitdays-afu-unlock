/**
 * Fitdays 2.0 Bluetooth scan-filter experiment.
 * Modes: remove (default), targeted, values, clear.
 * Experimental alias mapping; no verified hardware compatibility.
 * Set MODE below to switch experiments.
 * Logs only filter counts and status; no account data or outbound requests.
 * Filter semantics remain unverified.
 */
(function () {
  var MODE = "remove";
  var MAP_ALIAS = true;
  var VERSION = "2.2";
  var TAG = "[Fitdays-AFU]";
  try {
    var payload = JSON.parse($response.body);
    var scan = payload && payload.data && payload.data.modules &&
      payload.data.modules.deviceScan;
    var bluetooth = scan && scan.bluetooth;
    if (!bluetooth || typeof bluetooth !== "object") {
      console.log(TAG + " filters missing; response unchanged");
      $done({});
      return;
    }
    var before = Array.isArray(bluetooth.filters) ? bluetooth.filters.length : 0;
    var removed = 0;
    var changed = false;
    if (MODE === "clear") {
      bluetooth.filters = [];
      changed = before > 0;
    } else if (MODE === "remove") {
      changed = Object.prototype.hasOwnProperty.call(bluetooth, "filters");
      delete bluetooth.filters;
    } else if (MODE === "targeted" || MODE === "values") {
      (Array.isArray(bluetooth.filters) ? bluetooth.filters : []).forEach(function (filter) {
        if (!filter || !Array.isArray(filter.values)) return;
        var n = filter.values.length;
        filter.values = MODE === "values" ? [] : filter.values.filter(function (entry) {
          return typeof entry !== "string" || entry.indexOf("AFU-WL-TZ") !== 0;
        });
        removed += n - filter.values.length;
      });
      changed = removed > 0;
    } else {
      console.log(TAG + " unknown mode; response unchanged");
      $done({});
      return;
    }
    var mapping = "disabled";
    if (MAP_ALIAS) {
      if (Array.isArray(bluetooth.nameMappings)) {
        var existing = bluetooth.nameMappings.some(function (m) { return m && m.value === "AFU-WL-TZ-A1"; });
        if (!existing) {
          bluetooth.nameMappings.push({type:1, match:1, value:"AFU-WL-TZ-A1", alias:"FG2421LB"});
          changed = true;
          mapping = "added";
        } else { mapping = "exists"; }
      } else { mapping = "missing"; }
    }
    console.log(TAG + " version=" + VERSION + " mapping=" + mapping + " mode=" + MODE + " filters=" + before + "->" +
      (Array.isArray(bluetooth.filters) ? bluetooth.filters.length : "absent") +
      " removedValues=" + removed + " changed=" + changed);
    $done(changed ? { body: JSON.stringify(payload) } : {});
  } catch (_) {
    console.log(TAG + " parse or rewrite failed; response unchanged");
    $done({});
  }
})();
