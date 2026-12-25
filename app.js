"use strict";

const DB_NAME = "my-music-library";
const DB_VERSION = 1;
const APP_NAME = "My Music";
const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const audio = $("#audioPlayer");
const appState = {
  db: null, lang: localStorage.getItem("mm-lang") || "ar",
  theme: localStorage.getItem("mm-theme") || "dark", tracks: [], results: [],
  queue: [], queueIndex: -1, shuffle: false, repeat: "off", filter: "all",
  playlistId: null, current: null, objectUrl: null, youtube: null, toastTimer: null
};

const words = {
  ar: {
    install:"تثبيت التطبيق",welcome:"مساحتك الموسيقية",homeHeading:"موسيقاك، في أي مكان",
    homeText:"احفظ ملفاتك هنا واستمع إليها حتى دون اتصال بالإنترنت.",findMusic:"ابحث عن موسيقى",
    recentlyAdded:"أُضيفت مؤخرًا",seeAll:"عرض المكتبة",emptyLibrary:"مكتبتك فارغة. استورد ملفات صوتية من هاتفك للبدء.",
    searchHeading:"ابحث عن موسيقى",searchHelp:"ابحث في خدمات الموسيقى. يحتاج البحث إلى اتصال بالإنترنت.",
    searchPlaceholder:"اسم أغنية أو فنان",search:"بحث",libraryHeading:"مكتبتي",
    libraryHelp:"الملفات المحفوظة تبقى على هذا الجهاز.",import:"استيراد من الهاتف",
    export:"تصدير نسخة احتياطية",restore:"استعادة نسخة احتياطية",allSongs:"كل الأغاني",
    favorites:"المفضلة",newPlaylist:"＋ قائمة جديدة",libraryEmpty:"لا توجد أغانٍ محفوظة بعد.",
    settingsHeading:"الإعدادات",youtubeKeyHelp:"أدخل مفتاحك للبحث. لا يُحفظ المفتاح داخل ملفات التطبيق.",
    jamendoKeyHelp:"أدخل Client ID المجاني للبحث في Jamendo.",show:"إظهار",saveKeys:"حفظ الإعدادات",
    storageHeading:"التخزين على الجهاز",storageHelp:"اطلب من المتصفح الاحتفاظ بملفات الموسيقى داخل التطبيق. قد يرفض المتصفح الطلب.",
    persist:"طلب تخزين دائم",offlineHeading:"حول العمل دون اتصال",
    offlineHelp:"يفتح التطبيق وملفاتك المحفوظة دون إنترنت بعد أول زيارة. البحث والبث من الإنترنت يحتاجان إلى اتصال.",
    nothingPlaying:"لا شيء قيد التشغيل",home:"الرئيسية",searchNav:"بحث",library:"المكتبة",settings:"الإعدادات",
    saved:"تم الحفظ داخل التطبيق",savedOne:"تم حفظ",favorite:"إضافة للمفضلة",unfavorite:"إزالة من المفضلة",
    play:"تشغيل",download:"تنزيل",queue:"إضافة إلى قائمة التشغيل",onlineOnly:"عبر الإنترنت فقط",
    saving:"جارٍ الحفظ…",searching:"جارٍ البحث…",noResults:"لم يتم العثور على نتائج.",
    searchError:"تعذر البحث. تحقق من الاتصال والإعدادات وحاول مرة أخرى.",
    missingYouTube:"أضف مفتاح YouTube API من الإعدادات للبحث.",missingJamendo:"أضف Jamendo Client ID من الإعدادات للبحث.",
    youtubeNote:"افتح الفيديو في مشغل YouTube الرسمي. يتطلب الاتصال بالإنترنت.",
    noDownloads:"لا يوجد رابط تنزيل متاح لهذا العنصر.",downloadError:"تعذر التنزيل. قد لا يسمح المصدر بالحفظ أو قد يمنع الاتصال.",
    importDone:"حُفظ الملف",importFailed:"تعذر حفظ الملف",savedCount:"تم حفظ الملفات المحددة.",
    backupDone:"تم إنشاء النسخة الاحتياطية.",backupError:"تعذر تصدير النسخة الاحتياطية.",
    restoreDone:"تمت استعادة النسخة الاحتياطية.",restoreError:"تعذر استعادة النسخة الاحتياطية.",
    persisted:"تم السماح بالتخزين الدائم.",notPersisted:"لم يمنح المتصفح التخزين الدائم.",
    persistentUnsupported:"التخزين الدائم غير متاح في هذا المتصفح.",keysSaved:"تم حفظ الإعدادات على هذا الجهاز.",
    playlistPrompt:"اكتب اسم قائمة التشغيل الجديدة",playlistCreated:"تم إنشاء قائمة التشغيل",
    playlistAdded:"أضيفت الأغنية إلى القائمة",noPlaylist:"أنشئ قائمة تشغيل أولًا.",
    queueAdded:"أضيفت إلى قائمة التشغيل",nothingToPlay:"لا توجد أغانٍ قابلة للتشغيل هنا.",
    onlineNeeded:"هذا المحتوى يحتاج إلى الإنترنت.",playbackError:"تعذر تشغيل هذا الملف.",
    favoriteOnline:"مفضلة — عبر الإنترنت فقط",repeatOff:"التكرار متوقف",repeatAll:"تكرار القائمة",
    repeatOne:"تكرار الأغنية",all:"الكل",yourPlaylists:"قوائم التشغيل",playlist:"قائمة تشغيل",
    fileSaved:"حُفظت نسخة داخل التطبيق",artUnavailable:"لا يمكن قراءة الملف",showing:"النتائج من",
    freeApiHelp:"في Google Cloud أنشئ مشروعًا، فعّل YouTube Data API v3، ثم أنشئ مفتاح API. لا ترفع المفتاح إلى GitHub.",
    fileImported:"حُفظت نسخة من الملف داخل التطبيق. يمكنك حذف الأصل من الهاتف."
  },
  en: {
    install:"Install app",welcome:"YOUR MUSIC SPACE",homeHeading:"Your music, anywhere",
    homeText:"Keep your audio here and listen even without an internet connection.",findMusic:"Find music",
    recentlyAdded:"Recently added",seeAll:"Open library",emptyLibrary:"Your library is empty. Import audio files from your phone to get started.",
    searchHeading:"Find music",searchHelp:"Search music services. Searching requires an internet connection.",
    searchPlaceholder:"Song or artist name",search:"Search",libraryHeading:"My Library",
    libraryHelp:"Saved files stay on this device.",import:"Import from phone",export:"Export backup",
    restore:"Restore backup",allSongs:"All songs",favorites:"Favorites",newPlaylist:"＋ New playlist",
    libraryEmpty:"No saved songs yet.",settingsHeading:"Settings",
    youtubeKeyHelp:"Add your key to search. It is not stored in the app files.",
    jamendoKeyHelp:"Add a free Client ID to search Jamendo.",show:"Show",saveKeys:"Save settings",
    storageHeading:"Device storage",storageHelp:"Ask your browser to keep music files in this app. The browser may deny the request.",
    persist:"Request persistent storage",offlineHeading:"About offline use",
    offlineHelp:"After the first visit, the app and saved files open without internet. Online search and streaming still need a connection.",
    nothingPlaying:"Nothing playing",home:"Home",searchNav:"Search",library:"Library",settings:"Settings",
    saved:"Saved in the app",savedOne:"Saved",favorite:"Add favorite",unfavorite:"Remove favorite",
    play:"Play",download:"Download",queue:"Add to queue",onlineOnly:"Online only",
    saving:"Saving…",searching:"Searching…",noResults:"No results found.",
    searchError:"Search failed. Check your connection and settings, then try again.",
    missingYouTube:"Add a YouTube API key in Settings to search.",missingJamendo:"Add a Jamendo Client ID in Settings to search.",
    youtubeNote:"Videos play in the official YouTube player. Internet is required.",
    noDownloads:"No download link is available for this item.",downloadError:"Download failed. The source may not permit saving or may block the request.",
    importDone:"Saved file",importFailed:"Could not save file",savedCount:"Selected files saved.",
    backupDone:"Backup created.",backupError:"Could not export the backup.",
    restoreDone:"Backup restored.",restoreError:"Could not restore the backup.",
    persisted:"Persistent storage was granted.",notPersisted:"The browser did not grant persistent storage.",
    persistentUnsupported:"Persistent storage is not available in this browser.",keysSaved:"Settings saved on this device.",
    playlistPrompt:"Enter a name for the new playlist",playlistCreated:"Playlist created",
    playlistAdded:"Song added to playlist",noPlaylist:"Create a playlist first.",
    queueAdded:"Added to queue",nothingToPlay:"There are no playable songs here.",
    onlineNeeded:"This content needs an internet connection.",playbackError:"Could not play this file.",
    favoriteOnline:"Favorite — online only",repeatOff:"Repeat off",repeatAll:"Repeat queue",
    repeatOne:"Repeat one",all:"All",yourPlaylists:"Playlists",playlist:"Playlist",
    fileSaved:"A copy is saved in the app",artUnavailable:"File could not be read",showing:"Results from",
    freeApiHelp:"In Google Cloud, create a project, enable YouTube Data API v3, then create an API key. Never upload the key to GitHub.",
    fileImported:"A copy is saved in the app. You can delete the original from your phone."
  }
};

