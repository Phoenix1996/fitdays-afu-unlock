/**
 * Experimental Fitdays AFU-WL-TZ scan-filter adjustment.
 * Observed endpoint: https://cn-api.fitdays.com/api/app/getConfig
 * Observed response: data.modules.deviceScan.bluetooth.filters[].values
 *
 * The meaning of filter.type and filter.match is unverified.
 * Reversible experiment only: remove AFU-WL-TZ* entries.
 * No telemetry, storage or outbound requests.
 */
(function () {
  try {
    var payload = JSON.parse($response.body);
    var scan = payload && payload.data && payload.data.modules &&
      payload.data.modules.deviceScan;
    var bluetooth = scan && scan.bluetooth;

    if (!bluetooth || !Array.isArray(bluetooth.filters)) {
      $done({});
      return;
    }

    var changed = false;
    bluetooth.filters.forEach(function (filter) {
      if (!filter || !Array.isArray(filter.values)) return;
      var originalLength = filter.values.length;
      filter.values = filter.values.filter(function (entry) {
        return typeof entry !== "string" ||
          entry.indexOf("AFU-WL-TZ") !== 0;
      });
      if (filter.values.length !== originalLength) changed = true;
    });

    $done(changed ? { body: JSON.stringify(payload) } : {});
  } catch (_) {
    $done({});
  }
})();
