const MILLENNIUM_IS_CLIENT_MODULE = true;
const pluginName = "uncategorized-collection";
function InitializePlugins() {
    var _a, _b;
    /**
     * This function is called n times depending on n plugin count,
     * Create the plugin list if it wasn't already created
     */
    (_a = (window.PLUGIN_LIST || (window.PLUGIN_LIST = {})))[pluginName] || (_a[pluginName] = {});
    (_b = (window.MILLENNIUM_PLUGIN_SETTINGS_STORE || (window.MILLENNIUM_PLUGIN_SETTINGS_STORE = {})))[pluginName] || (_b[pluginName] = {});
    window.MILLENNIUM_SIDEBAR_NAVIGATION_PANELS || (window.MILLENNIUM_SIDEBAR_NAVIGATION_PANELS = {});
    /**
     * Accepted IPC message types from Millennium backend.
     */
    let IPCType;
    (function (IPCType) {
        IPCType[IPCType["CallServerMethod"] = 0] = "CallServerMethod";
    })(IPCType || (IPCType = {}));
    let MillenniumStore = window.MILLENNIUM_PLUGIN_SETTINGS_STORE[pluginName];
    let IPCMessageId = `Millennium.Internal.IPC.[${pluginName}]`;
    let isClientModule = MILLENNIUM_IS_CLIENT_MODULE;
    const ComponentTypeMap = {
        DropDown: ['string', 'number', 'boolean'],
        NumberTextInput: ['number'],
        StringTextInput: ['string'],
        FloatTextInput: ['number'],
        CheckBox: ['boolean'],
        NumberSlider: ['number'],
        FloatSlider: ['number'],
    };
    MillenniumStore.ignoreProxyFlag = false;
    function DelegateToBackend(pluginName, name, value) {
        return MILLENNIUM_BACKEND_IPC.postMessage(IPCType.CallServerMethod, {
            pluginName,
            methodName: '__builtins__.__update_settings_value__',
            argumentList: { name, value },
        });
    }
    async function ClientInitializeIPC() {
        /** Wait for the MainWindowBrowser to not be undefined */
        while (typeof MainWindowBrowserManager === 'undefined') {
            await new Promise((resolve) => setTimeout(resolve, 0));
        }
        MainWindowBrowserManager?.m_browser?.on('message', (messageId, data) => {
            if (messageId !== IPCMessageId) {
                return;
            }
            const { name, value } = JSON.parse(data);
            MillenniumStore.ignoreProxyFlag = true;
            MillenniumStore.settingsStore[name] = value;
            DelegateToBackend(pluginName, name, value);
            MillenniumStore.ignoreProxyFlag = false;
        });
    }
    if (isClientModule) {
        ClientInitializeIPC();
    }
    const StartSettingPropagation = (name, value) => {
        if (MillenniumStore.ignoreProxyFlag) {
            return;
        }
        if (isClientModule) {
            DelegateToBackend(pluginName, name, value);
            /** If the browser doesn't exist yet, no use sending anything to it. */
            if (typeof MainWindowBrowserManager !== 'undefined') {
                MainWindowBrowserManager?.m_browser?.PostMessage(IPCMessageId, JSON.stringify({ name, value }));
            }
        }
        else {
            /** Send the message to the SharedJSContext */
            SteamClient.BrowserView.PostMessageToParent(IPCMessageId, JSON.stringify({ name, value }));
        }
    };
    function clamp(value, min, max) {
        return Math.max(min, Math.min(max, value));
    }
    const DefinePluginSetting = (obj) => {
        return new Proxy(obj, {
            set(target, property, value) {
                if (!(property in target)) {
                    throw new TypeError(`Property ${String(property)} does not exist on plugin settings`);
                }
                const settingType = ComponentTypeMap[target[property].type];
                const range = target[property]?.range;
                /** Clamp the value between the given range */
                if (settingType.includes('number') && typeof value === 'number') {
                    if (range) {
                        value = clamp(value, range[0], range[1]);
                    }
                    value || (value = 0); // Fallback to 0 if the value is undefined or null
                }
                /** Check if the value is of the proper type */
                if (!settingType.includes(typeof value)) {
                    throw new TypeError(`Expected ${settingType.join(' or ')}, got ${typeof value}`);
                }
                target[property].value = value;
                StartSettingPropagation(String(property), value);
                return true;
            },
            get(target, property) {
                if (property === '__raw_get_internals__') {
                    return target;
                }
                if (property in target) {
                    return target[property].value;
                }
                return undefined;
            },
        });
    };
    MillenniumStore.DefinePluginSetting = DefinePluginSetting;
    MillenniumStore.settingsStore = DefinePluginSetting({});
}
InitializePlugins()
const __call_server_method__ = (methodName, kwargs) => Millennium.callServerMethod(pluginName, methodName, kwargs)
function __wrapped_callable__(route) {
    if (route.startsWith('webkit:')) {
        return MILLENNIUM_API.callable((methodName, kwargs) => MILLENNIUM_API.__INTERNAL_CALL_WEBKIT_METHOD__(pluginName, methodName, kwargs), route.replace(/^webkit:/, ''));
    }
    return MILLENNIUM_API.callable(__call_server_method__, route);
}
let PluginEntryPointMain = function() { var millennium_main = (function (exports, client) {
var __bu = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // frontend/index.tsx
  var index_exports = {};
  __export(index_exports, {
    default: () => index_default
  });
  var { definePlugin } = window.MILLENNIUM_API;
  var TAG = "[uncategorized-collection]";
  var REAL_ID = "uncategorized";
  var ALIAS_ID = "uncategorized-alias";
  var w = window;
  var GRID_PATHS = ["/library/tab/Collections", "/library/collections"];
  var restoreId;
  var timer;
  function steamWindows() {
    const store = w.SteamUIStore?.m_WindowStore;
    const instances = [store?.GamepadUIMainWindowInstance, ...store?.SteamUIWindows ?? []];
    return instances.filter((instance) => instance?.m_history).map((instance) => ({ history: instance.m_history, doc: instance.m_BrowserWindow?.document }));
  }
  function patchId() {
    const store = w.collectionStore;
    if (!store || !w.SteamUIStore) return false;
    const stored = store.m_mapCollectionsFromStorage;
    if (!stored || stored.size === 0 || !w.appStore?.allApps?.length) return false;
    const proto = Object.getPrototypeOf(store.uncategorizedCollection);
    const original = Object.getOwnPropertyDescriptor(proto, "id");
    if (!original?.get) return false;
    Object.defineProperty(proto, "id", {
      configurable: true,
      get() {
        const id = this.m_strId;
        if (id !== REAL_ID) return id;
        if (w.SteamUIStore.IsGamepadUIWindowActive()) {
          const path = w.SteamUIStore.m_WindowStore?.GamepadUIMainWindowInstance?.m_history?.location?.pathname ?? "";
          return path.includes("/library/collection/") ? id : ALIAS_ID;
        }
        const onGrid = steamWindows().some(({ history }) => GRID_PATHS.includes(history.location?.pathname));
        return onGrid ? ALIAS_ID : id;
      }
    });
    restoreId = () => Object.defineProperty(proto, "id", original);
    return true;
  }
  function watchHistory(history) {
    const aliasRe = new RegExp(`^(.*/library/collection/)${ALIAS_ID}(/.*)?$`);
    const real = (path) => typeof path === "string" ? path.replace(aliasRe, `$1${REAL_ID}$2`) : path;
    const originals = {};
    for (const method of ["push", "replace"]) {
      originals[method] = history[method];
      history[method] = (path, ...rest) => originals[method].call(history, real(path), ...rest);
    }
    const unlisten = history.listen((location) => {
      if (aliasRe.test(location.pathname)) {
        setTimeout(() => history.replace(real(location.pathname), location.state), 0);
      }
    });
    return () => {
      unlisten();
      history.push = originals.push;
      history.replace = originals.replace;
    };
  }
  var watching = /* @__PURE__ */ new Map();
  function attachWindows() {
    const current = steamWindows();
    for (const { history } of current) {
      if (watching.has(history)) continue;
      watching.set(history, { stopHistory: watchHistory(history) });
    }
    for (const [history, entry] of watching) {
      if (current.some((window_) => window_.history === history)) continue;
      watching.delete(history);
    }
  }
  function start() {
    timer = setInterval(() => {
      if (!restoreId) {
        try {
          if (!patchId()) return;
          console.log(TAG, "active");
        } catch (e) {
          console.warn(TAG, e);
          return;
        }
      }
      attachWindows();
    }, 1e3);
  }
  function stop() {
    if (timer) clearInterval(timer);
    for (const entry of watching.values()) {
      entry.stopHistory();
    }
    watching.clear();
    restoreId?.();
  }
  var index_default = definePlugin(() => {
    if (w.__bpmUncategorizedStop) w.__bpmUncategorizedStop();
    w.__bpmUncategorizedStop = stop;
    start();
  });
  return __toCommonJS(index_exports);
})();

exports.default = __bu.default; return exports;
})({}, window.MILLENNIUM_API);
 return millennium_main; };