const t = key => words[appState.lang][key] || words.en[key] || key;
const notify = message => {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(appState.toastTimer);
  appState.toastTimer = setTimeout(() => toast.classList.remove("show"), 2800);
};
const makeId = () => crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
const openDatabase = () => new Promise((resolve, reject) => {
  const request = indexedDB.open(DB_NAME, DB_VERSION);
  request.onupgradeneeded = () => {
    const db = request.result;
    if (!db.objectStoreNames.contains("tracks")) db.createObjectStore("tracks", { keyPath: "id" });
    if (!db.objectStoreNames.contains("playlists")) db.createObjectStore("playlists", { keyPath: "id" });
  };
  request.onsuccess = () => resolve(request.result);
  request.onerror = () => reject(request.error);
});
const storeRequest = (store, mode, action) => new Promise((resolve, reject) => {
  const tx = appState.db.transaction(store, mode);
  const request = action(tx.objectStore(store));
  request.onsuccess = () => resolve(request.result);
  request.onerror = () => reject(request.error);
});
const readAll = store => storeRequest(store, "readonly", objectStore => objectStore.getAll());
const put = (store, value) => storeRequest(store, "readwrite", objectStore => objectStore.put(value));
const remove = (store, key) => storeRequest(store, "readwrite", objectStore => objectStore.delete(key));
const esc = value => String(value ?? "");

