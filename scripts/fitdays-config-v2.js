/**
 * Fitdays 2.0 Bluetooth scan-filter experiment.
 * Modes: clear (default), targeted, values, remove.
 * Set MODE below to switch experiments.
 * Logs only filter counts and status; no account data or outbound requests.
 * Filter semantics remain unverified.
 */
(function () {
  var MODE = "clear";
  var TAG = "[Fitdays-AFU]";
  try {
    var payload = JSON.parse($response.body);
    var scan = payload && payload.data && payload.data.modules &&
      payload.data.modules.deviceScan;
    var bluetooth = scan && scan.bluetooth;
    if (!bluetooth || !Array.isArray(bluetooth.filters)) {
      console.log(TAG + " filters missing; response unchanged");
      $done({});
      return;
    }
    var before = bluetooth.filters.length;
    var removed = 0;
    var changed = false;
    if (MODE === "clear") {
      bluetooth.filters = [];
      changed = before > 0;
    } else if (MODE === "remove") {
      delete bluetooth.filters;
      changed = true;
    } else if (MODE === "targeted" || MODE === "values") {
      bluetooth.filters.forEach(function (filter) {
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
    console.log(TAG + " mode=" + MODE + " filters=" + before + "->" +
      (Array.isArray(bluetooth.filters) ? bluetooth.filters.length : "absent") +
      " removedValues=" + removed + " changed=" + changed);
    $done(changed ? { body: JSON.stringify(payload) } : {});
  } catch (_) {
    console.log(TAG + " parse or rewrite failed; response unchanged");
    $done({});
  }
})();
