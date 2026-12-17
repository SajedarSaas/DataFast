(function () {
  "use strict";
  if (typeof window === "undefined") return;

  var script = document.currentScript;
  if (!script) return;

  var websiteId = script.getAttribute("data-website-id");
  if (!websiteId) return;

  var apiUrl = script.getAttribute("data-api-url") || new URL(script.src).origin + "/api/collect";
  var cookieless = script.getAttribute("data-cookieless") === "true";
  var respectDnt = script.getAttribute("data-respect-dnt") !== "false";
  var allowedDomains = (script.getAttribute("data-allowed-domains") || "")
    .split(",")
    .map(function (d) { return d.trim().toLowerCase(); })
    .filter(Boolean);

  if (respectDnt && (navigator.doNotTrack === "1" || window.doNotTrack === "1")) {
    return;
  }

  function getCookie(name) {
    var match = document.cookie.match(new RegExp("(^| )" + name + "=([^;]+)"));
    return match ? decodeURIComponent(match[2]) : null;
  }

  function setCookie(name, value, days) {
    var expires = new Date(Date.now() + days * 86400000).toUTCString();
    document.cookie = name + "=" + encodeURIComponent(value) + "; expires=" + expires + "; path=/; SameSite=Lax";
  }

  function randomId(prefix) {
    return prefix + "_" + Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
  }

  function getVisitorId() {
    if (cookieless) {
      // Ephemeral 24h ID stored only in memory/sessionStorage (no cookies)
      var dayKey = new Date().toISOString().slice(0, 10);
      var key = "nh_cl_" + dayKey;
      try {
        var existing = sessionStorage.getItem(key);
        if (!existing) {
          existing = randomId("vis_cl");
          sessionStorage.setItem(key, existing);
        }
        return existing;
      } catch (e) {
        return randomId("vis_cl");
      }
    }

    var vid = getCookie("nh_vid");
    if (!vid) {
      var params = new URLSearchParams(window.location.search);
      vid = params.get("_nh_vid") || randomId("vis");
      setCookie("nh_vid", vid, 365);
    }
    return vid;
  }

  function getSessionId() {
    try {
      var sid = sessionStorage.getItem("nh_sid");
      if (!sid) {
        sid = randomId("ses");
        sessionStorage.setItem("nh_sid", sid);
      }
      return sid;
    } catch (e) {
      return randomId("ses");
    }
  }

  function send(type, name, props) {
    var url = new URL(window.location.href);
    var payload = {
      website_id: websiteId,
      visitor_id: getVisitorId(),
      session_id: getSessionId(),
      type: type,
      name: name,
      url: window.location.href,
      path: window.location.pathname,
      hostname: window.location.hostname,
      referrer: document.referrer || "",
      utm_source: url.searchParams.get("utm_source") || "",
      utm_medium: url.searchParams.get("utm_medium") || "",
      utm_campaign: url.searchParams.get("utm_campaign") || "",
      screen: window.screen ? window.screen.width + "x" + window.screen.height : "",
      language: navigator.language || "",
      properties: props || {},
    };

    var body = JSON.stringify(payload);
    if (navigator.sendBeacon) {
      navigator.sendBeacon(apiUrl, new Blob([body], { type: "application/json" }));
    } else {
      fetch(apiUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: body,
        keepalive: true,
      }).catch(function () {});
    }
  }

  // Track initial pageview
  send("pageview", "pageview", {});

  // SPA History API tracking
  var origPushState = history.pushState;
  history.pushState = function () {
    origPushState.apply(this, arguments);
    send("pageview", "pageview", {});
  };
  window.addEventListener("popstate", function () {
    send("pageview", "pageview", {});
  });

  // Public API: window.naafahisab("signup", { plan: "growth" }) & window.datafast alias
  function track(eventName, props) {
    if (!eventName) return;
    if (eventName === "identify" && props && typeof props === "object") {
      send("identify", "identify", props);
      return;
    }
    send("custom", String(eventName), props || {});
  }

  track.identify = function (userId, traits) {
    send("identify", "identify", Object.assign({ user_id: userId }, traits || {}));
  };

  // Cross-domain visitor ID propagation (FR-3.8)
  if (allowedDomains.length > 0 && !cookieless) {
    document.addEventListener("click", function (ev) {
      var el = ev.target && ev.target.closest ? ev.target.closest("a") : null;
      if (!el || !el.href) return;
      try {
        var u = new URL(el.href);
        if (u.hostname !== window.location.hostname && allowedDomains.indexOf(u.hostname.toLowerCase()) !== -1) {
          u.searchParams.set("_nh_vid", getVisitorId());
          el.href = u.toString();
        }
      } catch (e) {}
    });
  }

  window.naafahisab = track;
  window.datafast = track;
})();