function applyLanguage() {
  document.documentElement.lang = appState.lang;
  document.documentElement.dir = appState.lang === "ar" ? "rtl" : "ltr";
  $$("[data-i18n]").forEach(node => { node.textContent = t(node.dataset.i18n); });
  $("#query").placeholder = t("searchPlaceholder");
  $("#languageBtn").textContent = appState.lang === "ar" ? "English" : "العربية";
  $("#themeBtn").textContent = appState.theme === "dark" ? "☼" : "☾";
  $("#themeBtn").title = appState.theme === "dark" ? "Light mode" : "Dark mode";
  document.body.classList.toggle("theme-dark", appState.theme === "dark");
  document.body.classList.toggle("theme-light", appState.theme === "light");
  $("#repeatBtn").title = t(appState.repeat === "one" ? "repeatOne" : appState.repeat === "all" ? "repeatAll" : "repeatOff");
}

function showView(id) {
  $$(".view").forEach(view => view.classList.toggle("active", view.id === id));
  $$(".nav-button").forEach(button => button.classList.toggle("active", button.dataset.view === id));
  if (id === "libraryView") renderLibrary();
  if (id === "homeView") renderHome();
}

function trackCard(track, context = "library") {
  const card = document.createElement("article");
  card.className = "track-card";
  const art = document.createElement("div");
  art.className = "track-art";
  art.textContent = track.artwork ? "♪" : "♫";
  const info = document.createElement("div");
  info.className = "track-info";
  const title = document.createElement("strong");
  title.textContent = track.title || "Untitled";
  if (track.kind === "youtube" && track.favorite) {
    const badge = document.createElement("small");
    badge.className = "badge";
    badge.textContent = t("onlineOnly");
    title.append(" ", badge);
  }
  const artist = document.createElement("span");
  artist.textContent = `${track.artist || track.source || ""}${track.source ? ` · ${track.source}` : ""}`;
  info.append(title, artist);
  const actions = document.createElement("div");
  actions.className = "track-actions";
  const addAction = (action, label, titleText) => {
    const button = document.createElement("button");
    button.type = "button";
    button.dataset.action = action;
    button.dataset.track = track.id;
    button.textContent = label;
    button.title = titleText || label;
    actions.append(button);
  };
  addAction("play", "▶", t("play"));
  addAction("queue", "＋", t("queue"));
  addAction(track.favorite ? "unfavorite" : "favorite", track.favorite ? "♥" : "♡", t(track.favorite ? "unfavorite" : "favorite"));
  if (track.canDownload) addAction("download", "↓", t("download"));
  if (context === "library") addAction("playlist", "▤", t("playlist"));
  card.append(art, info, actions);
  return card;
}

function renderHome() {
  const list = $("#homeTracks");
  list.replaceChildren();
  const saved = appState.tracks.filter(item => item.blob || item.kind === "youtube" || item.favorite).slice(-5).reverse();
  $("#homeEmpty").style.display = saved.length ? "none" : "block";
  saved.forEach(track => list.append(trackCard(track)));
}

function renderLibrary() {
  const list = $("#libraryTracks");
  list.replaceChildren();
  let tracks = [...appState.tracks].reverse();
  if (appState.filter === "favorites") tracks = tracks.filter(track => track.favorite);
  if (appState.filter === "playlist" && appState.playlistId) {
    const playlist = appState.playlists?.find(item => item.id === appState.playlistId);
    tracks = (playlist?.trackIds || []).map(id => appState.tracks.find(track => track.id === id)).filter(Boolean);
  }
  $("#libraryEmpty").style.display = tracks.length ? "none" : "block";
  tracks.forEach(track => list.append(trackCard(track)));
  renderPlaylists();
}

function renderQueue() {
  const panel = $("#queuePanel");
  if (!panel) return;
  panel.replaceChildren();
  const heading = document.createElement("h3");
  heading.textContent = t("queue");
  panel.append(heading);
  if (!appState.queue.length) {
    const empty = document.createElement("p");
    empty.className = "muted";
    empty.textContent = t("nothingToPlay");
    panel.append(empty);
    return;
  }
  appState.queue.forEach((track, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `queue-item${appState.current?.id === track.id ? " current" : ""}`;
    button.dataset.queueIndex = String(index);
    const label = document.createElement("span");
    label.textContent = `${index + 1}. ${track.title}`;
    button.append(label);
    panel.append(button);
  });
}

