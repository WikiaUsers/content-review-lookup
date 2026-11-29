/* LIVE ROOMS START */
mw.hook("d1930.live-rooms-entrance").fire(function (d1930MainBoxEntrance) {
  "use strict";
  var endpoint = "wss://downtown1930s-rooms.duckdns.org/events";
  var widgets = [];
  var socket = null;
  var reconnectTimer = null;
  var retryDelay = 1000;
  var connectionTimer = null;
  var socketFailures = 0;
  var pollMode = false;
  var pollTimer = null;
  var pollController = null;
  var lastData = null;
  var setCounter = setText;
  var pageActive = true;
  var summaryTimer = null;
  var snapshotReceivedAt = 0;
  var connectionView = {
    label: "Connecting",
    message: "Connecting to the public room lobby…",
    state: "connecting"
  };
  var settingLabels = {
    MegaAdmin: "Mega admin(s) present",
    FirstTimePlayer: "First-time player",
    Races: "Race Mode",
    Classic: "Classic / Origin Mode",
    Cops: "Lockdown Wars Mode"
  };

  function element(tag, className, text) {
    var node = document.createElement(tag);
    if (className) {
      node.className = className;
    }
    if (text !== undefined) {
      node.textContent = String(text);
    }
    return node;
  }
  function setText(node, text) {
    text = String(text);
    if (node.textContent !== text) {
      node.textContent = text;
    }
  }
  function value(value) {
    if (value === undefined || value === null) {
      return "Unknown";
    }
    if (value === true) {
      return "Yes";
    }
    if (value === false) {
      return "No";
    }
    return typeof value === "object" ? JSON.stringify(value) : String(value);
  }
  function utc(value, full) {
    var date = new Date(value);
    if (!value || isNaN(date.getTime())) {
      return "Not received yet";
    }
    var time = date.toLocaleTimeString("en-GB", { timeZone: "UTC" }) + " UTC";
    return full ? date.toISOString().slice(0, 10) + " · " + time : time;
  }
  function region(value) {
    return value === "eu"
      ? "Europe (EU)"
      : value
        ? String(value).toUpperCase()
        : "Unknown region";
  }
  function roomIdentity(id) {
    var label = id.replace(/\$\d+$/, "");
    var separator = label.indexOf(" : ");
    return separator < 0
      ? { owner: "Unknown", name: label || "Unnamed room" }
      : {
          owner: label.slice(0, separator).trim() || "Unknown",
          name: label.slice(separator + 3).trim() || "Unnamed room"
        };
  }
  function currentWidgets() {
    widgets = widgets.filter(function (widget) {
      return document.documentElement.contains(widget.root);
    });
    return widgets;
  }
  function wanted() {
    return pageActive && !document.hidden && currentWidgets().length > 0;
  }
  function field(list, label, className) {
    var pair = element("div", "lr-pair");
    pair.appendChild(element("dt", "", label));
    var content = element("dd", className || "", "—");
    pair.appendChild(content);
    list.appendChild(pair);
    return content;
  }
  function disclosure(parent, label, className) {
    var details = element("details", className);
    var summary = element("summary", "", label);
    var motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    var animation = null;
    var targetOpen = false;

    details.appendChild(summary);
    parent.appendChild(details);

    function settle() {
      var previous = animation;
      if (!previous) {
        return;
      }
      animation = null;
      details.open = targetOpen;
      document.removeEventListener("visibilitychange", visibilityChanged);
      if (motion.removeEventListener) {
        motion.removeEventListener("change", motionChanged);
      }
      previous.cancel();
    }

    function visibilityChanged() {
      if (document.hidden) {
        settle();
      }
    }

    function motionChanged(event) {
      if (event.matches) {
        settle();
      }
    }

    summary.addEventListener("click", function (event) {
      if (motion.matches || document.hidden || typeof details.animate !== "function") {
        if (animation) {
          settle();
        }
        targetOpen = !details.open;
        return;
      }

      event.preventDefault();
      // Start a reversal from the height currently visible on screen.
      var startHeight = details.getBoundingClientRect().height;
      if (animation) {
        settle();
      }
      targetOpen = !details.open;
      if (targetOpen) {
        details.open = true;
      }

      var endHeight = targetOpen
        ? details.getBoundingClientRect().height
        : summary.getBoundingClientRect().height;

      var effect;
      try {
        effect = details.animate([
          { height: startHeight + "px", overflow: "hidden" },
          { height: endHeight + "px", overflow: "hidden" }
        ], {
          duration: 300,
          easing: "cubic-bezier(.2, .72, .3, 1)",
          fill: "both"
        });
      } catch (error) {
        details.open = targetOpen;
        return;
      }

      animation = effect;
      document.addEventListener("visibilitychange", visibilityChanged);
      if (motion.addEventListener) {
        motion.addEventListener("change", motionChanged);
      }
      function finish() {
        if (animation === effect) {
          settle();
        }
      }
      effect.finished.then(finish, finish);
    });
    return details;
  }
  var noticeMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  var noticeAnimations = new Set();

  function noticeFrame(notice) {
    var style = window.getComputedStyle(notice);
    return {
      height: notice.getBoundingClientRect().height + "px",
      marginTop: style.marginTop,
      paddingTop: style.paddingTop,
      paddingBottom: style.paddingBottom,
      opacity: style.opacity,
      overflow: "hidden"
    };
  }

  function stopNoticeAnimation(widget) {
    if (!widget.noticeAnimation) {
      return;
    }
    var previous = widget.noticeAnimation;
    widget.noticeAnimation = null;
    noticeAnimations.delete(widget);
    previous.cancel();
  }

  function finishNoticeAnimation(widget) {
    stopNoticeAnimation(widget);
    widget.notice.hidden = !widget.noticeTarget;
    if (!widget.noticeTarget) {
      setText(widget.notice, "");
    }
  }

  function setNotice(widget, message) {
    var notice = widget.notice;
    var show = Boolean(message);
    var previousTarget = widget.noticeTarget;
    if (previousTarget === undefined) {
      previousTarget = !notice.hidden;
    }

    if (show && previousTarget === show) {
      setText(notice, message);
      return;
    }
    if (!show && previousTarget === show) {
      return;
    }

    var empty = {
      height: "0px",
      marginTop: "0px",
      paddingTop: "0px",
      paddingBottom: "0px",
      opacity: 0,
      overflow: "hidden"
    };
    var start = notice.hidden ? empty : noticeFrame(notice);
    stopNoticeAnimation(widget);
    widget.noticeTarget = show;
    if (show) {
      setText(notice, message);
      notice.hidden = false;
    }

    if (noticeMotion.matches || document.hidden || !notice.isConnected ||
        typeof notice.animate !== "function") {
      finishNoticeAnimation(widget);
      return;
    }

    var end = show ? noticeFrame(notice) : empty;
    var effect;
    try {
      effect = notice.animate([start, end], {
        duration: 300,
        easing: "cubic-bezier(.2, .72, .3, 1)",
        fill: "both"
      });
    } catch (error) {
      finishNoticeAnimation(widget);
      return;
    }
    widget.noticeAnimation = effect;
    noticeAnimations.add(widget);
    effect.finished.then(function () {
      if (widget.noticeAnimation === effect) {
        finishNoticeAnimation(widget);
      }
    }, function () {
      if (widget.noticeAnimation === effect) {
        finishNoticeAnimation(widget);
      }
    });
  }

  function finishAllNoticeAnimations() {
    Array.from(noticeAnimations).forEach(finishNoticeAnimation);
  }

  if (noticeMotion.addEventListener) {
    noticeMotion.addEventListener("change", function (event) {
      if (event.matches) {
        finishAllNoticeAnimations();
      }
    });
  }
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) {
      finishAllNoticeAnimations();
    }
  });

  function connectionStatus(label, message, state) {
    connectionView = { label: label, message: message, state: state };
    currentWidgets().forEach(function (widget) {
      setText(widget.status, label);
      setNotice(widget, message);
      widget.root.setAttribute("data-state", state);
    });
  }
  function updateSummary() {
    clearTimeout(summaryTimer);
    summaryTimer = null;
    if (lastData) {
      var checked = Date.parse(lastData.checkedAt);
      var updated = Date.parse(lastData.lastRoomListAt);
      var estimatedNow = checked + performance.now() - snapshotReceivedAt;
      var age =
        isFinite(checked) && isFinite(updated)
          ? Math.max(0, Math.floor((estimatedNow - updated) / 1000))
          : null;
      currentWidgets().forEach(function (widget) {
        setText(widget.updated, utc(lastData.lastRoomListAt));
        setText(
          widget.age,
          age === null ? "" : age + (age === 1 ? " second ago" : " seconds ago")
        );
        widget.age.hidden = age === null;
        widget.updated.title = utc(lastData.lastRoomListAt, true);
      });
    }
    if (wanted()) {
      summaryTimer = setTimeout(updateSummary, 1000 - (Date.now() % 1000) + 5);
    }
  }
  function createRoomView() {
    var root = element("li", "lr-room");
    var header = element("div", "lr-room-header");
    var identity = element("div", "lr-room-identity");
    var ownerLine = element("p", "lr-room-owner");
    ownerLine.appendChild(
      element("span", "lr-identity-label", "Original Room Owner Name : ")
    );
    var owner = element("span", "lr-room-owner-value");
    owner.title = "Name shown in the room ID; the current host may differ.";
    ownerLine.appendChild(owner);
    identity.appendChild(ownerLine);
    var name = element("h3", "lr-room-name");
    name.appendChild(element("span", "lr-identity-label", "Room Name : "));
    var nameValue = element("span", "lr-room-name-value");
    name.appendChild(nameValue);
    identity.appendChild(name);
    var occupancy = element("span", "lr-occupancy");
    header.appendChild(identity);
    header.appendChild(occupancy);
    root.appendChild(header);
    var facts = element("dl", "lr-facts");
    root.appendChild(facts);
    var view = {
      root: root,
      name: nameValue,
      owner: owner,
      occupancy: occupancy,
      settings: {}
    };
    view.admission = field(facts, "Availability");
    view.password = field(facts, "Password");
    view.activity = field(facts, "Activity");
    var players = disclosure(root, "Players in room", "lr-player-details");
    view.playersSummary = players.firstChild;
    view.playersList = element("ul", "lr-player-list");
    players.appendChild(view.playersList);
    view.playersNote = element("p", "lr-player-note");
    players.appendChild(view.playersNote);
    var details = disclosure(root, "Room details", "lr-room-details");
    var settings = element("dl", "lr-settings");
    details.appendChild(settings);
    Object.keys(settingLabels).forEach(function (key) {
      view.settings[key] = field(settings, settingLabels[key]);
    });
    details.appendChild(
      element(
        "p",
        "lr-setting-note",
        "Some more details about the rooms are provided below."
      )
    );
    var technical = element("dl", "lr-room-meta");
    details.appendChild(technical);
    view.id = field(technical, "Full room ID", "lr-room-id");
    view.full = field(technical, "At reported capacity");
    return view;
  }
  function updateRoom(view, room) {
    var signature = JSON.stringify(room);
    if (view.signature === signature) {
      return;
    }
    view.signature = signature;
    var id = String(room.roomId || "Unnamed room");
    var identity = roomIdentity(id);
    setText(view.owner, identity.owner);
    setText(view.name, identity.name);
    view.name.title = id;
    var capacity = room.maxPlayers === 0 ? "Unlimited" : value(room.maxPlayers);
    setText(view.occupancy, value(room.players) + " / " + capacity);
    view.occupancy.title = "Players / capacity reported by Photon";
    var admission = room.full
      ? "Full"
      : room.isOpen === false
        ? "Closed"
        : room.requiresPassword
          ? "Password required"
          : room.joinableWithoutPasswordByLobby
            ? "Joinable by lobby"
            : "Not joinable by lobby";
    setText(view.admission, admission);
    setText(
      view.password,
      room.requiresPassword === true
        ? "Required"
        : room.requiresPassword === false
          ? "Not Required"
          : "Unknown"
    );
    setText(
      view.activity,
      room.active === true
        ? "Occupied"
        : room.active === false
          ? "Empty"
          : "Unknown"
    );
    setText(view.id, id);
    setText(view.full, value(room.full));
    setText(
      view.playersSummary,
      "Players in room (" + value(room.players) + ")"
    );
    var names = Array.isArray(room.playerNames) ? room.playerNames : null;
    view.playersList.hidden = !names || names.length === 0;
    (names || []).forEach(function (name, index) {
      var item = view.playersList.children[index];
      if (!item) {
        item = element("li", "lr-player-name");
        view.playersList.appendChild(item);
      }
      setText(item, name);
    });
    while (view.playersList.children.length > (names ? names.length : 0)) {
      view.playersList.removeChild(
        view.playersList.children[view.playersList.children.length - 1]
      );
    }
    setText(
      view.playersNote,
      names === null
        ? "Player names are not available for this room yet."
        : names.length === 0
          ? room.players === 0
            ? "No players are listed in this room."
            : "The game has not published any player names yet."
          : "Names are supplied by the game and may briefly lag behind the player count."
    );
    Object.keys(settingLabels).forEach(function (key) {
      var setting = (room.settings || {})[key];
      var useYesNo = key === "FirstTimePlayer";
      setText(
        view.settings[key],
        useYesNo
          ? value(setting)
          : setting === true
            ? "On"
            : setting === false
              ? "Off"
              : value(setting)
      );
    });
  }
  var roomMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  var roomAnimations = new Set();

  function stopRoomAnimation(view) {
    if (!view.roomAnimation) {
      return;
    }
    var animation = view.roomAnimation;
    view.roomAnimation = null;
    roomAnimations.delete(view);
    animation.cancel();
  }

  function finishRoomAnimation(view) {
    var finish = view.finishRoomAnimation;
    stopRoomAnimation(view);
    view.finishRoomAnimation = null;
    if (finish) {
      finish();
    }
  }

  function animateRoom(view, entering, finish) {
    var node = view.root;
    var from = entering
      ? { opacity: 0, transform: "translateX(-28px)" }
      : { opacity: 1, transform: "translateX(0)" };

    if (view.roomAnimation) {
      var current = window.getComputedStyle(node);
      from = { opacity: current.opacity, transform: current.transform };
      stopRoomAnimation(view);
    }
    view.finishRoomAnimation = finish;

    if (roomMotion.matches || document.hidden || !node.isConnected ||
        typeof node.animate !== "function") {
      finishRoomAnimation(view);
      return;
    }

    var effect;
    try {
      effect = node.animate([
        from,
        entering
          ? { opacity: 1, transform: "translateX(0)" }
          : { opacity: 0, transform: "translateX(28px)" }
      ], {
        duration: 500,
        easing: "cubic-bezier(.2, .72, .3, 1)",
        fill: "both"
      });
    } catch (error) {
      finishRoomAnimation(view);
      return;
    }

    view.roomAnimation = effect;
    roomAnimations.add(view);
    effect.finished.then(function () {
      if (view.roomAnimation === effect) {
        finishRoomAnimation(view);
      }
    }, function () {
      if (view.roomAnimation === effect) {
        finishRoomAnimation(view);
      }
    });
  }

  function finishAllRoomAnimations() {
    Array.from(roomAnimations).forEach(finishRoomAnimation);
  }

  if (roomMotion.addEventListener) {
    roomMotion.addEventListener("change", function (event) {
      if (event.matches) {
        finishAllRoomAnimations();
      }
    });
  }
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) {
      finishAllRoomAnimations();
    }
  });

  function renderRooms(widget, data) {
    var present = new Set();
    var rooms = data.rooms.slice().sort(function (a, b) {
      return String(a.roomId).localeCompare(String(b.roomId));
    });
    rooms.forEach(function (room, index) {
      var id = String(room.roomId);
      present.add(id);
      var view = widget.roomViews.get(id);
      var entering = !view || view.exiting;
      if (!view) {
        view = createRoomView();
        widget.roomViews.set(id, view);
      } else if (view.exiting) {
        view.exiting = false;
        view.root.inert = view.originalInert;
      }
      updateRoom(view, room);
      // Preserve expanded details and focused controls across live updates.
      if (widget.rooms.children[index] !== view.root) {
        widget.rooms.insertBefore(
          view.root,
          widget.rooms.children[index] || null
        );
      }
      if (entering) {
        animateRoom(view, true, function () {});
      }
    });
    widget.roomViews.forEach(function (view, id) {
      if (!present.has(id) && !view.exiting) {
        view.exiting = true;
        view.originalInert = view.root.inert;
        view.root.inert = true;
        animateRoom(view, false, function () {
          if (view.exiting && widget.roomViews.get(id) === view) {
            view.root.remove();
            widget.roomViews.delete(id);
            widget.empty.hidden = widget.roomViews.size > 0;
          }
        });
      }
    });
    widget.empty.hidden = widget.roomViews.size > 0;
    setText(
      widget.empty,
      data.stale
        ? "Waiting for a live room list. No cached rooms are available."
        : "No public rooms are currently listed in this lobby."
    );
  }
  function renderCounts(widget, data) {
    if (!widget.countsReady || (data.stale && !data.lastRoomListAt && data.rooms.length === 0)) {
      return;
    }
    setCounter(widget.roomCount, data.roomCount);
    setCounter(widget.playerCount, data.playersInListedRooms);
    setCounter(
      widget.availableCount,
      data.rooms.filter(function (room) {
        return room.joinableByLobby === true;
      }).length
    );
  }
  function render(data) {
    lastData = data;
    currentWidgets().forEach(function (widget) {
      renderCounts(widget, data);
      setText(widget.feedRegion, region(data.region));
      setText(widget.version, value(data.appVersion));
      setText(
        widget.freshness,
        data.stale ? "Cached · may be outdated" : "Live connection"
      );
      setText(widget.snapshotTime, utc(data.checkedAt, true));
      setText(widget.eventTime, utc(data.lastRoomListAt, true));
      renderRooms(widget, data);
    });
    if (data.stale) {
      connectionStatus(
        "Cached data",
        "The game feed is reconnecting. Counts and rooms below are the last received values.",
        "stale"
      );
    } else {
      connectionStatus("Live", "", "live");
    }
    updateSummary();
  }
  function createWidget(root) {
    while (root.firstChild) {
      root.removeChild(root.firstChild);
    }
    var entrance = d1930MainBoxEntrance(root);
    var widget = { root: root, roomViews: new Map(), countsReady: !entrance };
    if (entrance) {
      entrance.then(function () {
        widget.countsReady = true;
        if (lastData && root.isConnected) {
          renderCounts(widget, lastData);
        }
      });
    }
    var header = element("div", "lr-header");
    var heading = element("div", "lr-heading");
    heading.appendChild(element("h2", "lr-title", "Public Lobby Overview"));
    header.appendChild(heading);
    var liveInfo = element("div", "lr-live-info");
    widget.status = element("span", "lr-status", "Connecting");
    widget.status.setAttribute("role", "status");
    liveInfo.appendChild(widget.status);
    var updated = element("p", "lr-updated");
    updated.setAttribute("aria-label", "Latest lobby event");
    widget.updated = element("span", "lr-update-time", "Not received yet");
    updated.appendChild(widget.updated);
    widget.age = element("span", "lr-update-age");
    widget.age.hidden = true;
    updated.appendChild(widget.age);
    liveInfo.appendChild(updated);
    header.appendChild(liveInfo);
    root.appendChild(header);
    widget.notice = element(
      "p",
      "lr-notice",
      "Connecting to the public room lobby…"
    );
    root.appendChild(widget.notice);
    var stats = element("dl", "lr-stats");
    widget.roomCount = field(stats, "Listed rooms", "lr-stat-value");
    widget.playerCount = field(
      stats,
      "Players in listed rooms",
      "lr-stat-value"
    );
    widget.availableCount = field(stats, "Open & not full", "lr-stat-value");
    root.appendChild(stats);
    widget.empty = element("p", "lr-empty", "Waiting for the first room list…");
    root.appendChild(widget.empty);
    widget.rooms = element("ul", "lr-rooms");
    widget.rooms.setAttribute("aria-label", "Public game rooms");
    root.appendChild(widget.rooms);
    var help = element(
      "p",
      "lr-help",
      "Counts use the capacity reported by Photon Engine, which may differ from the game menu. Occupied means at least one player. It does not indicate AFK activity."
    );
    help.appendChild(element("br"));
    help.appendChild(document.createTextNode("Also Note that if rooms are showing something like n + 1 rooms out of n like n = 10 and it shows 11/10 then it is of no guarantee that will occur. By default the rooms are designed to accomodate n people with one slot for buffer. It's quite a rare instance if 2 people login into the same room at same time then it will show 11/10 or similar 13/12. Even though actual capacity is 13 or 11 there is no guarantee you would actually get into the room if its 12/12 or 10/10."));
    root.appendChild(help);
    var fallback = element("p", "lr-fallback");
    var fallbackLink = element("a", "", "Open the standalone room list");
    fallbackLink.href = endpoint
      .replace(/^wss:/, "https:")
      .replace(/^ws:/, "http:")
      .replace(/\/events$/, "/view");
    fallback.appendChild(fallbackLink);
    root.appendChild(fallback);
    var info = disclosure(root, "About this Live Data", "lr-feed-details");
    var metadata = element("dl", "lr-feed-meta");
    info.appendChild(metadata);
    widget.feedRegion = field(metadata, "Region");
    widget.version = field(metadata, "Game network version");
    widget.freshness = field(metadata, "Data freshness");
    widget.snapshotTime = field(metadata, "Snapshot generated");
    widget.eventTime = field(metadata, "Last lobby event");
    mw.hook("d1930.live-rooms-ready").fire();
    return widget;
  }
  function stopSocket() {
    clearTimeout(connectionTimer);
    connectionTimer = null;
    if (socket) {
      var oldSocket = socket;
      socket = null;
      oldSocket.onclose = null;
      oldSocket.onerror = null;
      oldSocket.onmessage = null;
      oldSocket.close();
    }
  }
  function stopPolling() {
    clearTimeout(pollTimer);
    pollTimer = null;
    if (pollController) {
      var controller = pollController;
      pollController = null;
      controller.abort();
    }
  }
  function disconnect() {
    clearTimeout(reconnectTimer);
    reconnectTimer = null;
    clearTimeout(summaryTimer);
    summaryTimer = null;
    stopSocket();
    stopPolling();
  }
  function validSnapshot(data) {
    return (
      data &&
      Array.isArray(data.rooms) &&
      data.rooms.length <= 1000 &&
      typeof data.stale === "boolean" &&
      Number.isSafeInteger(data.roomCount) &&
      data.roomCount >= 0 &&
      Number.isSafeInteger(data.playersInListedRooms) &&
      data.playersInListedRooms >= 0 &&
      data.rooms.every(function (room) {
        return (
          room &&
          typeof room.roomId === "string" &&
          room.roomId.length <= 1000 &&
          Number.isSafeInteger(room.players) &&
          room.players >= 0 &&
          Number.isSafeInteger(room.maxPlayers) &&
          room.maxPlayers >= 0 &&
          (room.playerNames == null ||
            (Array.isArray(room.playerNames) &&
              room.playerNames.length <= 1000 &&
              room.playerNames.every(function (name) {
                return typeof name === "string" && name.length <= 32767;
              })))
        );
      })
    );
  }
  function acceptSnapshot(data, polling) {
    if (!validSnapshot(data)) {
      throw new Error("Invalid room data");
    }
    snapshotReceivedAt = performance.now();
    render(data);
    if (polling && !data.stale) {
      connectionStatus(
        "Live · polling",
        "Updates every 15 seconds while the live connection is unavailable.",
        "live"
      );
    }
  }
  function poll() {
    clearTimeout(pollTimer);
    pollTimer = null;
    if (!wanted() || !pollMode || pollController) {
      return;
    }
    var controller = new AbortController();
    pollController = controller;
    var timeout = setTimeout(function () {
      controller.abort();
    }, 8000);
    var url = endpoint
      .replace(/^wss:/, "https:")
      .replace(/^ws:/, "http:")
      .replace(/\/events$/, "/rooms");
    fetch(url, {
      cache: "no-store",
      credentials: "omit",
      signal: controller.signal
    })
      .then(function (response) {
        if (!response.ok && response.status !== 503) {
          throw new Error("Room service unavailable");
        }
        return response.text();
      })
      .then(function (text) {
        if (pollController !== controller || !wanted() || !pollMode) {
          return;
        }
        if (text.length > 1024 * 1024) {
          throw new Error("Room data too large");
        }
        acceptSnapshot(JSON.parse(text), true);
      })
      .catch(function () {
        if (pollController === controller && wanted() && pollMode) {
          connectionStatus(
            "Unavailable",
            lastData
              ? "Room service unavailable or busy. Displayed values may be outdated; retrying automatically."
              : "Room service unavailable or busy. Retrying automatically.",
            "stale"
          );
        }
      })
      .finally(function () {
        clearTimeout(timeout);
        if (pollController !== controller) {
          return;
        }
        pollController = null;
        if (wanted() && pollMode) {
          pollTimer = setTimeout(poll, 15000);
        }
      });
  }
  function failedConnection(connection) {
    if (socket !== connection) {
      return;
    }
    stopSocket();
    socketFailures += 1;
    connectionStatus(
      "Reconnecting",
      lastData
        ? "Connection interrupted. Displayed values may be outdated; retrying automatically."
        : "The live connection is unavailable. Retrying automatically.",
      "stale"
    );
    if (
      socketFailures >= 3 &&
      typeof fetch === "function" &&
      typeof AbortController === "function"
    ) {
      pollMode = true;
      poll();
    }
    scheduleReconnect();
  }
  function armConnectionTimeout(connection, delay) {
    clearTimeout(connectionTimer);
    connectionTimer = setTimeout(function () {
      failedConnection(connection);
    }, delay);
  }
  function connect() {
    if (!wanted() || socket) {
      return;
    }
    clearTimeout(reconnectTimer);
    reconnectTimer = null;
    if (!pollMode) {
      connectionStatus(
        lastData ? "Reconnecting" : "Connecting",
        lastData
          ? "Showing the last received room list while the connection resumes."
          : "Connecting to the public room lobby…",
        "connecting"
      );
    }
    var connection;
    try {
      connection = new WebSocket(endpoint);
    } catch (error) {
      socketFailures += 1;
      if (
        socketFailures >= 3 &&
        typeof fetch === "function" &&
        typeof AbortController === "function"
      ) {
        pollMode = true;
        poll();
      }
      connectionStatus(
        "Reconnecting",
        "The live connection is unavailable. Retrying automatically.",
        "stale"
      );
      scheduleReconnect();
      return;
    }
    socket = connection;
    // Each attempt has its own deadline, including the opening handshake and first snapshot.
    armConnectionTimeout(connection, 15000);
    connection.onmessage = function (event) {
      if (socket !== connection) {
        return;
      }
      try {
        if (typeof event.data !== "string" || event.data.length > 1024 * 1024) {
          throw new Error("Invalid room message");
        }
        var data = JSON.parse(event.data);
        if (!validSnapshot(data)) {
          throw new Error("Invalid room data");
        }
        pollMode = false;
        stopPolling();
        socketFailures = 0;
        retryDelay = 1000;
        acceptSnapshot(data, false);
        armConnectionTimeout(connection, 45000);
      } catch (error) {
        failedConnection(connection);
      }
    };
    connection.onerror = function () {
      failedConnection(connection);
    };
    connection.onclose = function () {
      failedConnection(connection);
    };
  }
  function scheduleReconnect() {
    if (!wanted() || reconnectTimer) {
      return;
    }
    var delay = pollMode ? 60000 : retryDelay;
    // Spread retries across visitors after a shared network or server interruption.
    delay = Math.round(delay * (0.8 + Math.random() * 0.4));
    reconnectTimer = setTimeout(connect, delay);
    retryDelay = Math.min(retryDelay * 2, 60000);
  }
  function discover() {
    document.querySelectorAll(".d1930-live-rooms").forEach(function (root) {
      if (root.getAttribute("data-live-rooms-ready") === "1") {
        return;
      }
      root.setAttribute("data-live-rooms-ready", "1");
      widgets.push(createWidget(root));
    });
    var savedView = connectionView;
    if (lastData) {
      render(lastData);
    }
    connectionStatus(savedView.label, savedView.message, savedView.state);
    if (wanted()) {
      connect();
      if (pollMode) {
        poll();
      }
      updateSummary();
    } else {
      disconnect();
    }
  }
  document.addEventListener("visibilitychange", function () {
    if (wanted()) {
      retryDelay = 1000;
      updateSummary();
      connect();
      if (pollMode) {
        poll();
      }
    } else {
      disconnect();
      connectionStatus(
        "Paused",
        "Live updates resume when this tab is visible again.",
        "paused"
      );
    }
  });
  window.addEventListener("pagehide", function () {
    pageActive = false;
    disconnect();
  });
  window.addEventListener("pageshow", function () {
    pageActive = true;
    discover();
  });
  mw.hook("d1930.statistics-counter").add(function (update) {
    setCounter = update;
    if (lastData) {
      currentWidgets().forEach(function (widget) {
        renderCounts(widget, lastData);
      });
    }
  });
  mw.hook("wikipage.content").add(discover);
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", discover);
  } else {
    discover();
  }
});
/* LIVE ROOMS END */