function ExecutePluginModule() {
    let MillenniumStore = window.MILLENNIUM_PLUGIN_SETTINGS_STORE[pluginName];
    function OnPluginConfigChange(key, __, value) {
        if (key in MillenniumStore.settingsStore) {
            MillenniumStore.ignoreProxyFlag = true;
            MillenniumStore.settingsStore[key] = value;
            MillenniumStore.ignoreProxyFlag = false;
        }
    }
    /** Expose the OnPluginConfigChange so it can be called externally */
    MillenniumStore.OnPluginConfigChange = OnPluginConfigChange;
    MILLENNIUM_BACKEND_IPC.postMessage(0, { pluginName: pluginName, methodName: '__builtins__.__millennium_plugin_settings_parser__' }).then(async (response) => {
        /**
         * __millennium_plugin_settings_parser__ will return false if the plugin has no settings.
         * If the plugin has settings, it will return a base64 encoded string.
         * The string is then decoded and parsed into an object.
         */
        if (typeof response.returnValue === 'string') {
            MillenniumStore.ignoreProxyFlag = true;
            /** Initialize the settings store from the settings returned from the backend. */
            MillenniumStore.settingsStore = MillenniumStore.DefinePluginSetting(Object.fromEntries(JSON.parse(atob(response.returnValue)).map((item) => [item.functionName, item])));
            MillenniumStore.ignoreProxyFlag = false;
        }
        /** @ts-ignore: call the plugin main after the settings have been parsed. This prevent plugin settings from being undefined at top level. */
        let PluginModule = PluginEntryPointMain();
        /** Assign the plugin on plugin list. */
        Object.assign(window.PLUGIN_LIST[pluginName], {
            ...PluginModule,
            __millennium_internal_plugin_name_do_not_use_or_change__: pluginName,
        });
        /** Run the rolled up plugins default exported function */
        let pluginProps = await PluginModule.default();
        function isValidSidebarNavComponent(obj) {
            return obj && obj.title !== undefined && obj.icon !== undefined && obj.content !== undefined;
        }
        if (pluginProps && isValidSidebarNavComponent(pluginProps)) {
            window.MILLENNIUM_SIDEBAR_NAVIGATION_PANELS[pluginName] = pluginProps;
        }
        else {
            console.warn(`Plugin ${pluginName} does not contain proper SidebarNavigation props and therefor can't be mounted by Millennium. Please ensure it has a title, icon, and content.`);
            return;
        }
        /** If the current module is a client module, post message id=1 which calls the front_end_loaded method on the backend. */
        if (MILLENNIUM_IS_CLIENT_MODULE) {
            MILLENNIUM_BACKEND_IPC.postMessage(1, { pluginName: pluginName });
        }
    });
}
ExecutePluginModule()