function renderPlaylists() {
  const holder = $("#playlistList");
  holder.replaceChildren();
  if (!appState.playlists?.length) return;
  const label = document.createElement("span");
  label.className = "muted";
  label.textContent = `${t("yourPlaylists")}:`;
  holder.append(label);
  appState.playlists.forEach(playlist => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `filter-button playlist-chip${appState.playlistId === playlist.id ? " selected" : ""}`;
    button.textContent = playlist.name;
    button.addEventListener("click", () => {
      appState.playlistId = appState.playlistId === playlist.id ? null : playlist.id;
      appState.filter = appState.playlistId ? "playlist" : "all";
      $$(".filter-button[data-filter]").forEach(item => item.classList.toggle("selected", item.dataset.filter === appState.filter));
      renderLibrary();
    });
    holder.append(button);
  });
}

function formatTime(seconds) {
  if (!Number.isFinite(seconds)) return "0:00";
  return `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;
}

function updateNowPlaying(track) {
  $("#nowTitle").textContent = track?.title || t("nothingPlaying");
  $("#nowArtist").textContent = track?.artist || "";
  if ("mediaSession" in navigator && "MediaMetadata" in window && track) {
    navigator.mediaSession.metadata = new MediaMetadata({
      title: track.title || APP_NAME, artist: track.artist || "", album: track.source || APP_NAME,
      artwork: [{ src: new URL("./assets/icon.svg", location.href).href, sizes: "512x512", type: "image/svg+xml" }]
    });
    navigator.mediaSession.playbackState = "playing";
  }
}

async function playTrack(track, queue = null, index = -1) {
  if (!track) return;
  if (!track.blob && track.kind !== "youtube" && !navigator.onLine) { notify(t("onlineNeeded")); return; }
  appState.current = track;
  if (queue) {
    appState.queue = queue;
    appState.queueIndex = index >= 0 ? index : queue.findIndex(item => item.id === track.id);
  } else if (!appState.queue.some(item => item.id === track.id)) {
    appState.queue = [track];
    appState.queueIndex = 0;
  }
  updateNowPlaying(track);
  $("#playPauseBtn").textContent = "❚❚";
  if (appState.objectUrl) URL.revokeObjectURL(appState.objectUrl);
  appState.objectUrl = null;
  if (track.kind === "youtube") {
    if (!navigator.onLine) { notify(t("onlineNeeded")); $("#playPauseBtn").textContent = "▶"; return; }
    $("#youtubeHost").classList.add("visible");
    audio.pause();
    if (window.YT?.Player) startYoutube(track);
    else loadYoutubeApi(track);
    notify(t("youtubeNote"));
    return;
  }
  $("#youtubeHost").classList.remove("visible");
  if (track.blob) {
    appState.objectUrl = URL.createObjectURL(track.blob);
    audio.src = appState.objectUrl;
  } else if (track.streamUrl) audio.src = track.streamUrl;
  else { notify(t("onlineNeeded")); $("#playPauseBtn").textContent = "▶"; return; }
  try { await audio.play(); }
  catch { $("#playPauseBtn").textContent = "▶"; notify(t("playbackError")); }
}

function loadYoutubeApi(track) {
  window.onYouTubeIframeAPIReady = () => startYoutube(appState.current || track);
  if (document.querySelector('script[data-youtube-api]')) return;
  const script = document.createElement("script");
  script.src = "https://www.youtube.com/iframe_api";
  script.dataset.youtubeApi = "true";
  script.onerror = () => notify(t("playbackError"));
  document.head.append(script);
}

function startYoutube(track) {
  if (!window.YT?.Player || !track?.videoId) return;
  const config = {
    videoId: track.videoId, width: "100%", height: "100%",
    playerVars: { playsinline: 1, origin: location.origin, autoplay: 1, rel: 0 },
    events: {
      onReady: event => event.target.playVideo(),
      onStateChange: event => {
        if (event.data === window.YT.PlayerState.ENDED) advanceQueue();
        if (event.data === window.YT.PlayerState.PAUSED) $("#playPauseBtn").textContent = "▶";
        if (event.data === window.YT.PlayerState.PLAYING) $("#playPauseBtn").textContent = "❚❚";
      },
      onError: () => notify(t("playbackError"))
    }
  };
  if (appState.youtube) appState.youtube.loadVideoById(track.videoId);
  else appState.youtube = new window.YT.Player("youtubeHost", config);
}

function currentQueueIndex() {
  const idx = appState.queue.findIndex(item => item.id === appState.current?.id);
  return idx < 0 ? appState.queueIndex : idx;
}

function advanceQueue(direction = 1) {
  if (!appState.queue.length) return;
  if (appState.repeat === "one" && direction === 1) { playTrack(appState.current, appState.queue, currentQueueIndex()); return; }
  let next = currentQueueIndex() + direction;
  if (appState.shuffle && direction === 1 && appState.queue.length > 1) {
    const choices = appState.queue.map((_, i) => i).filter(i => i !== currentQueueIndex());
    next = choices[Math.floor(Math.random() * choices.length)];
  }
  if (next < 0 || next >= appState.queue.length) {
    if (appState.repeat === "all") next = (next + appState.queue.length) % appState.queue.length;
    else { $("#playPauseBtn").textContent = "▶"; if ("mediaSession" in navigator) navigator.mediaSession.playbackState = "paused"; return; }
  }
  appState.queueIndex = next;
  playTrack(appState.queue[next], appState.queue, next);
}

function searchBaseResult(fields) {
  return { ...fields, favorite: false, canDownload: false, downloadUrl: "", blob: null };
}

async function fetchJSON(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Request failed (${response.status})`);
  return response.json();
}

async function searchYouTube(query) {
  const key = localStorage.getItem("mm-youtube-key")?.trim();
  if (!key) throw new Error("missingYouTube");
  const url = new URL("https://www.googleapis.com/youtube/v3/search");
  url.search = new URLSearchParams({ part:"snippet", type:"video", videoCategoryId:"10", maxResults:"20", q:query, key }).toString();
  const data = await fetchJSON(url);
  return (data.items || []).map(item => searchBaseResult({
    id:`yt:${item.id.videoId}`, kind:"youtube", videoId:item.id.videoId,
    title:item.snippet.title, artist:item.snippet.channelTitle, source:"YouTube"
  }));
}

async function searchAudius(query) {
  const discovery = await fetchJSON("https://api.audius.co");
  const host = (discovery.data || []).find(item => item.api)?.api || "https://api.audius.co";
  const url = new URL("/v1/tracks/search", host);
  url.search = new URLSearchParams({ query, app_name:"MyMusicPWA" }).toString();
  const data = await fetchJSON(url);
  return (data.data || []).map(item => searchBaseResult({
    id:`audius:${item.id}`, kind:"remote", title:item.title, artist:item.user?.name,
    source:"Audius", streamUrl:`${host}/v1/tracks/${encodeURIComponent(item.id)}/stream?app_name=MyMusicPWA`,
    canDownload:item.downloadable === true,
    downloadUrl:item.downloadable === true ? `${host}/v1/tracks/${encodeURIComponent(item.id)}/download?app_name=MyMusicPWA` : ""
  }));
}

async function searchJamendo(query) {
  const clientId = localStorage.getItem("mm-jamendo-key")?.trim();
  if (!clientId) throw new Error("missingJamendo");
  const url = new URL("https://api.jamendo.com/v3.0/tracks/");
  url.search = new URLSearchParams({ client_id:clientId, format:"json", limit:"20", search:query, audioformat:"mp31", audiodownload:"true" }).toString();
  const data = await fetchJSON(url);
  return (data.results || []).map(item => searchBaseResult({
    id:`jamendo:${item.id}`, kind:"remote", title:item.name, artist:item.artist_name,
    source:"Jamendo", streamUrl:item.audio, canDownload:item.audiodownload_allowed === true && Boolean(item.audiodownload),
    downloadUrl:item.audiodownload_allowed === true ? item.audiodownload : ""
  }));
}

async function searchArchive(query) {
  const search = new URL("https://archive.org/advancedsearch.php");
  search.search = new URLSearchParams({ q:`${query} AND mediatype:audio`, "fl[]":"identifier,title,creator", rows:"20", output:"json" }).toString();
  const data = await fetchJSON(search);
  const docs = data.response?.docs || [];
  return Promise.all(docs.map(async doc => {
    const item = await fetchJSON(`https://archive.org/metadata/${encodeURIComponent(doc.identifier)}`);
    const meta = item.metadata || {};
    const license = String(meta.licenseurl || "").toLowerCase();
    const rights = String(meta.rights || meta.license || "").toLowerCase();
    const openlyLicensed = license.includes("creativecommons.org/licenses/") || rights.includes("public domain");
    const file = (item.files || []).find(entry => /\.(mp3|ogg|oga|flac|m4a|wav)$/i.test(entry.name || "") &&
      entry.private !== "true" && !/access-restricted|dark/i.test(String(entry.format || "")));
    const allowed = Boolean(file && openlyLicensed && meta["access-restricted-item"] !== "true");
    const downloadUrl = allowed ? `https://archive.org/download/${encodeURIComponent(doc.identifier)}/${String(file.name).split("/").map(encodeURIComponent).join("/")}` : "";
    return searchBaseResult({
      id:`archive:${doc.identifier}`, kind:"remote", title:doc.title || doc.identifier,
      artist:Array.isArray(doc.creator) ? doc.creator.join(", ") : doc.creator || "Internet Archive",
      source:"Internet Archive", streamUrl:downloadUrl || "",
      canDownload:allowed, downloadUrl
    });
  }));
}

async function runSearch(event) {
  event.preventDefault();
  const query = $("#query").value.trim();
  const source = $("#sourceSelect").value;
  if (!query) return;
  $("#searchNotice").textContent = t("searching");
  $("#searchResults").replaceChildren();
  try {
    const methods = { youtube:searchYouTube, audius:searchAudius, jamendo:searchJamendo, archive:searchArchive };
    appState.results = await methods[source](query);
    $("#searchNotice").textContent = appState.results.length ? `${t("showing")} ${source}` : t("noResults");
    appState.results.forEach(track => $("#searchResults").append(trackCard(track, "search")));
  } catch (error) {
    $("#searchNotice").textContent = error.message === "missingYouTube" ? t("missingYouTube") :
      error.message === "missingJamendo" ? t("missingJamendo") : t("searchError");
  }
}

async function favoriteTrack(track) {
  const existing = appState.tracks.find(item => item.id === track.id);
  if (existing) { existing.favorite = true; await put("tracks", existing); }
  else {
    const favorite = { ...track, favorite:true, blob:null, savedAt:Date.now() };
    await put("tracks", favorite);
  }
  await refreshTracks();
  notify(track.kind === "youtube" ? t("favoriteOnline") : t("saved"));
}

async function toggleFavorite(track) {
  const saved = appState.tracks.find(item => item.id === track.id);
  if (saved) {
    saved.favorite = !saved.favorite;
    if (!saved.favorite && !saved.blob && saved.kind !== "youtube") await remove("tracks", saved.id);
    else await put("tracks", saved);
  } else await favoriteTrack(track);
  await refreshTracks();
}

async function downloadTrack(track) {
  if (!track.canDownload || !track.downloadUrl) { notify(t("noDownloads")); return; }
  notify(t("saving"));
  try {
    const response = await fetch(track.downloadUrl);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const blob = await response.blob();
    if (!blob.size) throw new Error("Empty download");
    const saved = { ...track, id:track.id, blob, kind:"file", streamUrl:"", favorite:false, canDownload:false, savedAt:Date.now() };
    await put("tracks", saved);
    await refreshTracks();
    notify(`${t("savedOne")}: ${track.title}`);
    requestPersistence();
  } catch {
    notify(t("downloadError"));
  }
}

async function addToPlaylist(track) {
  if (!appState.playlists?.length) { notify(t("noPlaylist")); return; }
  const names = appState.playlists.map((item, index) => `${index + 1}. ${item.name}`).join("\n");
  const answer = prompt(`${t("playlist")}\n${names}\n\n${t("playlistPrompt")}`);
  if (!answer) return;
  const playlist = appState.playlists.find(item => item.name.toLowerCase() === answer.trim().toLowerCase()) ||
    appState.playlists[Number.parseInt(answer, 10) - 1];
  if (!playlist) return;
  if (!appState.tracks.some(item => item.id === track.id)) await favoriteTrack(track);
  if (!playlist.trackIds.includes(track.id)) playlist.trackIds.push(track.id);
  await put("playlists", playlist);
  await refreshTracks();
  notify(t("playlistAdded"));
}

async function handleTrackAction(event) {
  const button = event.target.closest("button[data-action]");
  if (!button) return;
  const track = [...appState.results, ...appState.tracks].find(item => item.id === button.dataset.track);
  if (!track) return;
  const libraryOrder = [...appState.tracks].reverse();
  if (button.dataset.action === "play") {
    const queue = libraryOrder.some(item => item.id === track.id) ? libraryOrder.filter(item => item.blob || item.streamUrl || item.kind === "youtube") : appState.results;
    await playTrack(track, queue, queue.findIndex(item => item.id === track.id));
  }
  if (button.dataset.action === "queue") {
    if (!appState.queue.some(item => item.id === track.id)) appState.queue.push(track);
    renderQueue();
    notify(t("queueAdded"));
  }
  if (button.dataset.action === "favorite") await toggleFavorite(track);
  if (button.dataset.action === "unfavorite") await toggleFavorite(track);
  if (button.dataset.action === "download") await downloadTrack(track);
  if (button.dataset.action === "playlist") await addToPlaylist(track);
}

async function refreshTracks() {
  appState.tracks = await readAll("tracks");
  appState.playlists = await readAll("playlists");
  renderHome();
  if ($("#libraryView").classList.contains("active")) renderLibrary();
}

async function importFiles(files) {
  const selected = [...files];
  if (!selected.length) return;
  const status = $("#importNotice");
  status.textContent = "";
  const confirmations = [];
  for (const file of selected) {
    if (!file.type.startsWith("audio/")) {
      confirmations.push(`${t("importFailed")}: ${file.name}`);
      status.textContent = confirmations.join(" · ");
      continue;
    }
    try {
      await put("tracks", {
        id:`local:${makeId()}`, title:file.name.replace(/\.[^.]+$/, "") || file.name,
        artist:"", source:"My device", kind:"file", mime:file.type, blob:file,
        favorite:false, canDownload:false, savedAt:Date.now()
      });
      confirmations.push(`${t("fileSaved")}: ${file.name}`);
      status.textContent = confirmations.join(" · ");
      notify(`${t("savedOne")}: ${file.name}`);
    } catch (error) {
      confirmations.push(`${t("importFailed")}: ${file.name} (${error.message || "storage error"})`);
      status.textContent = confirmations.join(" · ");
    }
  }
  $("#fileInput").value = "";
  await refreshTracks();
  requestPersistence();
}

function blobToBase64(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(",")[1]);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

async function exportBackup() {
  try {
    const tracks = await readAll("tracks");
    const data = [];
    for (const track of tracks) {
      const { blob, ...meta } = track;
      data.push({ ...meta, blob:blob ? await blobToBase64(blob) : null, mime:blob?.type || track.mime || "" });
    }
    const playlists = await readAll("playlists");
    const backup = new Blob([JSON.stringify({ version:1, exportedAt:new Date().toISOString(), tracks:data, playlists })], { type:"application/json" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(backup);
    link.download = `my-music-backup-${new Date().toISOString().slice(0,10)}.json`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1500);
    notify(t("backupDone"));
  } catch { notify(t("backupError")); }
}

async function restoreBackup(file) {
  if (!file) return;
  try {
    const backup = JSON.parse(await file.text());
    if (backup.version !== 1 || !Array.isArray(backup.tracks) || !Array.isArray(backup.playlists)) throw new Error("Invalid backup");
    for (const item of backup.tracks) {
      const { blob, ...meta } = item;
      let restoredBlob = null;
      if (blob) {
        const binary = atob(blob);
        const bytes = new Uint8Array(binary.length);
        for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
        restoredBlob = new Blob([bytes], { type:item.mime || "audio/mpeg" });
      }
      await put("tracks", { ...meta, blob:restoredBlob });
    }
    for (const playlist of backup.playlists) await put("playlists", playlist);
    await refreshTracks();
    notify(t("restoreDone"));
  } catch { notify(t("restoreError")); }
  $("#backupInput").value = "";
}

async function requestPersistence() {
  if (!navigator.storage?.persist) { $("#storageStatus").textContent = t("persistentUnsupported"); return; }
  const persisted = await navigator.storage.persist();
  $("#storageStatus").textContent = t(persisted ? "persisted" : "notPersisted");
  if (!persisted) notify(t("notPersisted"));
}

function bindEvents() {
  $$(".nav-button").forEach(button => button.addEventListener("click", () => showView(button.dataset.view)));
  $$("[data-go]").forEach(button => button.addEventListener("click", () => showView(button.dataset.go)));
  $("#searchForm").addEventListener("submit", runSearch);
  $("#searchResults").addEventListener("click", handleTrackAction);
  $("#libraryTracks").addEventListener("click", handleTrackAction);
  $("#homeTracks").addEventListener("click", handleTrackAction);
  $$(".filter-button[data-filter]").forEach(button => button.addEventListener("click", () => {
    appState.filter = button.dataset.filter;
    appState.playlistId = null;
    $$(".filter-button[data-filter]").forEach(item => item.classList.toggle("selected", item === button));
    renderLibrary();
  }));
  $("#fileInput").addEventListener("change", event => importFiles(event.target.files));
  $("#backupInput").addEventListener("change", event => restoreBackup(event.target.files[0]));
  $("#exportBtn").addEventListener("click", exportBackup);
  $("#createPlaylistBtn").addEventListener("click", async () => {
    const name = prompt(t("playlistPrompt"));
    if (!name?.trim()) return;
    const playlist = { id:makeId(), name:name.trim(), trackIds:[] };
    await put("playlists", playlist);
    await refreshTracks();
    notify(t("playlistCreated"));
  });
  $("#languageBtn").addEventListener("click", () => {
    appState.lang = appState.lang === "ar" ? "en" : "ar";
    localStorage.setItem("mm-lang", appState.lang); applyLanguage(); renderHome(); renderLibrary();
  });
  $("#themeBtn").addEventListener("click", () => {
    appState.theme = appState.theme === "dark" ? "light" : "dark";
    localStorage.setItem("mm-theme", appState.theme); applyLanguage();
  });
  $("#saveKeysBtn").addEventListener("click", () => {
    localStorage.setItem("mm-youtube-key", $("#youtubeKey").value.trim());
    localStorage.setItem("mm-jamendo-key", $("#jamendoKey").value.trim());
    notify(t("keysSaved"));
  });
  $("#youtubeKey").value = localStorage.getItem("mm-youtube-key") || "";
  $("#jamendoKey").value = localStorage.getItem("mm-jamendo-key") || "";
  $("#toggleYoutubeKey").addEventListener("click", () => {
    const input = $("#youtubeKey");
    input.type = input.type === "password" ? "text" : "password";
    $("#toggleYoutubeKey").textContent = input.type === "password" ? t("show") : (appState.lang === "ar" ? "إخفاء" : "Hide");
  });
  $("#persistBtn").addEventListener("click", requestPersistence);
  $("#playPauseBtn").addEventListener("click", async () => {
    if (!appState.current) {
      const track = [...appState.tracks].reverse().find(item => item.blob || item.kind === "youtube" || item.streamUrl);
      if (!track) { notify(t("nothingToPlay")); return; }
      await playTrack(track); return;
    }
    if (appState.current.kind === "youtube") {
      const state = appState.youtube?.getPlayerState?.();
      if (state === 1) appState.youtube.pauseVideo(); else appState.youtube?.playVideo();
    } else if (audio.paused) { try { await audio.play(); } catch { notify(t("playbackError")); } }
    else audio.pause();
  });
  $("#nextBtn").addEventListener("click", () => advanceQueue(1));
  $("#previousBtn").addEventListener("click", () => {
    if (audio.currentTime > 3) { audio.currentTime = 0; return; }
    advanceQueue(-1);
  });
  $("#shuffleBtn").addEventListener("click", () => {
    appState.shuffle = !appState.shuffle;
    $("#shuffleBtn").classList.toggle("active", appState.shuffle);
  });
  $("#repeatBtn").addEventListener("click", () => {
    appState.repeat = appState.repeat === "off" ? "all" : appState.repeat === "all" ? "one" : "off";
    $("#repeatBtn").classList.toggle("active", appState.repeat !== "off");
    $("#repeatBtn").textContent = appState.repeat === "one" ? "↻¹" : "↻";
    $("#repeatBtn").title = t(appState.repeat === "one" ? "repeatOne" : appState.repeat === "all" ? "repeatAll" : "repeatOff");
  });
  $("#queueToggleBtn").addEventListener("click", () => {
    $("#queuePanel").hidden = !$("#queuePanel").hidden;
    renderQueue();
  });
  $("#queuePanel").addEventListener("click", async event => {
    const item = event.target.closest("[data-queue-index]");
    if (!item) return;
    const index = Number(item.dataset.queueIndex);
    appState.queueIndex = index;
    await playTrack(appState.queue[index], appState.queue, index);
  });
  $("#volumeBar").addEventListener("input", event => { audio.volume = Number(event.target.value); });
  $("#seekBar").addEventListener("input", event => {
    if (Number.isFinite(audio.duration)) audio.currentTime = (Number(event.target.value) / 1000) * audio.duration;
  });
  audio.addEventListener("timeupdate", () => {
    $("#currentTime").textContent = formatTime(audio.currentTime);
    $("#seekBar").value = Number.isFinite(audio.duration) && audio.duration ? String(Math.round(audio.currentTime / audio.duration * 1000)) : "0";
  });
  audio.addEventListener("loadedmetadata", () => { $("#duration").textContent = formatTime(audio.duration); });
  audio.addEventListener("play", () => { $("#playPauseBtn").textContent = "❚❚"; if ("mediaSession" in navigator) navigator.mediaSession.playbackState = "playing"; });
  audio.addEventListener("pause", () => { $("#playPauseBtn").textContent = "▶"; if ("mediaSession" in navigator) navigator.mediaSession.playbackState = "paused"; });
  audio.addEventListener("ended", () => advanceQueue());
  audio.addEventListener("error", () => notify(t("playbackError")));
  if ("mediaSession" in navigator) {
    const handlers = { play:() => audio.play(), pause:() => audio.pause(), nexttrack:() => advanceQueue(1), previoustrack:() => advanceQueue(-1), seekbackward:() => { audio.currentTime = Math.max(0, audio.currentTime - 10); }, seekforward:() => { audio.currentTime = Math.min(audio.duration || Infinity, audio.currentTime + 10); } };
    for (const [action, handler] of Object.entries(handlers)) {
      try { navigator.mediaSession.setActionHandler(action, handler); } catch { /* Optional action not supported by this browser. */ }
    }
  }
  window.addEventListener("beforeinstallprompt", event => {
    event.preventDefault();
    window.deferredInstall = event;
    $("#installBtn").hidden = false;
  });
  $("#installBtn").addEventListener("click", async () => {
    if (!window.deferredInstall) return;
    window.deferredInstall.prompt();
    await window.deferredInstall.userChoice;
    window.deferredInstall = null;
    $("#installBtn").hidden = true;
  });
}

async function startApp() {
  applyLanguage();
  bindEvents();
  try {
    appState.db = await openDatabase();
    await refreshTracks();
  } catch {
    notify(appState.lang === "ar" ? "تعذر فتح مساحة التخزين. تحقق من إعدادات المتصفح." : "Could not open app storage. Check browser settings.");
  }
  if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost")) {
    navigator.serviceWorker.register("./sw.js", {
      updateViaCache: "none"
    }).catch(() => {
      notify(appState.lang === "ar" ? "تعذر تفعيل العمل دون اتصال." : "Offline support could not be enabled.");
    });
  }
}

startApp();
