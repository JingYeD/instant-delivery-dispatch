// \0rolldown/runtime.js
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __commonJSMin = (cb, mod) => () => (mod || (cb((mod = { exports: {} }).exports, mod, mod.exports), cb = null), mod.exports);
var __copyProps = (to, from, except, desc) => {
	if (from && typeof from === "object" || typeof from === "function") {
		for (let key of __getOwnPropNames(from)) if (!__hasOwnProp.call(to, key) && key !== except) {
			desc = __getOwnPropDesc(from, key);
			__defProp(to, key, {
				get: desc && desc.get && !desc.configurable ? desc.get : () => from[key],
				enumerable: !desc || desc.enumerable
			});
		}
	}
	return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(isNodeMode || !mod || !mod.__esModule || !__hasOwnProp.call(mod, "default") ? __defProp(target, "default", {
	value: mod,
	enumerable: true
}) : target, mod));
// \0vite/modulepreload-polyfill.js
(function polyfill() {
	const relList = document.createElement("link").relList;
	if (relList && relList.supports && relList.supports("modulepreload")) return;
	for (const link of document.querySelectorAll("link[rel=\"modulepreload\"]")) processPreload(link);
	new MutationObserver((mutations) => {
		for (const mutation of mutations) {
			if (mutation.type !== "childList") continue;
			for (const node of mutation.addedNodes) if (node.tagName === "LINK" && node.rel === "modulepreload") processPreload(node);
		}
	}).observe(document, {
		childList: true,
		subtree: true
	});
	function getFetchOpts(link) {
		const fetchOpts = {};
		if (link.integrity) fetchOpts.integrity = link.integrity;
		if (link.referrerPolicy) fetchOpts.referrerPolicy = link.referrerPolicy;
		if (link.crossOrigin === "use-credentials") fetchOpts.credentials = "include";
		else if (link.crossOrigin === "anonymous") fetchOpts.credentials = "omit";
		else fetchOpts.credentials = "same-origin";
		return fetchOpts;
	}
	function processPreload(link) {
		if (link.ep) return;
		link.ep = true;
		const fetchOpts = getFetchOpts(link);
		fetch(link.href, fetchOpts).catch(() => {});
	}
})();
// node_modules/@vue/shared/dist/shared.esm-bundler.js
/**
* @vue/shared v3.5.48
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/
// @__NO_SIDE_EFFECTS__
function makeMap(str) {
	const map = /* @__PURE__ */ Object.create(null);
	for (const key of str.split(",")) map[key] = 1;
	return (val) => val in map;
}
var EMPTY_OBJ = {};
var EMPTY_ARR = [];
var NOOP = () => {};
var NO = () => false;
var isOn = (key) => key.charCodeAt(0) === 111 && key.charCodeAt(1) === 110 && (key.charCodeAt(2) > 122 || key.charCodeAt(2) < 97);
var isModelListener = (key) => key.startsWith("onUpdate:");
var extend = Object.assign;
var remove = (arr, el) => {
	const i = arr.indexOf(el);
	if (i > -1) arr.splice(i, 1);
};
var hasOwnProperty$1 = Object.prototype.hasOwnProperty;
var hasOwn = (val, key) => hasOwnProperty$1.call(val, key);
var isArray = Array.isArray;
var isMap = (val) => toTypeString(val) === "[object Map]";
var isSet = (val) => toTypeString(val) === "[object Set]";
var isDate = (val) => toTypeString(val) === "[object Date]";
var isFunction = (val) => typeof val === "function";
var isString = (val) => typeof val === "string";
var isSymbol = (val) => typeof val === "symbol";
var isObject = (val) => val !== null && typeof val === "object";
var isPromise = (val) => {
	return (isObject(val) || isFunction(val)) && isFunction(val.then) && isFunction(val.catch);
};
var objectToString = Object.prototype.toString;
var toTypeString = (value) => objectToString.call(value);
var toRawType = (value) => {
	return toTypeString(value).slice(8, -1);
};
var isPlainObject = (val) => toTypeString(val) === "[object Object]";
var isIntegerKey = (key) => isString(key) && key !== "NaN" && key[0] !== "-" && "" + parseInt(key, 10) === key;
var isReservedProp = /* @__PURE__ */ makeMap(",key,ref,ref_for,ref_key,onVnodeBeforeMount,onVnodeMounted,onVnodeBeforeUpdate,onVnodeUpdated,onVnodeBeforeUnmount,onVnodeUnmounted");
var STRING_CACHE_MAX_SIZE = 1e4;
var cacheStringFunction = (fn) => {
	let cache = /* @__PURE__ */ Object.create(null);
	let size = 0;
	return ((str) => {
		const hit = cache[str];
		if (hit !== void 0) return hit;
		if (++size > STRING_CACHE_MAX_SIZE) {
			cache = /* @__PURE__ */ Object.create(null);
			size = 1;
		}
		return cache[str] = fn(str);
	});
};
var camelizeRE = /-\w/g;
var camelize = /* @__PURE__ */ cacheStringFunction((str) => {
	return str.replace(camelizeRE, (c) => c.slice(1).toUpperCase());
});
var hyphenateRE = /\B([A-Z])/g;
var hyphenate = /* @__PURE__ */ cacheStringFunction((str) => str.replace(hyphenateRE, "-$1").toLowerCase());
var capitalize = /* @__PURE__ */ cacheStringFunction((str) => {
	return str.charAt(0).toUpperCase() + str.slice(1);
});
var toHandlerKey = /* @__PURE__ */ cacheStringFunction((str) => {
	return str ? `on${capitalize(str)}` : ``;
});
var hasChanged = (value, oldValue) => !Object.is(value, oldValue);
var invokeArrayFns = (fns, ...arg) => {
	for (let i = 0; i < fns.length; i++) fns[i](...arg);
};
var def = (obj, key, value, writable = false) => {
	Object.defineProperty(obj, key, {
		configurable: true,
		enumerable: false,
		writable,
		value
	});
};
var looseToNumber = (val) => {
	const n = parseFloat(val);
	return isNaN(n) ? val : n;
};
var _globalThis;
var getGlobalThis = () => {
	return _globalThis || (_globalThis = typeof globalThis !== "undefined" ? globalThis : typeof self !== "undefined" ? self : typeof window !== "undefined" ? window : typeof global !== "undefined" ? global : {});
};
function normalizeStyle(value) {
	if (isArray(value)) {
		const res = {};
		for (let i = 0; i < value.length; i++) {
			const item = value[i];
			const normalized = isString(item) ? parseStringStyle(item) : normalizeStyle(item);
			if (normalized) for (const key in normalized) res[key] = normalized[key];
		}
		return res;
	} else if (isString(value) || isObject(value)) return value;
}
var listDelimiterRE = /;(?![^(]*\))/g;
var propertyDelimiterRE = /:([^]+)/;
var styleCommentRE = /"(?:[^"\\]|\\[^])*"|'(?:[^'\\]|\\[^])*'|\\[^]|\/\*[^]*?\*\//g;
function parseStringStyle(cssText) {
	const ret = {};
	cssText.replace(styleCommentRE, (match) => match.startsWith("/*") ? "" : match).split(listDelimiterRE).forEach((item) => {
		if (item) {
			const tmp = item.split(propertyDelimiterRE);
			tmp.length > 1 && (ret[tmp[0].trim()] = tmp[1].trim());
		}
	});
	return ret;
}
function normalizeClass(value) {
	let res = "";
	if (isString(value)) res = value;
	else if (isArray(value)) for (let i = 0; i < value.length; i++) {
		const normalized = normalizeClass(value[i]);
		if (normalized) res += normalized + " ";
	}
	else if (isObject(value)) {
		for (const name in value) if (value[name]) res += name + " ";
	}
	return res.trim();
}
var specialBooleanAttrs = `itemscope,allowfullscreen,disablepictureinpicture,disableremoteplayback,formnovalidate,ismap,nomodule,novalidate,playsinline,readonly`;
var isSpecialBooleanAttr = /* @__PURE__ */ makeMap(specialBooleanAttrs);
specialBooleanAttrs + "";
function includeBooleanAttr(value) {
	return !!value || value === "";
}
function looseCompareArrays(a, b, seen) {
	if (a.length !== b.length) return false;
	let equal = true;
	for (let i = 0; equal && i < a.length; i++) equal = looseEqual(a[i], b[i], seen);
	return equal;
}
function looseCompareCollections(a, b, seen) {
	if (a.size !== b.size) return false;
	const candidates = Array.from(b);
	const matched = new Uint8Array(candidates.length);
	for (const item of a) {
		let index = -1;
		for (let i = 0; i < candidates.length; i++) if (!matched[i] && looseEqual(item, candidates[i], seen)) {
			index = i;
			break;
		}
		if (index < 0) return false;
		matched[index] = 1;
	}
	return true;
}
function looseCompareObjects(a, b, seen) {
	let aValidType = isMap(a);
	let bValidType = isMap(b);
	if (aValidType || bValidType) return aValidType && bValidType ? looseCompareCollections(a, b, seen) : false;
	aValidType = isSet(a);
	bValidType = isSet(b);
	if (aValidType || bValidType) return aValidType && bValidType ? looseCompareCollections(a, b, seen) : false;
	if (Object.keys(a).length !== Object.keys(b).length) return false;
	for (const key in a) {
		const aHasKey = hasOwn(a, key);
		const bHasKey = hasOwn(b, key);
		if (aHasKey && !bHasKey || !aHasKey && bHasKey || !looseEqual(a[key], b[key], seen)) return false;
	}
	return toComparableString(a) === toComparableString(b);
}
function looseCompareNested(a, b, seen, compare) {
	if (!seen) seen = [/* @__PURE__ */ new Map(), /* @__PURE__ */ new Map()];
	const [seenA, seenB] = seen;
	if (seenA.has(a) || seenB.has(b)) return seenA.get(a) === b && seenB.get(b) === a;
	seenA.set(a, b);
	seenB.set(b, a);
	const equal = compare(a, b, seen);
	seenA.delete(a);
	seenB.delete(b);
	return equal;
}
function looseEqual(a, b, seen) {
	if (a === b) return true;
	let aValidType = isDate(a);
	let bValidType = isDate(b);
	if (aValidType || bValidType) return aValidType && bValidType ? a.getTime() === b.getTime() : false;
	aValidType = isSymbol(a);
	bValidType = isSymbol(b);
	if (aValidType || bValidType) return a === b;
	aValidType = isArray(a);
	bValidType = isArray(b);
	if (aValidType || bValidType) return aValidType && bValidType ? looseCompareNested(a, b, seen, looseCompareArrays) : false;
	aValidType = isObject(a);
	bValidType = isObject(b);
	if (aValidType || bValidType) {
		if (!aValidType || !bValidType) return false;
		return looseCompareNested(a, b, seen, looseCompareObjects);
	}
	return String(a) === String(b);
}
function looseIndexOf(arr, val) {
	return arr.findIndex((item) => looseEqual(item, val));
}
function toComparableString(value) {
	return Object.getPrototypeOf(value) === null && value[Symbol.toPrimitive] == null && typeof value.toString !== "function" && typeof value.valueOf !== "function" ? toTypeString(value) : String(value);
}
var isRef$1 = (val) => {
	return !!(val && val["__v_isRef"] === true);
};
var toDisplayString = (val) => {
	return isString(val) ? val : val == null ? "" : isArray(val) || isObject(val) && (val.toString === objectToString || !isFunction(val.toString)) ? isRef$1(val) ? toDisplayString(val.value) : JSON.stringify(val, replacer, 2) : String(val);
};
var replacer = (_key, val) => {
	if (isRef$1(val)) return replacer(_key, val.value);
	else if (isMap(val)) return { [`Map(${val.size})`]: [...val.entries()].reduce((entries, [key, val2], i) => {
		entries[stringifySymbol(key, i) + " =>"] = val2;
		return entries;
	}, {}) };
	else if (isSet(val)) return { [`Set(${val.size})`]: [...val.values()].map((v) => stringifySymbol(v)) };
	else if (isSymbol(val)) return stringifySymbol(val);
	else if (isObject(val) && !isArray(val) && !isPlainObject(val)) return String(val);
	return val;
};
var stringifySymbol = (v, i = "") => {
	var _a;
	return isSymbol(v) ? `Symbol(${(_a = v.description) != null ? _a : i})` : v;
};
// node_modules/@vue/reactivity/dist/reactivity.esm-bundler.js
/**
* @vue/reactivity v3.5.48
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/
var activeEffectScope;
var EffectScope = class {
	constructor(detached = false) {
		this.detached = detached;
		/**
		* @internal
		*/
		this._active = true;
		/**
		* @internal track `on` calls, allow `on` call multiple times
		*/
		this._on = 0;
		/**
		* @internal
		*/
		this.effects = [];
		/**
		* @internal
		*/
		this.cleanups = [];
		this._isPaused = false;
		this._warnOnRun = true;
		this.__v_skip = true;
		if (!detached && activeEffectScope) {
			if (activeEffectScope.active) {
				this.parent = activeEffectScope;
				this.index = (activeEffectScope.scopes || (activeEffectScope.scopes = [])).push(this) - 1;
			} else {
				this._active = false;
				this._warnOnRun = false;
			}
		}
	}
	get active() {
		return this._active;
	}
	pause() {
		if (this._active) {
			this._isPaused = true;
			let i, l;
			if (this.scopes) {
				const scopes = this.scopes.slice();
				for (i = 0, l = scopes.length; i < l; i++) scopes[i].pause();
			}
			for (i = 0, l = this.effects.length; i < l; i++) this.effects[i].pause();
		}
	}
	/**
	* Resumes the effect scope, including all child scopes and effects.
	*/
	resume() {
		if (this._active) {
			if (this._isPaused) {
				this._isPaused = false;
				let i, l;
				if (this.scopes) {
					const scopes = this.scopes.slice();
					for (i = 0, l = scopes.length; i < l; i++) scopes[i].resume();
				}
				const effects = this.effects.slice();
				for (i = 0, l = effects.length; i < l; i++) effects[i].resume();
			}
		}
	}
	run(fn) {
		if (this._active) {
			const currentEffectScope = activeEffectScope;
			try {
				activeEffectScope = this;
				return fn();
			} finally {
				activeEffectScope = currentEffectScope;
			}
		}
	}
	/**
	* This should only be called on non-detached scopes
	* @internal
	*/
	on() {
		if (++this._on === 1) {
			this.prevScope = activeEffectScope;
			activeEffectScope = this;
		}
	}
	/**
	* This should only be called on non-detached scopes
	* @internal
	*/
	off() {
		if (this._on > 0 && --this._on === 0) {
			if (activeEffectScope === this) activeEffectScope = this.prevScope;
			else {
				let current = activeEffectScope;
				while (current) {
					if (current.prevScope === this) {
						current.prevScope = this.prevScope;
						break;
					}
					current = current.prevScope;
				}
			}
			this.prevScope = void 0;
		}
	}
	stop(fromParent) {
		if (this._active) {
			this._active = false;
			let i, l;
			for (i = 0, l = this.effects.length; i < l; i++) this.effects[i].stop();
			this.effects.length = 0;
			for (i = 0, l = this.cleanups.length; i < l; i++) this.cleanups[i]();
			this.cleanups.length = 0;
			if (this.scopes) {
				const scopes = this.scopes.slice();
				for (i = 0, l = scopes.length; i < l; i++) scopes[i].stop(true);
				this.scopes.length = 0;
			}
			if (!this.detached && this.parent && !fromParent) {
				const last = this.parent.scopes.pop();
				if (last && last !== this) {
					this.parent.scopes[this.index] = last;
					last.index = this.index;
				}
			}
			this.parent = void 0;
		}
	}
};
function getCurrentScope() {
	return activeEffectScope;
}
function onScopeDispose(fn, failSilently = false) {
	if (activeEffectScope) {
		if (activeEffectScope.active) activeEffectScope.cleanups.push(fn);
		else fn();
	}
}
var activeSub;
var pausedQueueEffects = /* @__PURE__ */ new WeakSet();
var ReactiveEffect = class {
	constructor(fn) {
		this.fn = fn;
		/**
		* @internal
		*/
		this.deps = void 0;
		/**
		* @internal
		*/
		this.depsTail = void 0;
		/**
		* @internal
		*/
		this.flags = 5;
		/**
		* @internal
		*/
		this.next = void 0;
		/**
		* @internal
		*/
		this.cleanup = void 0;
		this.scheduler = void 0;
		if (activeEffectScope) {
			if (activeEffectScope.active) activeEffectScope.effects.push(this);
			else this.flags &= -2;
		}
	}
	pause() {
		this.flags |= 64;
	}
	resume() {
		if (this.flags & 64) {
			this.flags &= -65;
			if (pausedQueueEffects.has(this)) {
				pausedQueueEffects.delete(this);
				this.trigger();
			}
		}
	}
	/**
	* @internal
	*/
	notify() {
		if (this.flags & 2 && !(this.flags & 32)) return;
		if (!(this.flags & 8)) batch(this);
	}
	run() {
		if (!(this.flags & 1)) return this.fn();
		this.flags |= 2;
		cleanupEffect(this);
		prepareDeps(this);
		const prevEffect = activeSub;
		const prevShouldTrack = shouldTrack;
		activeSub = this;
		shouldTrack = true;
		try {
			return this.fn();
		} finally {
			cleanupDeps(this);
			activeSub = prevEffect;
			shouldTrack = prevShouldTrack;
			this.flags &= -3;
		}
	}
	stop() {
		if (this.flags & 1) {
			for (let link = this.deps; link; link = link.nextDep) removeSub(link);
			this.deps = this.depsTail = void 0;
			cleanupEffect(this);
			this.onStop && this.onStop();
			this.flags &= -2;
		}
	}
	trigger() {
		if (this.flags & 64) pausedQueueEffects.add(this);
		else if (this.scheduler) this.scheduler();
		else this.runIfDirty();
	}
	/**
	* @internal
	*/
	runIfDirty() {
		if (isDirty(this)) this.run();
	}
	get dirty() {
		return isDirty(this);
	}
};
var batchDepth = 0;
var batchedSub;
var batchedComputed;
function batch(sub, isComputed = false) {
	sub.flags |= 8;
	if (isComputed) {
		sub.next = batchedComputed;
		batchedComputed = sub;
		return;
	}
	sub.next = batchedSub;
	batchedSub = sub;
}
function startBatch() {
	batchDepth++;
}
function endBatch() {
	if (--batchDepth > 0) return;
	if (batchedComputed) {
		let e = batchedComputed;
		batchedComputed = void 0;
		while (e) {
			const next = e.next;
			e.next = void 0;
			e.flags &= -9;
			e = next;
		}
	}
	let error;
	while (batchedSub) {
		let e = batchedSub;
		batchedSub = void 0;
		while (e) {
			const next = e.next;
			e.next = void 0;
			e.flags &= -9;
			if (e.flags & 1) try {
				e.trigger();
			} catch (err) {
				if (!error) error = err;
			}
			e = next;
		}
	}
	if (error) throw error;
}
function prepareDeps(sub) {
	for (let link = sub.deps; link; link = link.nextDep) {
		link.version = -1;
		link.prevActiveLink = link.dep.activeLink;
		link.dep.activeLink = link;
	}
}
function cleanupDeps(sub) {
	let head;
	let tail = sub.depsTail;
	let link = tail;
	while (link) {
		const prev = link.prevDep;
		if (link.version === -1) {
			if (link === tail) tail = prev;
			removeSub(link);
			removeDep(link);
		} else head = link;
		link.dep.activeLink = link.prevActiveLink;
		link.prevActiveLink = void 0;
		link = prev;
	}
	sub.deps = head;
	sub.depsTail = tail;
}
function isDirty(sub) {
	for (let link = sub.deps; link; link = link.nextDep) if (link.dep.version !== link.version || link.dep.computed && (refreshComputed(link.dep.computed) || link.dep.version !== link.version)) return true;
	if (sub._dirty) return true;
	return false;
}
function refreshComputed(computed) {
	if (computed.flags & 4 && !(computed.flags & 16)) return;
	computed.flags &= -17;
	if (computed.globalVersion === globalVersion) return;
	computed.globalVersion = globalVersion;
	if (!computed.isSSR && computed.flags & 128 && (!computed.deps && !computed._dirty || !isDirty(computed))) return;
	computed.flags |= 2;
	const dep = computed.dep;
	const prevSub = activeSub;
	const prevShouldTrack = shouldTrack;
	activeSub = computed;
	shouldTrack = true;
	try {
		prepareDeps(computed);
		const value = computed.fn(computed._value);
		if (dep.version === 0 || hasChanged(value, computed._value)) {
			computed.flags |= 128;
			computed._value = value;
			dep.version++;
		}
	} catch (err) {
		dep.version++;
		throw err;
	} finally {
		activeSub = prevSub;
		shouldTrack = prevShouldTrack;
		cleanupDeps(computed);
		computed.flags &= -3;
	}
}
function removeSub(link, soft = false) {
	const { dep, prevSub, nextSub } = link;
	if (prevSub) {
		prevSub.nextSub = nextSub;
		link.prevSub = void 0;
	}
	if (nextSub) {
		nextSub.prevSub = prevSub;
		link.nextSub = void 0;
	}
	if (dep.subs === link) {
		dep.subs = prevSub;
		if (!prevSub && dep.computed) {
			dep.computed.flags &= -5;
			for (let l = dep.computed.deps; l; l = l.nextDep) removeSub(l, true);
		}
	}
	if (!soft && !--dep.sc && dep.map) dep.map.delete(dep.key);
}
function removeDep(link) {
	const { prevDep, nextDep } = link;
	if (prevDep) {
		prevDep.nextDep = nextDep;
		link.prevDep = void 0;
	}
	if (nextDep) {
		nextDep.prevDep = prevDep;
		link.nextDep = void 0;
	}
}
var shouldTrack = true;
var trackStack = [];
function pauseTracking() {
	trackStack.push(shouldTrack);
	shouldTrack = false;
}
function resetTracking() {
	const last = trackStack.pop();
	shouldTrack = last === void 0 ? true : last;
}
function cleanupEffect(e) {
	const { cleanup } = e;
	e.cleanup = void 0;
	if (cleanup) {
		const prevSub = activeSub;
		activeSub = void 0;
		try {
			cleanup();
		} finally {
			activeSub = prevSub;
		}
	}
}
var globalVersion = 0;
var Link = class {
	constructor(sub, dep) {
		this.sub = sub;
		this.dep = dep;
		this.version = dep.version;
		this.nextDep = this.prevDep = this.nextSub = this.prevSub = this.prevActiveLink = void 0;
	}
};
var Dep = class {
	constructor(computed) {
		this.computed = computed;
		this.version = 0;
		/**
		* Link between this dep and the current active effect
		*/
		this.activeLink = void 0;
		/**
		* Doubly linked list representing the subscribing effects (tail)
		*/
		this.subs = void 0;
		/**
		* For object property deps cleanup
		*/
		this.map = void 0;
		this.key = void 0;
		/**
		* Subscriber counter
		*/
		this.sc = 0;
		/**
		* @internal
		*/
		this.__v_skip = true;
	}
	track(debugInfo) {
		if (!activeSub || !shouldTrack || activeSub === this.computed) return;
		let link = this.activeLink;
		if (link === void 0 || link.sub !== activeSub) {
			link = this.activeLink = new Link(activeSub, this);
			if (!activeSub.deps) activeSub.deps = activeSub.depsTail = link;
			else {
				link.prevDep = activeSub.depsTail;
				activeSub.depsTail.nextDep = link;
				activeSub.depsTail = link;
			}
			addSub(link);
		} else if (link.version === -1) {
			link.version = this.version;
			if (link.nextDep) {
				const next = link.nextDep;
				next.prevDep = link.prevDep;
				if (link.prevDep) link.prevDep.nextDep = next;
				link.prevDep = activeSub.depsTail;
				link.nextDep = void 0;
				activeSub.depsTail.nextDep = link;
				activeSub.depsTail = link;
				if (activeSub.deps === link) activeSub.deps = next;
			}
		}
		return link;
	}
	trigger(debugInfo) {
		this.version++;
		globalVersion++;
		this.notify(debugInfo);
	}
	notify(debugInfo) {
		startBatch();
		try {
			for (let link = this.subs; link; link = link.prevSub) if (link.sub.notify()) link.sub.dep.notify();
		} finally {
			endBatch();
		}
	}
};
function addSub(link) {
	link.dep.sc++;
	if (link.sub.flags & 4) {
		const computed = link.dep.computed;
		if (computed && !link.dep.subs) {
			computed.flags |= 20;
			for (let l = computed.deps; l; l = l.nextDep) addSub(l);
		}
		const currentTail = link.dep.subs;
		if (currentTail !== link) {
			link.prevSub = currentTail;
			if (currentTail) currentTail.nextSub = link;
		}
		link.dep.subs = link;
	}
}
var targetMap = /* @__PURE__ */ new WeakMap();
var ITERATE_KEY = /* @__PURE__ */ Symbol("");
var MAP_KEY_ITERATE_KEY = /* @__PURE__ */ Symbol("");
var ARRAY_ITERATE_KEY = /* @__PURE__ */ Symbol("");
function track(target, type, key) {
	if (shouldTrack && activeSub) {
		let depsMap = targetMap.get(target);
		if (!depsMap) targetMap.set(target, depsMap = /* @__PURE__ */ new Map());
		let dep = depsMap.get(key);
		if (!dep) {
			depsMap.set(key, dep = new Dep());
			dep.map = depsMap;
			dep.key = key;
		}
		dep.track();
	}
}
function trigger(target, type, key, newValue, oldValue, oldTarget) {
	const depsMap = targetMap.get(target);
	if (!depsMap) {
		globalVersion++;
		return;
	}
	const run = (dep) => {
		if (dep) dep.trigger();
	};
	startBatch();
	if (type === "clear") depsMap.forEach(run);
	else {
		const targetIsArray = isArray(target);
		const isArrayIndex = targetIsArray && isIntegerKey(key);
		if (targetIsArray && key === "length") {
			const newLength = Number(newValue);
			depsMap.forEach((dep, key2) => {
				if (key2 === "length" || key2 === ARRAY_ITERATE_KEY || !isSymbol(key2) && key2 >= newLength) run(dep);
			});
		} else {
			if (key !== void 0 || depsMap.has(void 0)) run(depsMap.get(key));
			if (isArrayIndex) run(depsMap.get(ARRAY_ITERATE_KEY));
			switch (type) {
				case "add":
					if (!targetIsArray) {
						run(depsMap.get(ITERATE_KEY));
						if (isMap(target)) run(depsMap.get(MAP_KEY_ITERATE_KEY));
					} else if (isArrayIndex) run(depsMap.get("length"));
					break;
				case "delete":
					if (!targetIsArray) {
						run(depsMap.get(ITERATE_KEY));
						if (isMap(target)) run(depsMap.get(MAP_KEY_ITERATE_KEY));
					}
					break;
				case "set": if (isMap(target)) run(depsMap.get(ITERATE_KEY));
			}
		}
	}
	endBatch();
}
function reactiveReadArray(array) {
	const raw = /* @__PURE__ */ toRaw(array);
	if (raw === array) return raw;
	track(raw, "iterate", ARRAY_ITERATE_KEY);
	if (/* @__PURE__ */ isShallow(array)) return raw;
	if (!/* @__PURE__ */ isReadonly(array)) return raw.map(toReactive);
	return /* @__PURE__ */ isReactive(array) ? raw.map((item) => toReadonly(toReactive(item))) : raw.map(toReadonly);
}
function shallowReadArray(arr) {
	track(arr = /* @__PURE__ */ toRaw(arr), "iterate", ARRAY_ITERATE_KEY);
	return arr;
}
var toReadonlyReactive = (item) => toReadonly(toReactive(item));
function getWrapper(target) {
	if (/* @__PURE__ */ isReadonly(target)) return /* @__PURE__ */ isReactive(target) ? toReadonlyReactive : toReadonly;
	return toReactive;
}
var arrayInstrumentations = {
	__proto__: null,
	[Symbol.iterator]() {
		return iterator(this, Symbol.iterator, getWrapper(this));
	},
	concat(...args) {
		return reactiveReadArray(this).concat(...args.map((x) => isArray(x) ? reactiveReadArray(x) : x));
	},
	entries() {
		const wrap = getWrapper(this);
		return iterator(this, "entries", (value) => {
			value[1] = wrap(value[1]);
			return value;
		});
	},
	every(fn, thisArg) {
		return apply(this, "every", fn, thisArg, void 0, arguments);
	},
	filter(fn, thisArg) {
		return apply(this, "filter", fn, thisArg, (v) => v.map(getWrapper(this)), arguments);
	},
	find(fn, thisArg) {
		return apply(this, "find", fn, thisArg, (item) => getWrapper(this)(item), arguments);
	},
	findIndex(fn, thisArg) {
		return apply(this, "findIndex", fn, thisArg, void 0, arguments);
	},
	findLast(fn, thisArg) {
		return apply(this, "findLast", fn, thisArg, (item) => getWrapper(this)(item), arguments);
	},
	findLastIndex(fn, thisArg) {
		return apply(this, "findLastIndex", fn, thisArg, void 0, arguments);
	},
	forEach(fn, thisArg) {
		return apply(this, "forEach", fn, thisArg, void 0, arguments);
	},
	includes(...args) {
		return searchProxy(this, "includes", args);
	},
	indexOf(...args) {
		return searchProxy(this, "indexOf", args);
	},
	join(separator) {
		return reactiveReadArray(this).join(separator);
	},
	lastIndexOf(...args) {
		return searchProxy(this, "lastIndexOf", args);
	},
	map(fn, thisArg) {
		return apply(this, "map", fn, thisArg, void 0, arguments);
	},
	pop() {
		return noTracking(this, "pop");
	},
	push(...args) {
		return noTracking(this, "push", args);
	},
	reduce(fn, ...args) {
		return reduce(this, "reduce", fn, args);
	},
	reduceRight(fn, ...args) {
		return reduce(this, "reduceRight", fn, args);
	},
	shift() {
		return noTracking(this, "shift");
	},
	some(fn, thisArg) {
		return apply(this, "some", fn, thisArg, void 0, arguments);
	},
	splice(...args) {
		return noTracking(this, "splice", args);
	},
	toReversed() {
		return reactiveReadArray(this).toReversed();
	},
	toSorted(comparer) {
		return reactiveReadArray(this).toSorted(comparer);
	},
	toSpliced(...args) {
		return reactiveReadArray(this).toSpliced(...args);
	},
	unshift(...args) {
		return noTracking(this, "unshift", args);
	},
	values() {
		return iterator(this, "values", getWrapper(this));
	}
};
function iterator(self, method, wrapValue) {
	const arr = shallowReadArray(self);
	const methodFn = arr[method];
	const iter = methodFn.call(arr);
	if (arr !== self && !/* @__PURE__ */ isShallow(self)) {
		if (iter[Symbol.toStringTag] === "Array Iterator") {
			const wrapped = Object.create(Object.getPrototypeOf(iter));
			wrapped.next = () => wrapResult(iter.next(), wrapValue);
			if (methodFn !== arrayProto[method]) Object.defineProperties(wrapped, {
				return: { get() {
					const fn = iter.return;
					return typeof fn === "function" ? fn.bind(iter) : fn;
				} },
				throw: { get() {
					const fn = iter.throw;
					return typeof fn === "function" ? fn.bind(iter) : fn;
				} }
			});
			return wrapped;
		}
		iter._next = iter.next;
		iter.next = () => wrapResult(iter._next(), wrapValue);
	}
	return iter;
}
function wrapResult(result, wrapValue) {
	if (!result.done) result.value = wrapValue(result.value);
	return result;
}
var arrayProto = Array.prototype;
function apply(self, method, fn, thisArg, wrappedRetFn, args) {
	const arr = shallowReadArray(self);
	const needsWrap = arr !== self && !/* @__PURE__ */ isShallow(self);
	const methodFn = arr[method];
	if (methodFn !== arrayProto[method]) {
		const result2 = methodFn.apply(self, args);
		return needsWrap ? toReactive(result2) : result2;
	}
	let wrappedFn = fn;
	if (arr !== self) {
		if (needsWrap) {
			const wrap = getWrapper(self);
			wrappedFn = function(item, index) {
				return fn.call(this, wrap(item), index, self);
			};
		} else if (fn.length > 2) wrappedFn = function(item, index) {
			return fn.call(this, item, index, self);
		};
	}
	const result = methodFn.call(arr, wrappedFn, thisArg);
	return needsWrap && wrappedRetFn ? wrappedRetFn(result) : result;
}
function reduce(self, method, fn, args) {
	const arr = shallowReadArray(self);
	const needsWrap = arr !== self && !/* @__PURE__ */ isShallow(self);
	let wrappedFn = fn;
	let wrapInitialAccumulator = false;
	if (arr !== self) {
		if (needsWrap) {
			const wrap = getWrapper(self);
			wrapInitialAccumulator = args.length === 0;
			wrappedFn = function(acc, item, index) {
				if (wrapInitialAccumulator) {
					wrapInitialAccumulator = false;
					acc = wrap(acc);
				}
				return fn.call(this, acc, wrap(item), index, self);
			};
		} else if (fn.length > 3) wrappedFn = function(acc, item, index) {
			return fn.call(this, acc, item, index, self);
		};
	}
	const result = arr[method](wrappedFn, ...args);
	return wrapInitialAccumulator ? getWrapper(self)(result) : result;
}
function searchProxy(self, method, args) {
	const arr = /* @__PURE__ */ toRaw(self);
	track(arr, "iterate", ARRAY_ITERATE_KEY);
	const res = arr[method](...args);
	if ((res === -1 || res === false) && /* @__PURE__ */ isProxy(args[0])) {
		args[0] = /* @__PURE__ */ toRaw(args[0]);
		return arr[method](...args);
	}
	return res;
}
function noTracking(self, method, args = []) {
	pauseTracking();
	startBatch();
	const res = (/* @__PURE__ */ toRaw(self))[method].apply(self, args);
	endBatch();
	resetTracking();
	return res;
}
var isNonTrackableKeys = /* @__PURE__ */ makeMap(`__proto__,__v_isRef,__isVue`);
var builtInSymbols = /* @__PURE__ */ new Set(/* @__PURE__ */ Object.getOwnPropertyNames(Symbol).filter((key) => key !== "arguments" && key !== "caller").map((key) => Symbol[key]).filter(isSymbol));
function hasOwnProperty(key) {
	if (!isSymbol(key)) key = String(key);
	const obj = /* @__PURE__ */ toRaw(this);
	track(obj, "has", key);
	return obj.hasOwnProperty(key);
}
var BaseReactiveHandler = class {
	constructor(_isReadonly = false, _isShallow = false) {
		this._isReadonly = _isReadonly;
		this._isShallow = _isShallow;
	}
	get(target, key, receiver) {
		if (key === "__v_skip") return target["__v_skip"];
		const isReadonly2 = this._isReadonly, isShallow2 = this._isShallow;
		if (key === "__v_isReactive") return !isReadonly2;
		else if (key === "__v_isReadonly") return isReadonly2;
		else if (key === "__v_isShallow") return isShallow2;
		else if (key === "__v_raw") {
			if (receiver === (isReadonly2 ? isShallow2 ? shallowReadonlyMap : readonlyMap : isShallow2 ? shallowReactiveMap : reactiveMap).get(target) || Object.getPrototypeOf(target) === Object.getPrototypeOf(receiver)) return target;
			return;
		}
		const targetIsArray = isArray(target);
		if (!isReadonly2) {
			let fn;
			if (targetIsArray && (fn = arrayInstrumentations[key])) return fn;
			if (key === "hasOwnProperty") return hasOwnProperty;
		}
		const res = Reflect.get(target, key, /* @__PURE__ */ isRef(target) ? target : receiver);
		if (isSymbol(key) ? builtInSymbols.has(key) : isNonTrackableKeys(key)) return res;
		if (!isReadonly2) track(target, "get", key);
		if (isShallow2) return res;
		if (/* @__PURE__ */ isRef(res)) {
			const value = targetIsArray && isIntegerKey(key) ? res : res.value;
			return isReadonly2 && isObject(value) ? /* @__PURE__ */ readonly(value) : value;
		}
		if (isObject(res)) return isReadonly2 ? /* @__PURE__ */ readonly(res) : /* @__PURE__ */ reactive(res);
		return res;
	}
};
var MutableReactiveHandler = class extends BaseReactiveHandler {
	constructor(isShallow2 = false) {
		super(false, isShallow2);
	}
	set(target, key, value, receiver) {
		let oldValue = target[key];
		const isArrayWithIntegerKey = isArray(target) && isIntegerKey(key);
		if (!this._isShallow) {
			const isOldValueReadonly = /* @__PURE__ */ isReadonly(oldValue);
			if (!/* @__PURE__ */ isShallow(value) && !/* @__PURE__ */ isReadonly(value)) {
				oldValue = /* @__PURE__ */ toRaw(oldValue);
				value = /* @__PURE__ */ toRaw(value);
			}
			if (!isArrayWithIntegerKey && /* @__PURE__ */ isRef(oldValue) && !/* @__PURE__ */ isRef(value)) {
				if (isOldValueReadonly) return true;
				else {
					oldValue.value = value;
					return true;
				}
			}
		}
		const hadKey = isArrayWithIntegerKey ? Number(key) < target.length : hasOwn(target, key);
		const result = Reflect.set(target, key, value, /* @__PURE__ */ isRef(target) ? target : receiver);
		if (target === /* @__PURE__ */ toRaw(receiver) && result) {
			if (!hadKey) trigger(target, "add", key, value);
			else if (hasChanged(value, oldValue)) trigger(target, "set", key, value, oldValue);
		}
		return result;
	}
	deleteProperty(target, key) {
		const hadKey = hasOwn(target, key);
		const oldValue = target[key];
		const result = Reflect.deleteProperty(target, key);
		if (result && hadKey) trigger(target, "delete", key, void 0, oldValue);
		return result;
	}
	has(target, key) {
		const result = Reflect.has(target, key);
		if (!isSymbol(key) || !builtInSymbols.has(key)) track(target, "has", key);
		return result;
	}
	ownKeys(target) {
		track(target, "iterate", isArray(target) ? "length" : ITERATE_KEY);
		return Reflect.ownKeys(target);
	}
};
var ReadonlyReactiveHandler = class extends BaseReactiveHandler {
	constructor(isShallow2 = false) {
		super(true, isShallow2);
	}
	set(target, key) {
		return true;
	}
	deleteProperty(target, key) {
		return true;
	}
};
var mutableHandlers = /* @__PURE__ */ new MutableReactiveHandler();
var readonlyHandlers = /* @__PURE__ */ new ReadonlyReactiveHandler();
var shallowReactiveHandlers = /* @__PURE__ */ new MutableReactiveHandler(true);
var toShallow = (value) => value;
var getProto = (v) => Reflect.getPrototypeOf(v);
function createIterableMethod(method, isReadonly2, isShallow2) {
	return function(...args) {
		const target = this["__v_raw"];
		const rawTarget = /* @__PURE__ */ toRaw(target);
		const targetIsMap = isMap(rawTarget);
		const isPair = method === "entries" || method === Symbol.iterator && targetIsMap;
		const isKeyOnly = method === "keys" && targetIsMap;
		const innerIterator = target[method](...args);
		const wrap = isShallow2 ? toShallow : isReadonly2 ? toReadonly : toReactive;
		!isReadonly2 && track(rawTarget, "iterate", isKeyOnly ? MAP_KEY_ITERATE_KEY : ITERATE_KEY);
		return extend(Object.create(innerIterator), { next() {
			const { value, done } = innerIterator.next();
			return done ? {
				value,
				done
			} : {
				value: isPair ? [wrap(value[0]), wrap(value[1])] : wrap(value),
				done
			};
		} });
	};
}
function createReadonlyMethod(type) {
	return function(...args) {
		return type === "delete" ? false : type === "clear" ? void 0 : this;
	};
}
function createInstrumentations(readonly, shallow) {
	const instrumentations = {
		get(key) {
			const target = this["__v_raw"];
			const rawTarget = /* @__PURE__ */ toRaw(target);
			const rawKey = /* @__PURE__ */ toRaw(key);
			if (!readonly) {
				if (hasChanged(key, rawKey)) track(rawTarget, "get", key);
				track(rawTarget, "get", rawKey);
			}
			const { has } = getProto(rawTarget);
			const wrap = shallow ? toShallow : readonly ? toReadonly : toReactive;
			if (has.call(rawTarget, key)) return wrap(target.get(key));
			else if (has.call(rawTarget, rawKey)) return wrap(target.get(rawKey));
			else if (target !== rawTarget) target.get(key);
		},
		get size() {
			const target = this["__v_raw"];
			!readonly && track(/* @__PURE__ */ toRaw(target), "iterate", ITERATE_KEY);
			return target.size;
		},
		has(key) {
			const target = this["__v_raw"];
			const rawTarget = /* @__PURE__ */ toRaw(target);
			const rawKey = /* @__PURE__ */ toRaw(key);
			if (!readonly) {
				if (hasChanged(key, rawKey)) track(rawTarget, "has", key);
				track(rawTarget, "has", rawKey);
			}
			return key === rawKey ? target.has(key) : target.has(key) || target.has(rawKey);
		},
		forEach(callback, thisArg) {
			const observed = this;
			const target = observed["__v_raw"];
			const rawTarget = /* @__PURE__ */ toRaw(target);
			const wrap = shallow ? toShallow : readonly ? toReadonly : toReactive;
			!readonly && track(rawTarget, "iterate", ITERATE_KEY);
			return target.forEach((value, key) => {
				return callback.call(thisArg, wrap(value), wrap(key), observed);
			});
		}
	};
	extend(instrumentations, readonly ? {
		add: createReadonlyMethod("add"),
		set: createReadonlyMethod("set"),
		delete: createReadonlyMethod("delete"),
		clear: createReadonlyMethod("clear")
	} : {
		add(value) {
			const target = /* @__PURE__ */ toRaw(this);
			const proto = getProto(target);
			const rawValue = /* @__PURE__ */ toRaw(value);
			const valueToAdd = !shallow && !/* @__PURE__ */ isShallow(value) && !/* @__PURE__ */ isReadonly(value) ? rawValue : value;
			if (!(proto.has.call(target, valueToAdd) || hasChanged(value, valueToAdd) && proto.has.call(target, value) || hasChanged(rawValue, valueToAdd) && proto.has.call(target, rawValue))) {
				target.add(valueToAdd);
				trigger(target, "add", valueToAdd, valueToAdd);
			}
			return this;
		},
		set(key, value) {
			if (!shallow && !/* @__PURE__ */ isShallow(value) && !/* @__PURE__ */ isReadonly(value)) value = /* @__PURE__ */ toRaw(value);
			const target = /* @__PURE__ */ toRaw(this);
			const { has, get } = getProto(target);
			let hadKey = has.call(target, key);
			if (!hadKey) {
				key = /* @__PURE__ */ toRaw(key);
				hadKey = has.call(target, key);
			}
			const oldValue = get.call(target, key);
			target.set(key, value);
			if (!hadKey) trigger(target, "add", key, value);
			else if (hasChanged(value, oldValue)) trigger(target, "set", key, value, oldValue);
			return this;
		},
		delete(key) {
			const target = /* @__PURE__ */ toRaw(this);
			const { has, get } = getProto(target);
			let hadKey = has.call(target, key);
			if (!hadKey) {
				key = /* @__PURE__ */ toRaw(key);
				hadKey = has.call(target, key);
			}
			const oldValue = get ? get.call(target, key) : void 0;
			const result = target.delete(key);
			if (hadKey) trigger(target, "delete", key, void 0, oldValue);
			return result;
		},
		clear() {
			const target = /* @__PURE__ */ toRaw(this);
			const hadItems = target.size !== 0;
			const oldTarget = void 0;
			const result = target.clear();
			if (hadItems) trigger(target, "clear", void 0, void 0, oldTarget);
			return result;
		}
	});
	[
		"keys",
		"values",
		"entries",
		Symbol.iterator
	].forEach((method) => {
		instrumentations[method] = createIterableMethod(method, readonly, shallow);
	});
	return instrumentations;
}
function createInstrumentationGetter(isReadonly2, shallow) {
	const instrumentations = createInstrumentations(isReadonly2, shallow);
	return (target, key, receiver) => {
		if (key === "__v_isReactive") return !isReadonly2;
		else if (key === "__v_isReadonly") return isReadonly2;
		else if (key === "__v_isShallow") return shallow;
		else if (key === "__v_raw") return target;
		return Reflect.get(hasOwn(instrumentations, key) && key in target ? instrumentations : target, key, receiver);
	};
}
var mutableCollectionHandlers = { get: /* @__PURE__ */ createInstrumentationGetter(false, false) };
var shallowCollectionHandlers = { get: /* @__PURE__ */ createInstrumentationGetter(false, true) };
var readonlyCollectionHandlers = { get: /* @__PURE__ */ createInstrumentationGetter(true, false) };
var reactiveMap = /* @__PURE__ */ new WeakMap();
var shallowReactiveMap = /* @__PURE__ */ new WeakMap();
var readonlyMap = /* @__PURE__ */ new WeakMap();
var shallowReadonlyMap = /* @__PURE__ */ new WeakMap();
function targetTypeMap(rawType) {
	switch (rawType) {
		case "Object":
		case "Array": return 1;
		case "Map":
		case "Set":
		case "WeakMap":
		case "WeakSet": return 2;
		default: return 0;
	}
}
// @__NO_SIDE_EFFECTS__
function reactive(target) {
	if (/* @__PURE__ */ isReadonly(target)) return target;
	return createReactiveObject(target, false, mutableHandlers, mutableCollectionHandlers, reactiveMap);
}
// @__NO_SIDE_EFFECTS__
function shallowReactive(target) {
	return createReactiveObject(target, false, shallowReactiveHandlers, shallowCollectionHandlers, shallowReactiveMap);
}
// @__NO_SIDE_EFFECTS__
function readonly(target) {
	return createReactiveObject(target, true, readonlyHandlers, readonlyCollectionHandlers, readonlyMap);
}
function createReactiveObject(target, isReadonly2, baseHandlers, collectionHandlers, proxyMap) {
	if (!isObject(target)) return target;
	if (target["__v_raw"] && !(isReadonly2 && target["__v_isReactive"])) return target;
	if (target["__v_skip"] || !Object.isExtensible(target)) return target;
	const existingProxy = proxyMap.get(target);
	if (existingProxy) return existingProxy;
	const targetType = targetTypeMap(toRawType(target));
	if (targetType === 0) return target;
	const proxy = new Proxy(target, targetType === 2 ? collectionHandlers : baseHandlers);
	proxyMap.set(target, proxy);
	return proxy;
}
// @__NO_SIDE_EFFECTS__
function isReactive(value) {
	if (/* @__PURE__ */ isReadonly(value)) return /* @__PURE__ */ isReactive(value["__v_raw"]);
	return !!(value && value["__v_isReactive"]);
}
// @__NO_SIDE_EFFECTS__
function isReadonly(value) {
	return !!(value && value["__v_isReadonly"]);
}
// @__NO_SIDE_EFFECTS__
function isShallow(value) {
	return !!(value && value["__v_isShallow"]);
}
// @__NO_SIDE_EFFECTS__
function isProxy(value) {
	return value ? !!value["__v_raw"] : false;
}
// @__NO_SIDE_EFFECTS__
function toRaw(observed) {
	const raw = observed && observed["__v_raw"];
	return raw ? /* @__PURE__ */ toRaw(raw) : observed;
}
function markRaw(value) {
	if (!hasOwn(value, "__v_skip") && Object.isExtensible(value)) def(value, "__v_skip", true);
	return value;
}
var toReactive = (value) => isObject(value) ? /* @__PURE__ */ reactive(value) : value;
var toReadonly = (value) => isObject(value) ? /* @__PURE__ */ readonly(value) : value;
// @__NO_SIDE_EFFECTS__
function isRef(r) {
	return r ? r["__v_isRef"] === true : false;
}
// @__NO_SIDE_EFFECTS__
function ref(value) {
	return createRef(value, false);
}
function createRef(rawValue, shallow) {
	if (/* @__PURE__ */ isRef(rawValue)) return rawValue;
	return new RefImpl(rawValue, shallow);
}
var RefImpl = class {
	constructor(value, isShallow2) {
		this.dep = new Dep();
		this["__v_isRef"] = true;
		this["__v_isShallow"] = false;
		this._rawValue = isShallow2 ? value : /* @__PURE__ */ toRaw(value);
		this._value = isShallow2 ? value : toReactive(value);
		this["__v_isShallow"] = isShallow2;
	}
	get value() {
		this.dep.track();
		return this._value;
	}
	set value(newValue) {
		const oldValue = this._rawValue;
		const useDirectValue = this["__v_isShallow"] || /* @__PURE__ */ isShallow(newValue) || /* @__PURE__ */ isReadonly(newValue);
		newValue = useDirectValue ? newValue : /* @__PURE__ */ toRaw(newValue);
		if (hasChanged(newValue, oldValue)) {
			this._rawValue = newValue;
			this._value = useDirectValue ? newValue : toReactive(newValue);
			this.dep.trigger();
		}
	}
};
function unref(ref2) {
	return /* @__PURE__ */ isRef(ref2) ? ref2.value : ref2;
}
var shallowUnwrapHandlers = {
	get: (target, key, receiver) => key === "__v_raw" ? target : unref(Reflect.get(target, key, receiver)),
	set: (target, key, value, receiver) => {
		const oldValue = target[key];
		if (/* @__PURE__ */ isRef(oldValue) && !/* @__PURE__ */ isRef(value)) {
			oldValue.value = value;
			return true;
		} else return Reflect.set(target, key, value, receiver);
	}
};
function proxyRefs(objectWithRefs) {
	return /* @__PURE__ */ isReactive(objectWithRefs) ? objectWithRefs : new Proxy(objectWithRefs, shallowUnwrapHandlers);
}
var ComputedRefImpl = class {
	constructor(fn, setter, isSSR) {
		this.fn = fn;
		this.setter = setter;
		/**
		* @internal
		*/
		this._value = void 0;
		/**
		* @internal
		*/
		this.dep = new Dep(this);
		/**
		* @internal
		*/
		this.__v_isRef = true;
		/**
		* @internal
		*/
		this.deps = void 0;
		/**
		* @internal
		*/
		this.depsTail = void 0;
		/**
		* @internal
		*/
		this.flags = 16;
		/**
		* @internal
		*/
		this.globalVersion = globalVersion - 1;
		/**
		* @internal
		*/
		this.next = void 0;
		this.effect = this;
		this["__v_isReadonly"] = !setter;
		this.isSSR = isSSR;
	}
	/**
	* @internal
	*/
	notify() {
		this.flags |= 16;
		if (!(this.flags & 8) && activeSub !== this) {
			batch(this, true);
			return true;
		}
	}
	get value() {
		const link = this.dep.track();
		refreshComputed(this);
		if (link) link.version = this.dep.version;
		return this._value;
	}
	set value(newValue) {
		if (this.setter) this.setter(newValue);
	}
};
// @__NO_SIDE_EFFECTS__
function computed$1(getterOrOptions, debugOptions, isSSR = false) {
	let getter;
	let setter;
	if (isFunction(getterOrOptions)) getter = getterOrOptions;
	else {
		getter = getterOrOptions.get;
		setter = getterOrOptions.set;
	}
	return new ComputedRefImpl(getter, setter, isSSR);
}
var INITIAL_WATCHER_VALUE = {};
var cleanupMap = /* @__PURE__ */ new WeakMap();
var activeWatcher = void 0;
function onWatcherCleanup(cleanupFn, failSilently = false, owner = activeWatcher) {
	if (owner) {
		let cleanups = cleanupMap.get(owner);
		if (!cleanups) cleanupMap.set(owner, cleanups = []);
		cleanups.push(cleanupFn);
	}
}
function watch$1(source, cb, options = EMPTY_OBJ) {
	const { immediate, deep, once, scheduler, augmentJob, call, onStop } = options;
	const reactiveGetter = (source2) => {
		if (deep) return source2;
		if (/* @__PURE__ */ isShallow(source2) || deep === false || deep === 0) return traverse(source2, 1);
		return traverse(source2);
	};
	let effect;
	let getter;
	let cleanup;
	let boundCleanup;
	let forceTrigger = false;
	let isMultiSource = false;
	if (/* @__PURE__ */ isRef(source)) {
		getter = () => source.value;
		forceTrigger = /* @__PURE__ */ isShallow(source);
	} else if (/* @__PURE__ */ isReactive(source)) {
		getter = () => reactiveGetter(source);
		forceTrigger = true;
	} else if (isArray(source)) {
		isMultiSource = true;
		forceTrigger = source.some((s) => /* @__PURE__ */ isReactive(s) || /* @__PURE__ */ isShallow(s));
		getter = () => source.map((s) => {
			if (/* @__PURE__ */ isRef(s)) return s.value;
			else if (/* @__PURE__ */ isReactive(s)) return reactiveGetter(s);
			else if (isFunction(s)) return call ? call(s, 2) : s();
		});
	} else if (isFunction(source)) {
		if (cb) getter = call ? () => call(source, 2) : source;
		else getter = () => {
			if (cleanup) {
				pauseTracking();
				try {
					cleanup();
				} finally {
					resetTracking();
				}
			}
			const currentEffect = activeWatcher;
			activeWatcher = effect;
			try {
				return call ? call(source, 3, [boundCleanup]) : source(boundCleanup);
			} finally {
				activeWatcher = currentEffect;
			}
		};
	} else getter = NOOP;
	if (cb && deep) {
		const baseGetter = getter;
		const depth = deep === true ? 1e400 : deep;
		getter = () => traverse(baseGetter(), isMultiSource ? depth + 1 : depth);
	}
	const scope = getCurrentScope();
	const watchHandle = () => {
		effect.stop();
		if (scope && scope.active) remove(scope.effects, effect);
	};
	let onceCallbackInvoked = false;
	if (once && cb) {
		const _cb = cb;
		cb = (...args) => {
			onceCallbackInvoked = true;
			try {
				return _cb(...args);
			} finally {
				watchHandle();
			}
		};
	}
	let oldValue = isMultiSource ? new Array(source.length).fill(INITIAL_WATCHER_VALUE) : INITIAL_WATCHER_VALUE;
	const job = (immediateFirstRun) => {
		if (onceCallbackInvoked || !(effect.flags & 1) || !effect.dirty && !immediateFirstRun) return;
		if (cb) {
			const newValue = effect.run();
			if (immediateFirstRun || deep || forceTrigger || (isMultiSource ? newValue.some((v, i) => hasChanged(v, oldValue[i])) : hasChanged(newValue, oldValue))) {
				const currentWatcher = activeWatcher;
				pauseTracking();
				try {
					if (cleanup) cleanup();
					activeWatcher = effect;
					const args = [
						newValue,
						oldValue === INITIAL_WATCHER_VALUE ? void 0 : isMultiSource && oldValue[0] === INITIAL_WATCHER_VALUE ? [] : oldValue,
						boundCleanup
					];
					oldValue = newValue;
					call ? call(cb, 3, args) : cb(...args);
				} finally {
					activeWatcher = currentWatcher;
					resetTracking();
				}
			}
		} else effect.run();
	};
	if (augmentJob) augmentJob(job);
	effect = new ReactiveEffect(getter);
	effect.scheduler = scheduler ? () => scheduler(job, false) : job;
	boundCleanup = (fn) => onWatcherCleanup(fn, false, effect);
	cleanup = effect.onStop = () => {
		const cleanups = cleanupMap.get(effect);
		if (cleanups) {
			if (call) call(cleanups, 4);
			else for (const cleanup2 of cleanups) cleanup2();
			cleanupMap.delete(effect);
		}
	};
	if (onStop) effect.onStop = () => {
		cleanup();
		onStop();
	};
	if (cb) {
		if (immediate) job(true);
		else oldValue = effect.run();
	} else if (scheduler) scheduler(job.bind(null, true), true);
	else effect.run();
	watchHandle.pause = effect.pause.bind(effect);
	watchHandle.resume = effect.resume.bind(effect);
	watchHandle.stop = watchHandle;
	return watchHandle;
}
function traverse(value, depth = 1e400, seen) {
	if (depth <= 0 || !isObject(value) || value["__v_skip"]) return value;
	seen = seen || /* @__PURE__ */ new Map();
	if ((seen.get(value) || 0) >= depth) return value;
	seen.set(value, depth);
	depth--;
	if (/* @__PURE__ */ isRef(value)) traverse(value.value, depth, seen);
	else if (isArray(value)) {
		if (/* @__PURE__ */ isReactive(value) && !/* @__PURE__ */ isReadonly(value) && !/* @__PURE__ */ isShallow(value)) {
			const raw = /* @__PURE__ */ toRaw(value);
			track(raw, "iterate", ARRAY_ITERATE_KEY);
			for (let i = 0; i < raw.length; i++) {
				const item = raw[i];
				traverse(/* @__PURE__ */ isRef(item) ? item : toReactive(item), depth, seen);
			}
		} else for (let i = 0; i < value.length; i++) traverse(value[i], depth, seen);
	} else if (isSet(value) || isMap(value)) value.forEach((v) => {
		traverse(v, depth, seen);
	});
	else if (isPlainObject(value)) {
		for (const key in value) traverse(value[key], depth, seen);
		const raw = /* @__PURE__ */ toRaw(value);
		for (const key of Object.getOwnPropertySymbols(raw)) if (Object.prototype.propertyIsEnumerable.call(raw, key)) traverse(value[key], depth, seen);
	}
	return value;
}
// node_modules/@vue/runtime-core/dist/runtime-core.esm-bundler.js
/**
* @vue/runtime-core v3.5.48
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/
function callWithErrorHandling(fn, instance, type, args) {
	try {
		return args ? fn(...args) : fn();
	} catch (err) {
		handleError(err, instance, type);
	}
}
function callWithAsyncErrorHandling(fn, instance, type, args) {
	if (isFunction(fn)) {
		const res = callWithErrorHandling(fn, instance, type, args);
		if (res && isPromise(res)) res.catch((err) => {
			handleError(err, instance, type, void 0, true);
		});
		return res;
	}
	if (isArray(fn)) {
		const values = [];
		for (let i = 0; i < fn.length; i++) values.push(callWithAsyncErrorHandling(fn[i], instance, type, args));
		return values;
	}
}
function handleError(err, instance, type, throwInDev = true, isAsyncError = false) {
	const contextVNode = instance ? instance.vnode : null;
	const { errorHandler, throwUnhandledErrorInProduction } = instance && instance.appContext.config || EMPTY_OBJ;
	if (instance) {
		let cur = instance.parent;
		const exposedInstance = instance.proxy;
		const errorInfo = `https://vuejs.org/error-reference/#runtime-${type}`;
		while (cur) {
			const errorCapturedHooks = cur.ec;
			if (errorCapturedHooks && !cur.isUnmounted && (!isAsyncError || cur.scope.active)) {
				for (let i = 0; i < errorCapturedHooks.length; i++) if (errorCapturedHooks[i](err, exposedInstance, errorInfo) === false) return;
			}
			cur = cur.parent;
		}
		if (errorHandler) {
			pauseTracking();
			callWithErrorHandling(errorHandler, null, 10, [
				err,
				exposedInstance,
				errorInfo
			]);
			resetTracking();
			return;
		}
	}
	logError(err, type, contextVNode, throwInDev, throwUnhandledErrorInProduction);
}
function logError(err, type, contextVNode, throwInDev = true, throwInProd = false) {
	if (throwInProd) throw err;
	else console.error(err);
}
var queue = [];
var flushIndex = -1;
var pendingPostFlushCbs = [];
var activePostFlushCbs = null;
var postFlushIndex = 0;
var resolvedPromise = /* @__PURE__ */ Promise.resolve();
var currentFlushPromise = null;
function nextTick(fn) {
	const p = currentFlushPromise || resolvedPromise;
	return fn ? p.then(this ? fn.bind(this) : fn) : p;
}
function findInsertionIndex(id) {
	let start = flushIndex + 1;
	let end = queue.length;
	while (start < end) {
		const middle = start + end >>> 1;
		const middleJob = queue[middle];
		const middleJobId = getId(middleJob);
		if (middleJobId < id || middleJobId === id && middleJob.flags & 2) start = middle + 1;
		else end = middle;
	}
	return start;
}
function queueJob(job) {
	if (!(job.flags & 1)) {
		const jobId = getId(job);
		const lastJob = queue[queue.length - 1];
		if (!lastJob || !(job.flags & 2) && jobId >= getId(lastJob)) queue.push(job);
		else queue.splice(findInsertionIndex(jobId), 0, job);
		job.flags |= 1;
		queueFlush();
	}
}
function queueFlush() {
	if (!currentFlushPromise) currentFlushPromise = resolvedPromise.then(flushJobs);
}
function queuePostFlushCb(cb) {
	if (!isArray(cb)) {
		if (activePostFlushCbs && cb.id === -1) activePostFlushCbs.splice(postFlushIndex + 1, 0, cb);
		else if (!(cb.flags & 1)) {
			pendingPostFlushCbs.push(cb);
			cb.flags |= 1;
		}
	} else for (let i = 0; i < cb.length; i++) pendingPostFlushCbs.push(cb[i]);
	queueFlush();
}
function flushPreFlushCbs(instance, minUid, seen, i = flushIndex + 1) {
	for (; i < queue.length; i++) {
		const cb = queue[i];
		if (cb && cb.flags & 2) {
			if (instance && cb.id !== instance.uid || minUid !== void 0 && !(cb.id >= minUid)) continue;
			queue.splice(i, 1);
			i = instance ? i - 1 : flushIndex;
			if (cb.flags & 4) cb.flags &= -2;
			cb();
			if (!(cb.flags & 4)) cb.flags &= -2;
		}
	}
}
function flushPostFlushCbs(seen, skip, minUid = 0) {
	if (pendingPostFlushCbs.length) {
		let cbs = pendingPostFlushCbs;
		let kept = 0;
		if (skip) {
			cbs = [];
			for (let i = 0; i < pendingPostFlushCbs.length; i++) {
				const cb = pendingPostFlushCbs[i];
				if (cb.i !== void 0 ? !cb.i || cb.i.uid < minUid : skip.has(cb)) pendingPostFlushCbs[kept++] = cb;
				else cbs.push(cb);
			}
		}
		const deduped = [...new Set(cbs)].sort((a, b) => getId(a) - getId(b));
		pendingPostFlushCbs.length = kept;
		if (activePostFlushCbs) {
			for (let i = 0; i < deduped.length; i++) activePostFlushCbs.push(deduped[i]);
			return;
		}
		activePostFlushCbs = deduped;
		for (postFlushIndex = 0; postFlushIndex < activePostFlushCbs.length; postFlushIndex++) {
			const cb = activePostFlushCbs[postFlushIndex];
			if (cb.flags & 4) cb.flags &= -2;
			if (!(cb.flags & 8)) cb();
			cb.flags &= -2;
		}
		activePostFlushCbs = null;
		postFlushIndex = 0;
	}
}
var isFlushing = false;
function flushOnAppMount(fn, minUid) {
	if (isFlushing) {
		fn();
		return;
	}
	const queued = minUid === void 0 ? void 0 : new Set(pendingPostFlushCbs);
	fn();
	isFlushing = true;
	try {
		flushPreFlushCbs(void 0, minUid);
		flushPostFlushCbs(void 0, queued, minUid);
	} finally {
		isFlushing = false;
	}
}
var getId = (job) => job.id == null ? job.flags & 2 ? -1 : 1e400 : job.id;
function flushJobs(seen) {
	try {
		for (flushIndex = 0; flushIndex < queue.length; flushIndex++) {
			const job = queue[flushIndex];
			if (job && !(job.flags & 8)) {
				if (job.flags & 4) job.flags &= -2;
				callWithErrorHandling(job, job.i, job.i ? 15 : 14);
				if (!(job.flags & 4)) job.flags &= -2;
			}
		}
	} finally {
		for (; flushIndex < queue.length; flushIndex++) {
			const job = queue[flushIndex];
			if (job) job.flags &= -2;
		}
		flushIndex = -1;
		queue.length = 0;
		flushPostFlushCbs(seen);
		currentFlushPromise = null;
		if (queue.length || pendingPostFlushCbs.length) flushJobs(seen);
	}
}
var currentRenderingInstance = null;
var currentScopeId = null;
function setCurrentRenderingInstance(instance) {
	const prev = currentRenderingInstance;
	currentRenderingInstance = instance;
	currentScopeId = instance && instance.type.__scopeId || null;
	return prev;
}
function withCtx(fn, ctx = currentRenderingInstance, isNonScopedSlot) {
	if (!ctx) return fn;
	if (fn._n) return fn;
	const renderFnWithContext = (...args) => {
		if (renderFnWithContext._d) setBlockTracking(-1);
		const prevInstance = setCurrentRenderingInstance(ctx);
		const prevStackSize = blockStack.length;
		let res;
		try {
			res = fn(...args);
		} finally {
			for (let i = blockStack.length; i > prevStackSize; i--) closeBlock();
			setCurrentRenderingInstance(prevInstance);
			if (renderFnWithContext._d) setBlockTracking(1);
		}
		return res;
	};
	renderFnWithContext._n = true;
	renderFnWithContext._c = true;
	renderFnWithContext._d = true;
	return renderFnWithContext;
}
function withDirectives(vnode, directives) {
	if (currentRenderingInstance === null) return vnode;
	const instance = getComponentPublicInstance(currentRenderingInstance);
	const bindings = vnode.dirs || (vnode.dirs = []);
	for (let i = 0; i < directives.length; i++) {
		const directive = directives[i];
		let dir = directive[0];
		const value = directive[1];
		const arg = directive[2];
		const modifiers = directive[3] === void 0 ? EMPTY_OBJ : directive[3];
		if (dir) {
			if (isFunction(dir)) dir = {
				mounted: dir,
				updated: dir
			};
			if (dir.deep) traverse(value);
			bindings.push({
				dir,
				instance,
				value,
				oldValue: void 0,
				arg,
				modifiers
			});
		}
	}
	return vnode;
}
function invokeDirectiveHook(vnode, prevVNode, instance, name) {
	let hookVNode = vnode;
	if (name === "beforeMount") vnode._mount = vnode;
	else if (name === "beforeUpdate") {
		const mount = prevVNode && prevVNode._mount;
		if (mount) {
			mount._latest = vnode;
			vnode._mount = mount;
		}
	} else if (name === "mounted") {
		const latest = vnode._latest;
		vnode._mount = vnode._latest = void 0;
		if (latest) {
			hookVNode = latest;
			latest._mount = void 0;
		}
	}
	const bindings = hookVNode.dirs;
	const oldBindings = prevVNode && prevVNode.dirs;
	for (let i = 0; i < bindings.length; i++) {
		let binding = bindings[i];
		if (oldBindings) binding.oldValue = oldBindings[i].value;
		else if (name === "mounted" && binding.oldValue !== void 0) binding = extend({}, binding, { oldValue: void 0 });
		let hook = binding.dir[name];
		if (hook) {
			pauseTracking();
			callWithAsyncErrorHandling(hook, instance, 8, [
				vnode.el,
				binding,
				hookVNode,
				prevVNode
			]);
			resetTracking();
		}
	}
}
function provide(key, value) {
	if (currentInstance) {
		let provides = currentInstance.provides;
		const parentProvides = currentInstance.parent && currentInstance.parent.provides;
		if (parentProvides === provides) provides = currentInstance.provides = Object.create(parentProvides);
		provides[key] = value;
	}
}
function inject(key, defaultValue, treatDefaultAsFactory = false) {
	const instance = getCurrentInstance();
	if (instance || currentApp) {
		let provides = currentApp ? currentApp._context.provides : instance ? instance.parent == null || instance.ce ? instance.vnode.appContext && instance.vnode.appContext.provides : instance.parent.provides : void 0;
		if (provides && key in provides) return provides[key];
		else if (arguments.length > 1) return treatDefaultAsFactory && isFunction(defaultValue) ? defaultValue.call(instance && instance.proxy) : defaultValue;
	}
}
var ssrContextKey = /* @__PURE__ */ Symbol.for("v-scx");
var useSSRContext = () => {
	return inject(ssrContextKey);
};
function watch(source, cb, options) {
	return doWatch(source, cb, options);
}
function doWatch(source, cb, options = EMPTY_OBJ) {
	const { immediate, deep, flush, once } = options;
	const baseWatchOptions = extend({}, options);
	const runsImmediately = cb && immediate || !cb && flush !== "post";
	let ssrCleanup;
	if (isInSSRComponentSetup) {
		if (flush === "sync") {
			const ctx = useSSRContext();
			ssrCleanup = ctx.__watcherHandles || (ctx.__watcherHandles = []);
		} else if (!runsImmediately) {
			const watchStopHandle = () => {};
			watchStopHandle.stop = NOOP;
			watchStopHandle.resume = NOOP;
			watchStopHandle.pause = NOOP;
			return watchStopHandle;
		}
	}
	let instance = currentInstance;
	let watcherJob;
	if (instance && getCurrentScope() !== instance.scope) {
		if (instance.scope.active) {
			const ownerScope = instance.scope.run(() => new EffectScope());
			ownerScope.run(() => onScopeDispose(() => Promise.resolve().then(() => {
				instance = null;
				if (watcherJob) watcherJob.i = null;
			})));
			baseWatchOptions.onStop = () => ownerScope.stop();
		} else instance = null;
	}
	baseWatchOptions.call = (fn, type, args) => callWithAsyncErrorHandling(fn, instance, type, args);
	let isPre = false;
	if (flush === "post") baseWatchOptions.scheduler = (job) => {
		job.i = instance;
		queuePostRenderEffect(job, instance && instance.suspense);
	};
	else if (flush !== "sync") {
		isPre = true;
		baseWatchOptions.scheduler = (job, isFirstRun) => {
			if (isFirstRun) job();
			else queueJob(job);
		};
	}
	baseWatchOptions.augmentJob = (job) => {
		watcherJob = job;
		if (cb) job.flags |= 4;
		if (isPre) {
			job.flags |= 2;
			if (instance) {
				job.id = instance.uid;
				job.i = instance;
			}
		}
	};
	const watchHandle = watch$1(source, cb, baseWatchOptions);
	if (isInSSRComponentSetup) {
		if (ssrCleanup) ssrCleanup.push(watchHandle);
		else if (runsImmediately) watchHandle();
	}
	return watchHandle;
}
function instanceWatch(source, value, options) {
	const publicThis = this.proxy;
	const getter = isString(source) ? source.includes(".") ? createPathGetter(publicThis, source) : () => publicThis[source] : source.bind(publicThis, publicThis);
	let cb;
	if (isFunction(value)) cb = value;
	else {
		cb = value.handler;
		options = value;
	}
	const reset = setCurrentInstance(this);
	const res = doWatch(getter, cb.bind(publicThis), options);
	reset();
	return res;
}
function createPathGetter(ctx, path) {
	const segments = path.split(".");
	return () => {
		let cur = ctx;
		for (let i = 0; i < segments.length && cur; i++) cur = cur[segments[i]];
		return cur;
	};
}
var TeleportEndKey = /* @__PURE__ */ Symbol("_vte");
var isTeleport = (type) => type.__isTeleport;
var leaveCbKey = /* @__PURE__ */ Symbol("_leaveCb");
function findNonCommentChild(children) {
	let child = children[0];
	if (children.length > 1) {
		for (const c of children) if (c.type !== Comment) {
			child = c;
			break;
		}
	}
	return child;
}
function getInnerChild$1(vnode) {
	if (!isKeepAlive(vnode)) {
		if (isTeleport(vnode.type) && vnode.children) return findNonCommentChild(vnode.children);
		return vnode;
	}
	if (vnode.component) return vnode.component.subTree;
	const { shapeFlag, children } = vnode;
	if (children) {
		if (shapeFlag & 16) return children[0];
		if (shapeFlag & 32 && isFunction(children.default)) return children.default();
	}
}
function setTransitionHooks(vnode, hooks) {
	if (vnode.shapeFlag & 6 && vnode.component) {
		vnode.transition = hooks;
		const subTree = vnode.component.subTree;
		setTransitionHooks(isTeleport(subTree.type) ? getInnerChild$1(subTree) || subTree : subTree, hooks);
	} else if (vnode.shapeFlag & 128) {
		const suspense = vnode.suspense;
		if (suspense) {
			const branch = suspense.isHydrating ? suspense.pendingBranch : suspense.activeBranch;
			if (branch) setTransitionHooks(branch, hooks.clone(branch));
		} else {
			vnode.ssContent.transition = hooks.clone(vnode.ssContent);
			vnode.ssFallback.transition = hooks.clone(vnode.ssFallback);
		}
	} else {
		vnode.transition = hooks;
		if (vnode.type === Fragment && isArray(vnode.children)) {
			const child = filterSingleRoot(vnode.children, false);
			if (child) setTransitionHooks(child, hooks);
		}
	}
}
function getTransitionRoot(vnode) {
	if (vnode.component) return getTransitionRoot(vnode.component.subTree);
	if (vnode.type === Fragment) {
		const child = isArray(vnode.children) && filterSingleRoot(vnode.children, false);
		return child ? getTransitionRoot(child) : void 0;
	}
	if (vnode.type !== Comment) return vnode;
}
function markAsyncBoundary(instance) {
	instance.ids = [
		instance.ids[0] + instance.ids[2]++ + "-",
		0,
		0
	];
}
function isTemplateRefKey(refs, key) {
	let desc;
	return !!((desc = Object.getOwnPropertyDescriptor(refs, key)) && !desc.configurable);
}
var pendingSetRefMap = /* @__PURE__ */ new WeakMap();
function setRef(rawRef, oldRawRef, parentSuspense, vnode, isUnmount = false) {
	if (isArray(rawRef)) {
		rawRef.forEach((r, i) => setRef(r, oldRawRef && (isArray(oldRawRef) ? oldRawRef[i] : oldRawRef), parentSuspense, vnode, isUnmount));
		return;
	}
	if (isAsyncWrapper(vnode) && !isUnmount) {
		if (vnode.shapeFlag & 512 && vnode.type.__asyncResolved && vnode.component.subTree.component) setRef(rawRef, oldRawRef, parentSuspense, vnode.component.subTree);
		return;
	}
	const refValue = vnode.shapeFlag & 4 ? getComponentPublicInstance(vnode.component) : vnode.el;
	const value = isUnmount ? null : refValue;
	const { i: owner, r: ref } = rawRef;
	const oldRef = oldRawRef && oldRawRef.r;
	const refs = owner.refs === EMPTY_OBJ ? owner.refs = {} : owner.refs;
	const setupState = owner.setupState;
	const rawSetupState = /* @__PURE__ */ toRaw(setupState);
	const canSetSetupRef = setupState === EMPTY_OBJ ? NO : (key) => {
		if (isTemplateRefKey(refs, key)) return false;
		return hasOwn(rawSetupState, key);
	};
	const canSetRef = (ref2, key) => {
		if (key && isTemplateRefKey(refs, key)) return false;
		return true;
	};
	if (oldRef != null && oldRef !== ref) {
		invalidatePendingSetRef(oldRawRef);
		if (isString(oldRef)) {
			refs[oldRef] = null;
			if (canSetSetupRef(oldRef)) setupState[oldRef] = null;
		} else if (/* @__PURE__ */ isRef(oldRef)) {
			const oldRawRefAtom = oldRawRef;
			if (canSetRef(oldRef, oldRawRefAtom.k)) oldRef.value = null;
			if (oldRawRefAtom.k) refs[oldRawRefAtom.k] = null;
		}
	}
	if (isFunction(ref)) callWithErrorHandling(ref, owner, 12, [value, refs]);
	else {
		const _isString = isString(ref);
		const _isRef = /* @__PURE__ */ isRef(ref);
		if (_isString || _isRef) {
			const doSet = () => {
				if (rawRef.f) {
					const existing = _isString ? canSetSetupRef(ref) ? setupState[ref] : refs[ref] : canSetRef(ref) || !rawRef.k ? ref.value : refs[rawRef.k];
					if (isUnmount) isArray(existing) && remove(existing, refValue);
					else if (!isArray(existing)) {
						if (_isString) {
							refs[ref] = [refValue];
							if (canSetSetupRef(ref)) setupState[ref] = refs[ref];
						} else {
							const newVal = [refValue];
							if (canSetRef(ref, rawRef.k)) ref.value = newVal;
							if (rawRef.k) refs[rawRef.k] = newVal;
						}
					} else if (!existing.includes(refValue)) existing.push(refValue);
				} else if (_isString) {
					refs[ref] = value;
					if (canSetSetupRef(ref)) setupState[ref] = value;
				} else if (_isRef) {
					if (canSetRef(ref, rawRef.k)) ref.value = value;
					if (rawRef.k) refs[rawRef.k] = value;
				}
			};
			if (value) {
				const job = () => {
					doSet();
					pendingSetRefMap.delete(rawRef);
				};
				job.id = -1;
				pendingSetRefMap.set(rawRef, job);
				queuePostRenderEffect(job, parentSuspense);
			} else {
				invalidatePendingSetRef(rawRef);
				doSet();
			}
		}
	}
}
function invalidatePendingSetRef(rawRef) {
	const pendingSetRef = pendingSetRefMap.get(rawRef);
	if (pendingSetRef) {
		pendingSetRef.flags |= 8;
		pendingSetRefMap.delete(rawRef);
	}
}
getGlobalThis().requestIdleCallback;
getGlobalThis().cancelIdleCallback;
var isAsyncWrapper = (i) => !!i.type.__asyncLoader;
var isKeepAlive = (vnode) => vnode.type.__isKeepAlive;
function onActivated(hook, target) {
	registerKeepAliveHook(hook, "a", target);
}
function onDeactivated(hook, target) {
	registerKeepAliveHook(hook, "da", target);
}
function registerKeepAliveHook(hook, type, target = currentInstance) {
	const wrappedHook = hook.__wdc || (hook.__wdc = () => {
		let current = target;
		while (current) {
			if (current.isDeactivated) return;
			current = current.parent;
		}
		return hook();
	});
	injectHook(type, wrappedHook, target);
	if (target) {
		let current = target.parent;
		while (current && current.parent) {
			if (isKeepAlive(current.parent.vnode)) injectToKeepAliveRoot(wrappedHook, type, target, current);
			current = current.parent;
		}
	}
}
function injectToKeepAliveRoot(hook, type, target, keepAliveRoot) {
	const injected = injectHook(type, hook, keepAliveRoot, true);
	const removal = injectHook("um", () => remove(keepAliveRoot[type], injected), target);
	removal.flags = 16;
}
function injectHook(type, hook, target = currentInstance, prepend = false) {
	if (target) {
		const hooks = target[type] || (target[type] = []);
		const wrappedHook = hook.__weh || (hook.__weh = (...args) => {
			pauseTracking();
			const reset = setCurrentInstance(target);
			const res = callWithAsyncErrorHandling(hook, target, type, args);
			reset();
			resetTracking();
			return res;
		});
		if (prepend) hooks.unshift(wrappedHook);
		else hooks.push(wrappedHook);
		return wrappedHook;
	}
}
var createHook = (lifecycle) => (hook, target = currentInstance) => {
	if (!isInSSRComponentSetup || lifecycle === "sp") injectHook(lifecycle, (...args) => hook(...args), target);
};
var onBeforeMount = createHook("bm");
var onMounted = createHook("m");
var onBeforeUpdate = createHook("bu");
var onUpdated = createHook("u");
var onBeforeUnmount = createHook("bum");
var onUnmounted = createHook("um");
var onServerPrefetch = createHook("sp");
var onRenderTriggered = createHook("rtg");
var onRenderTracked = createHook("rtc");
function onErrorCaptured(hook, target = currentInstance) {
	injectHook("ec", hook, target);
}
var NULL_DYNAMIC_COMPONENT = /* @__PURE__ */ Symbol.for("v-ndc");
function renderList(source, renderItem, cache, index) {
	let ret;
	const cached = cache && cache[index];
	const sourceIsArray = isArray(source);
	if (sourceIsArray || isString(source)) {
		const sourceIsReactiveArray = sourceIsArray && /* @__PURE__ */ isReactive(source);
		let needsWrap = false;
		let isReadonlySource = false;
		if (sourceIsReactiveArray) {
			needsWrap = !/* @__PURE__ */ isShallow(source);
			isReadonlySource = /* @__PURE__ */ isReadonly(source);
			source = shallowReadArray(source);
		}
		ret = new Array(source.length);
		for (let i = 0, l = source.length; i < l; i++) ret[i] = renderItem(needsWrap ? isReadonlySource ? toReadonly(toReactive(source[i])) : toReactive(source[i]) : source[i], i, void 0, cached && cached[i]);
	} else if (typeof source === "number") {
		if (!Number.isInteger(source) || source < 0) ret = [];
		else {
			ret = new Array(source);
			for (let i = 0; i < source; i++) ret[i] = renderItem(i + 1, i, void 0, cached && cached[i]);
		}
	} else if (isObject(source)) {
		if (source[Symbol.iterator]) ret = Array.from(source, (item, i) => renderItem(item, i, void 0, cached && cached[i]));
		else {
			const keys = Object.keys(source);
			ret = new Array(keys.length);
			for (let i = 0, l = keys.length; i < l; i++) {
				const key = keys[i];
				ret[i] = renderItem(source[key], key, i, cached && cached[i]);
			}
		}
	} else ret = [];
	if (cache) cache[index] = ret;
	return ret;
}
var getPublicInstance = (i) => {
	if (!i) return null;
	if (isStatefulComponent(i)) return getComponentPublicInstance(i);
	return getPublicInstance(i.parent);
};
var publicPropertiesMap = /* @__PURE__ */ extend(/* @__PURE__ */ Object.create(null), {
	$: (i) => i,
	$el: (i) => i.vnode.el,
	$data: (i) => i.data,
	$props: (i) => i.props,
	$attrs: (i) => i.attrs,
	$slots: (i) => i.slots,
	$refs: (i) => i.refs,
	$parent: (i) => getPublicInstance(i.parent),
	$root: (i) => getPublicInstance(i.root),
	$host: (i) => i.ce,
	$emit: (i) => i.emit,
	$options: (i) => resolveMergedOptions(i),
	$forceUpdate: (i) => i.f || (i.f = () => {
		queueJob(i.update);
	}),
	$nextTick: (i) => i.n || (i.n = nextTick.bind(i.proxy)),
	$watch: (i) => instanceWatch.bind(i)
});
var hasSetupBinding = (state, key) => state !== EMPTY_OBJ && !state.__isScriptSetup && hasOwn(state, key);
var PublicInstanceProxyHandlers = {
	get({ _: instance }, key) {
		if (key === "__v_skip") return true;
		const { ctx, setupState, data, props, accessCache, type, appContext } = instance;
		if (key[0] !== "$") {
			const n = accessCache[key];
			if (n !== void 0) switch (n) {
				case 1: return setupState[key];
				case 2: return data[key];
				case 4: return ctx[key];
				case 3: return props[key];
			}
			else if (hasSetupBinding(setupState, key)) {
				accessCache[key] = 1;
				return setupState[key];
			} else if (data !== EMPTY_OBJ && hasOwn(data, key)) {
				accessCache[key] = 2;
				return data[key];
			} else if (hasOwn(props, key)) {
				accessCache[key] = 3;
				return props[key];
			} else if (ctx !== EMPTY_OBJ && hasOwn(ctx, key)) {
				accessCache[key] = 4;
				return ctx[key];
			} else if (shouldCacheAccess) accessCache[key] = 0;
		}
		const publicGetter = publicPropertiesMap[key];
		let cssModule, globalProperties;
		if (publicGetter) {
			if (key === "$attrs") track(instance.attrs, "get", "");
			return publicGetter(instance);
		} else if ((cssModule = type.__cssModules) && (cssModule = cssModule[key])) return cssModule;
		else if (ctx !== EMPTY_OBJ && hasOwn(ctx, key)) {
			accessCache[key] = 4;
			return ctx[key];
		} else if (globalProperties = appContext.config.globalProperties, hasOwn(globalProperties, key)) return globalProperties[key];
	},
	set({ _: instance }, key, value) {
		const { data, setupState, ctx } = instance;
		if (hasSetupBinding(setupState, key)) {
			setupState[key] = value;
			return true;
		} else if (data !== EMPTY_OBJ && hasOwn(data, key)) {
			data[key] = value;
			return true;
		} else if (hasOwn(instance.props, key)) return false;
		if (key[0] === "$" && key.slice(1) in instance) return false;
		else ctx[key] = value;
		return true;
	},
	has({ _: { data, setupState, accessCache, ctx, appContext, props, type } }, key) {
		let cssModules;
		return !!(accessCache[key] || data !== EMPTY_OBJ && key[0] !== "$" && hasOwn(data, key) || hasSetupBinding(setupState, key) || hasOwn(props, key) || hasOwn(ctx, key) || hasOwn(publicPropertiesMap, key) || hasOwn(appContext.config.globalProperties, key) || (cssModules = type.__cssModules) && cssModules[key]);
	},
	defineProperty(target, key, descriptor) {
		if (descriptor.get != null) target._.accessCache[key] = 0;
		else if (hasOwn(descriptor, "value")) this.set(target, key, descriptor.value, null);
		return Reflect.defineProperty(target, key, descriptor);
	}
};
function normalizePropsOrEmits(props) {
	return isArray(props) ? props.reduce((normalized, p) => (normalized[p] = null, normalized), {}) : props;
}
var shouldCacheAccess = true;
function applyOptions(instance) {
	const options = resolveMergedOptions(instance);
	const publicThis = instance.proxy;
	const ctx = instance.ctx;
	shouldCacheAccess = false;
	if (options.beforeCreate) callHook(options.beforeCreate, instance, "bc");
	const { data: dataOptions, computed: computedOptions, methods, watch: watchOptions, provide: provideOptions, inject: injectOptions, created, beforeMount, mounted, beforeUpdate, updated, activated, deactivated, beforeDestroy, beforeUnmount, destroyed, unmounted, render, renderTracked, renderTriggered, errorCaptured, serverPrefetch, expose, inheritAttrs, components, directives, filters } = options;
	const checkDuplicateProperties = null;
	if (injectOptions) resolveInjections(injectOptions, ctx, checkDuplicateProperties);
	if (methods) for (const key in methods) {
		const methodHandler = methods[key];
		if (isFunction(methodHandler)) ctx[key] = methodHandler.bind(publicThis);
	}
	if (dataOptions) {
		const data = dataOptions.call(publicThis, publicThis);
		if (!isObject(data)) {} else instance.data = /* @__PURE__ */ reactive(data);
	}
	shouldCacheAccess = true;
	if (computedOptions) for (const key in computedOptions) {
		const opt = computedOptions[key];
		const c = computed({
			get: isFunction(opt) ? opt.bind(publicThis, publicThis) : isFunction(opt.get) ? opt.get.bind(publicThis, publicThis) : NOOP,
			set: !isFunction(opt) && isFunction(opt.set) ? opt.set.bind(publicThis) : NOOP
		});
		Object.defineProperty(ctx, key, {
			enumerable: true,
			configurable: true,
			get: () => c.value,
			set: (v) => c.value = v
		});
	}
	if (watchOptions) for (const key in watchOptions) createWatcher(watchOptions[key], ctx, publicThis, key);
	if (provideOptions) {
		const provides = isFunction(provideOptions) ? provideOptions.call(publicThis) : provideOptions;
		Reflect.ownKeys(provides).forEach((key) => {
			provide(key, provides[key]);
		});
	}
	if (created) callHook(created, instance, "c");
	function registerLifecycleHook(register, hook) {
		if (isArray(hook)) hook.forEach((_hook) => register(_hook.bind(publicThis)));
		else if (hook) register(hook.bind(publicThis));
	}
	registerLifecycleHook(onBeforeMount, beforeMount);
	registerLifecycleHook(onMounted, mounted);
	registerLifecycleHook(onBeforeUpdate, beforeUpdate);
	registerLifecycleHook(onUpdated, updated);
	registerLifecycleHook(onActivated, activated);
	registerLifecycleHook(onDeactivated, deactivated);
	registerLifecycleHook(onErrorCaptured, errorCaptured);
	registerLifecycleHook(onRenderTracked, renderTracked);
	registerLifecycleHook(onRenderTriggered, renderTriggered);
	registerLifecycleHook(onBeforeUnmount, beforeUnmount);
	registerLifecycleHook(onUnmounted, unmounted);
	registerLifecycleHook(onServerPrefetch, serverPrefetch);
	if (isArray(expose)) {
		if (expose.length) {
			const exposed = instance.exposed || (instance.exposed = {});
			expose.forEach((key) => {
				Object.defineProperty(exposed, key, {
					get: () => publicThis[key],
					set: (val) => publicThis[key] = val,
					enumerable: true
				});
			});
		} else if (!instance.exposed) instance.exposed = {};
	}
	if (render && instance.render === NOOP) instance.render = render;
	if (inheritAttrs != null) instance.inheritAttrs = inheritAttrs;
	if (components) instance.components = components;
	if (directives) instance.directives = directives;
	if (serverPrefetch) markAsyncBoundary(instance);
}
function resolveInjections(injectOptions, ctx, checkDuplicateProperties = NOOP) {
	if (isArray(injectOptions)) injectOptions = normalizeInject(injectOptions);
	for (const key in injectOptions) {
		const opt = injectOptions[key];
		let injected;
		if (isObject(opt)) {
			if ("default" in opt) injected = inject(opt.from || key, opt.default, true);
			else injected = inject(opt.from || key);
		} else injected = inject(opt);
		if (/* @__PURE__ */ isRef(injected)) Object.defineProperty(ctx, key, {
			enumerable: true,
			configurable: true,
			get: () => injected.value,
			set: (v) => injected.value = v
		});
		else ctx[key] = injected;
	}
}
function callHook(hook, instance, type) {
	callWithAsyncErrorHandling(isArray(hook) ? hook.map((h) => h.bind(instance.proxy)) : hook.bind(instance.proxy), instance, type);
}
function createWatcher(raw, ctx, publicThis, key) {
	let getter = key.includes(".") ? createPathGetter(publicThis, key) : () => publicThis[key];
	if (isString(raw)) {
		const handler = ctx[raw];
		if (isFunction(handler)) watch(getter, handler);
	} else if (isFunction(raw)) watch(getter, raw.bind(publicThis));
	else if (isObject(raw)) {
		if (isArray(raw)) raw.forEach((r) => createWatcher(r, ctx, publicThis, key));
		else {
			const handler = isFunction(raw.handler) ? raw.handler.bind(publicThis) : ctx[raw.handler];
			if (isFunction(handler)) watch(getter, handler, raw);
		}
	}
}
function resolveMergedOptions(instance) {
	const base = instance.type;
	const { mixins, extends: extendsOptions } = base;
	const { mixins: globalMixins, optionsCache: cache, config: { optionMergeStrategies } } = instance.appContext;
	const cached = cache.get(base);
	let resolved;
	if (cached) resolved = cached;
	else if (!globalMixins.length && !mixins && !extendsOptions) resolved = base;
	else {
		resolved = {};
		if (globalMixins.length) globalMixins.forEach((m) => mergeOptions(resolved, m, optionMergeStrategies, true));
		mergeOptions(resolved, base, optionMergeStrategies);
	}
	if (isObject(base)) cache.set(base, resolved);
	return resolved;
}
function mergeOptions(to, from, strats, asMixin = false) {
	const { mixins, extends: extendsOptions } = from;
	if (extendsOptions) mergeOptions(to, extendsOptions, strats, true);
	if (mixins) mixins.forEach((m) => mergeOptions(to, m, strats, true));
	for (const key in from) if (asMixin && key === "expose") {} else {
		const strat = internalOptionMergeStrats[key] || strats && strats[key];
		to[key] = strat ? strat(to[key], from[key]) : from[key];
	}
	return to;
}
var internalOptionMergeStrats = {
	data: mergeDataFn,
	props: mergeEmitsOrPropsOptions,
	emits: mergeEmitsOrPropsOptions,
	methods: mergeObjectOptions,
	computed: mergeObjectOptions,
	beforeCreate: mergeAsArray,
	created: mergeAsArray,
	beforeMount: mergeAsArray,
	mounted: mergeAsArray,
	beforeUpdate: mergeAsArray,
	updated: mergeAsArray,
	beforeDestroy: mergeAsArray,
	beforeUnmount: mergeAsArray,
	destroyed: mergeAsArray,
	unmounted: mergeAsArray,
	activated: mergeAsArray,
	deactivated: mergeAsArray,
	errorCaptured: mergeAsArray,
	serverPrefetch: mergeAsArray,
	components: mergeObjectOptions,
	directives: mergeObjectOptions,
	watch: mergeWatchOptions,
	provide: mergeDataFn,
	inject: mergeInject
};
function mergeDataFn(to, from) {
	if (!from) return to;
	if (!to) return from;
	return function mergedDataFn() {
		return extend(isFunction(to) ? to.call(this, this) : to, isFunction(from) ? from.call(this, this) : from);
	};
}
function mergeInject(to, from) {
	return mergeObjectOptions(normalizeInject(to), normalizeInject(from));
}
function normalizeInject(raw) {
	if (isArray(raw)) {
		const res = {};
		for (let i = 0; i < raw.length; i++) res[raw[i]] = raw[i];
		return res;
	}
	return raw;
}
function mergeAsArray(to, from) {
	return to ? [...new Set([].concat(to, from))] : from;
}
function mergeObjectOptions(to, from) {
	return to ? extend(/* @__PURE__ */ Object.create(null), to, from) : from;
}
function mergeEmitsOrPropsOptions(to, from) {
	if (to) {
		if (isArray(to) && isArray(from)) return [.../* @__PURE__ */ new Set([...to, ...from])];
		return extend(/* @__PURE__ */ Object.create(null), normalizePropsOrEmits(to), normalizePropsOrEmits(from != null ? from : {}));
	} else return from;
}
function mergeWatchOptions(to, from) {
	if (!to) return from;
	if (!from) return to;
	const merged = extend(/* @__PURE__ */ Object.create(null), to);
	for (const key in from) merged[key] = mergeAsArray(to[key], from[key]);
	return merged;
}
function createAppContext() {
	return {
		app: null,
		config: {
			isNativeTag: NO,
			performance: false,
			globalProperties: {},
			optionMergeStrategies: {},
			errorHandler: void 0,
			warnHandler: void 0,
			compilerOptions: {}
		},
		mixins: [],
		components: {},
		directives: {},
		provides: /* @__PURE__ */ Object.create(null),
		optionsCache: /* @__PURE__ */ new WeakMap(),
		propsCache: /* @__PURE__ */ new WeakMap(),
		emitsCache: /* @__PURE__ */ new WeakMap()
	};
}
var uid$1 = 0;
function createAppAPI(render, hydrate) {
	return function createApp(rootComponent, rootProps = null) {
		if (!isFunction(rootComponent)) rootComponent = extend({}, rootComponent);
		if (rootProps != null && !isObject(rootProps)) rootProps = null;
		const context = createAppContext();
		const installedPlugins = /* @__PURE__ */ new WeakSet();
		const pluginCleanupFns = [];
		let isMounted = false;
		const app = context.app = {
			_uid: uid$1++,
			_component: rootComponent,
			_props: rootProps,
			_container: null,
			_context: context,
			_instance: null,
			version,
			get config() {
				return context.config;
			},
			set config(v) {},
			use(plugin, ...options) {
				if (installedPlugins.has(plugin)) {} else if (plugin && isFunction(plugin.install)) {
					installedPlugins.add(plugin);
					plugin.install(app, ...options);
				} else if (isFunction(plugin)) {
					installedPlugins.add(plugin);
					plugin(app, ...options);
				}
				return app;
			},
			mixin(mixin) {
				if (!context.mixins.includes(mixin)) context.mixins.push(mixin);
				return app;
			},
			component(name, component) {
				if (!component) return context.components[name];
				context.components[name] = component;
				return app;
			},
			directive(name, directive) {
				if (!directive) return context.directives[name];
				context.directives[name] = directive;
				return app;
			},
			mount(rootContainer, isHydrate, namespace) {
				if (!isMounted) {
					const vnode = app._ceVNode || createVNode(rootComponent, rootProps);
					vnode.appContext = context;
					if (namespace === true) namespace = "svg";
					else if (namespace === false) namespace = void 0;
					if (isHydrate && hydrate) hydrate(vnode, rootContainer);
					else render(vnode, rootContainer, namespace);
					isMounted = true;
					app._container = rootContainer;
					rootContainer.__vue_app__ = app;
					return getComponentPublicInstance(vnode.component);
				}
			},
			onUnmount(cleanupFn) {
				pluginCleanupFns.push(cleanupFn);
			},
			unmount() {
				if (isMounted) {
					callWithAsyncErrorHandling(pluginCleanupFns, app._instance, 16);
					render(null, app._container);
					delete app._container.__vue_app__;
				}
			},
			provide(key, value) {
				context.provides[key] = value;
				return app;
			},
			runWithContext(fn) {
				const lastApp = currentApp;
				currentApp = app;
				try {
					return fn();
				} finally {
					currentApp = lastApp;
				}
			}
		};
		return app;
	};
}
var currentApp = null;
var getModelModifiers = (props, modelName) => {
	return modelName === "modelValue" || modelName === "model-value" ? props.modelModifiers : props[`${modelName}Modifiers`] || props[`${camelize(modelName)}Modifiers`] || props[`${hyphenate(modelName)}Modifiers`];
};
function emit(instance, event, ...rawArgs) {
	if (instance.isUnmounted) return;
	const props = instance.vnode.props || EMPTY_OBJ;
	let args = rawArgs;
	const isModelListener = event.startsWith("update:");
	const modifiers = isModelListener && getModelModifiers(props, event.slice(7));
	if (modifiers) {
		if (modifiers.trim) args = rawArgs.map((a) => isString(a) ? a.trim() : a);
		if (modifiers.number) args = args.map(looseToNumber);
	}
	let handlerName;
	let handler = props[handlerName = toHandlerKey(event)] || props[handlerName = toHandlerKey(camelize(event))];
	if (!handler && isModelListener) handler = props[handlerName = toHandlerKey(hyphenate(event))];
	if (handler) callWithAsyncErrorHandling(handler, instance, 6, args);
	const onceHandler = props[handlerName + `Once`];
	if (onceHandler) {
		if (!instance.emitted) instance.emitted = {};
		else if (instance.emitted[handlerName]) return;
		instance.emitted[handlerName] = true;
		callWithAsyncErrorHandling(onceHandler, instance, 6, args);
	}
}
var mixinEmitsCache = /* @__PURE__ */ new WeakMap();
function normalizeEmitsOptions(comp, appContext, asMixin = false) {
	const cache = asMixin ? mixinEmitsCache : appContext.emitsCache;
	const cached = cache.get(comp);
	if (cached !== void 0) return cached;
	const raw = comp.emits;
	let normalized = {};
	let hasExtends = false;
	if (!isFunction(comp)) {
		const extendEmits = (raw2) => {
			const normalizedFromExtend = normalizeEmitsOptions(raw2, appContext, true);
			if (normalizedFromExtend) {
				hasExtends = true;
				extend(normalized, normalizedFromExtend);
			}
		};
		if (!asMixin && appContext.mixins.length) appContext.mixins.forEach(extendEmits);
		if (comp.extends) extendEmits(comp.extends);
		if (comp.mixins) comp.mixins.forEach(extendEmits);
	}
	if (!raw && !hasExtends) {
		if (isObject(comp)) cache.set(comp, null);
		return null;
	}
	if (isArray(raw)) raw.forEach((key) => normalized[key] = null);
	else extend(normalized, raw);
	if (isObject(comp)) cache.set(comp, normalized);
	return normalized;
}
function isEmitListener(options, key) {
	if (!options || !isOn(key)) return false;
	key = key.slice(2);
	key = key === "Once" ? key : key.replace(/Once$/, "");
	return hasOwn(options, key[0].toLowerCase() + key.slice(1)) || hasOwn(options, hyphenate(key)) || hasOwn(options, key);
}
function renderComponentRoot(instance) {
	const { type: Component, vnode, proxy, withProxy, propsOptions: [propsOptions], slots, attrs, emit, render, renderCache, props, data, setupState, ctx, inheritAttrs } = instance;
	const prev = setCurrentRenderingInstance(instance);
	let result;
	let fallthroughAttrs;
	try {
		if (vnode.shapeFlag & 4) {
			const proxyToUse = withProxy || proxy;
			const thisProxy = proxyToUse;
			result = normalizeVNode(render.call(thisProxy, proxyToUse, renderCache, props, setupState, data, ctx));
			fallthroughAttrs = attrs;
		} else {
			const render2 = Component;
			result = normalizeVNode(render2.length > 1 ? render2(props, {
				attrs,
				slots,
				emit
			}) : render2(props, null));
			fallthroughAttrs = Component.props ? attrs : getFunctionalFallthrough(attrs);
		}
	} catch (err) {
		blockStack.length = 0;
		handleError(err, instance, 1);
		result = createVNode(Comment);
	}
	let root = result;
	if (fallthroughAttrs && inheritAttrs !== false) {
		const keys = Object.keys(fallthroughAttrs);
		const { shapeFlag } = root;
		if (keys.length) {
			if (shapeFlag & 7) {
				if (propsOptions && keys.some(isModelListener)) fallthroughAttrs = filterModelListeners(fallthroughAttrs, propsOptions);
				root = cloneVNode(root, fallthroughAttrs, false, true);
			}
		}
	}
	if (vnode.dirs) {
		root = cloneVNode(root, null, false, true);
		root.dirs = root.dirs ? root.dirs.concat(vnode.dirs) : vnode.dirs;
	}
	if (vnode.transition) setTransitionHooks(isTeleport(root.type) ? getInnerChild$1(root) || root : root, vnode.transition);
	result = root;
	setCurrentRenderingInstance(prev);
	return result;
}
function filterSingleRoot(children, recurse = true) {
	let singleRoot;
	for (let i = 0; i < children.length; i++) {
		const child = children[i];
		if (isVNode(child)) {
			if (child.type !== Comment || child.children === "v-if") {
				if (singleRoot) return;
				else singleRoot = child;
			}
		} else return;
	}
	return singleRoot;
}
var getFunctionalFallthrough = (attrs) => {
	let res;
	for (const key in attrs) if (key === "class" || key === "style" || isOn(key)) (res || (res = {}))[key] = attrs[key];
	return res;
};
var filterModelListeners = (attrs, props) => {
	const res = {};
	for (const key in attrs) if (!isModelListener(key) || !(key.slice(9) in props)) res[key] = attrs[key];
	return res;
};
function shouldUpdateComponent(prevVNode, nextVNode, optimized) {
	const { props: prevProps, children: prevChildren, component } = prevVNode;
	const { props: nextProps, children: nextChildren, patchFlag } = nextVNode;
	const emits = component.emitsOptions;
	if (nextVNode.dirs || nextVNode.transition) return true;
	if (optimized && patchFlag >= 0) {
		if (patchFlag & 1024) return true;
		if (patchFlag & 16) {
			if (!prevProps) return !!nextProps;
			return hasPropsChanged(prevProps, nextProps, emits);
		} else if (patchFlag & 8) {
			const dynamicProps = nextVNode.dynamicProps;
			for (let i = 0; i < dynamicProps.length; i++) {
				const key = dynamicProps[i];
				if (hasPropValueChanged(nextProps, prevProps, key) && !isEmitListener(emits, key)) return true;
			}
		}
	} else {
		if (prevChildren || nextChildren) {
			if (!nextChildren || !nextChildren.$stable) return true;
		}
		if (prevProps === nextProps) return false;
		if (!prevProps) return !!nextProps;
		if (!nextProps) return true;
		return hasPropsChanged(prevProps, nextProps, emits);
	}
	return false;
}
function hasPropsChanged(prevProps, nextProps, emitsOptions) {
	const nextKeys = Object.keys(nextProps);
	if (nextKeys.length !== Object.keys(prevProps).length) return true;
	for (let i = 0; i < nextKeys.length; i++) {
		const key = nextKeys[i];
		if (!hasOwn(prevProps, key) || hasPropValueChanged(nextProps, prevProps, key) && !isEmitListener(emitsOptions, key)) return true;
	}
	return false;
}
function hasPropValueChanged(nextProps, prevProps, key) {
	const nextProp = nextProps[key];
	const prevProp = prevProps[key];
	if (key === "style" && isObject(nextProp) && isObject(prevProp)) return !looseEqual(nextProp, prevProp);
	return nextProp !== prevProp;
}
function updateHOCHostEl({ vnode, parent, suspense }, el) {
	while (parent) {
		const root = parent.subTree;
		if (root.suspense && root.suspense.activeBranch === vnode) {
			root.suspense.vnode.el = root.el = el;
			vnode = root;
		}
		if (root === vnode) {
			(vnode = parent.vnode).el = el;
			parent = parent.parent;
		} else break;
	}
	if (suspense && suspense.activeBranch === vnode) suspense.vnode.el = el;
}
var internalObjectProto = {};
var createInternalObject = () => Object.create(internalObjectProto);
var isInternalObject = (obj) => Object.getPrototypeOf(obj) === internalObjectProto;
function initProps(instance, rawProps, isStateful, isSSR = false) {
	const props = {};
	const attrs = createInternalObject();
	instance.propsDefaults = /* @__PURE__ */ Object.create(null);
	setFullProps(instance, rawProps, props, attrs);
	for (const key in instance.propsOptions[0]) if (!(key in props)) props[key] = void 0;
	if (isStateful) instance.props = isSSR ? props : /* @__PURE__ */ shallowReactive(props);
	else if (!instance.type.props) instance.props = attrs;
	else instance.props = props;
	instance.attrs = attrs;
}
function updateProps(instance, rawProps, rawPrevProps, optimized) {
	const { props, attrs, vnode: { patchFlag } } = instance;
	const rawCurrentProps = /* @__PURE__ */ toRaw(props);
	const [options] = instance.propsOptions;
	let hasAttrsChanged = false;
	if ((optimized || patchFlag > 0) && !(patchFlag & 16) && true) {
		if (patchFlag & 8) {
			const propsToUpdate = instance.vnode.dynamicProps;
			for (let i = 0; i < propsToUpdate.length; i++) {
				let key = propsToUpdate[i];
				if (isEmitListener(instance.emitsOptions, key)) continue;
				const value = rawProps[key];
				if (options) {
					if (hasOwn(attrs, key)) {
						if (value !== attrs[key]) {
							attrs[key] = value;
							hasAttrsChanged = true;
						}
					} else {
						const camelizedKey = camelize(key);
						props[camelizedKey] = resolvePropValue(options, rawCurrentProps, camelizedKey, value, instance, false);
					}
				} else if (value !== attrs[key]) {
					attrs[key] = value;
					hasAttrsChanged = true;
				}
			}
		}
	} else {
		if (setFullProps(instance, rawProps, props, attrs)) hasAttrsChanged = true;
		let kebabKey;
		for (const key in rawCurrentProps) if (!rawProps || !hasOwn(rawProps, key) && ((kebabKey = hyphenate(key)) === key || !hasOwn(rawProps, kebabKey))) {
			if (options) {
				if (rawPrevProps && (rawPrevProps[key] !== void 0 || rawPrevProps[kebabKey] !== void 0)) props[key] = resolvePropValue(options, rawCurrentProps, key, void 0, instance, true);
			} else delete props[key];
		}
		if (attrs !== rawCurrentProps) {
			for (const key in attrs) if (!rawProps || !hasOwn(rawProps, key)) {
				delete attrs[key];
				hasAttrsChanged = true;
			}
		}
	}
	if (hasAttrsChanged) trigger(instance.attrs, "set", "");
}
function setFullProps(instance, rawProps, props, attrs) {
	const [options, needCastKeys] = instance.propsOptions;
	let hasAttrsChanged = false;
	let rawCastValues;
	if (rawProps) for (let key in rawProps) {
		if (isReservedProp(key)) continue;
		const value = rawProps[key];
		let camelKey;
		if (options && hasOwn(options, camelKey = camelize(key))) {
			if (!needCastKeys || !needCastKeys.includes(camelKey)) props[camelKey] = value;
			else (rawCastValues || (rawCastValues = {}))[camelKey] = value;
		} else if (!isEmitListener(instance.emitsOptions, key)) {
			if (!(key in attrs) || value !== attrs[key]) {
				attrs[key] = value;
				hasAttrsChanged = true;
			}
		}
	}
	if (needCastKeys) {
		const rawCurrentProps = /* @__PURE__ */ toRaw(props);
		const castValues = rawCastValues || EMPTY_OBJ;
		for (let i = 0; i < needCastKeys.length; i++) {
			const key = needCastKeys[i];
			props[key] = resolvePropValue(options, rawCurrentProps, key, castValues[key], instance, !hasOwn(castValues, key));
		}
	}
	return hasAttrsChanged;
}
function resolvePropValue(options, props, key, value, instance, isAbsent) {
	const opt = options[key];
	if (opt != null) {
		const hasDefault = hasOwn(opt, "default");
		if (hasDefault && value === void 0) {
			const defaultValue = opt.default;
			if (opt.type !== Function && !opt.skipFactory && isFunction(defaultValue)) {
				const { propsDefaults } = instance;
				if (key in propsDefaults) value = propsDefaults[key];
				else {
					const reset = setCurrentInstance(instance);
					value = propsDefaults[key] = defaultValue.call(null, props);
					reset();
				}
			} else value = defaultValue;
			if (instance.ce) instance.ce._setProp(key, value);
		}
		if (opt[0]) {
			if (isAbsent && !hasDefault) value = false;
			else if (opt[1] && (value === "" || value === hyphenate(key))) value = true;
		}
	}
	return value;
}
var mixinPropsCache = /* @__PURE__ */ new WeakMap();
function normalizePropsOptions(comp, appContext, asMixin = false) {
	const cache = asMixin ? mixinPropsCache : appContext.propsCache;
	const cached = cache.get(comp);
	if (cached) return cached;
	const raw = comp.props;
	const normalized = {};
	const needCastKeys = [];
	let hasExtends = false;
	if (!isFunction(comp)) {
		const extendProps = (raw2) => {
			hasExtends = true;
			const [props, keys] = normalizePropsOptions(raw2, appContext, true);
			extend(normalized, props);
			if (keys) needCastKeys.push(...keys);
		};
		if (!asMixin && appContext.mixins.length) appContext.mixins.forEach(extendProps);
		if (comp.extends) extendProps(comp.extends);
		if (comp.mixins) comp.mixins.forEach(extendProps);
	}
	if (!raw && !hasExtends) {
		if (isObject(comp)) cache.set(comp, EMPTY_ARR);
		return EMPTY_ARR;
	}
	if (isArray(raw)) for (let i = 0; i < raw.length; i++) {
		const normalizedKey = camelize(raw[i]);
		if (validatePropName(normalizedKey)) normalized[normalizedKey] = EMPTY_OBJ;
	}
	else if (raw) for (const key in raw) {
		const normalizedKey = camelize(key);
		if (validatePropName(normalizedKey)) {
			const opt = raw[key];
			const prop = normalized[normalizedKey] = isArray(opt) || isFunction(opt) ? { type: opt } : extend({}, opt);
			const propType = prop.type;
			let shouldCast = false;
			let shouldCastTrue = true;
			if (isArray(propType)) for (let index = 0; index < propType.length; ++index) {
				const type = propType[index];
				const typeName = isFunction(type) && type.name;
				if (typeName === "Boolean") {
					shouldCast = true;
					break;
				} else if (typeName === "String") shouldCastTrue = false;
			}
			else shouldCast = isFunction(propType) && propType.name === "Boolean";
			prop[0] = shouldCast;
			prop[1] = shouldCastTrue;
			if (shouldCast || hasOwn(prop, "default")) needCastKeys.push(normalizedKey);
		}
	}
	const res = [normalized, needCastKeys];
	if (isObject(comp)) cache.set(comp, res);
	return res;
}
function validatePropName(key) {
	if (key[0] !== "$" && !isReservedProp(key)) return true;
	return false;
}
var isInternalKey = (key) => key === "_" || key === "_ctx" || key === "$stable";
var normalizeSlotValue = (value) => isArray(value) ? value.map(normalizeVNode) : [normalizeVNode(value)];
var normalizeSlot = (key, rawSlot, ctx) => {
	if (rawSlot._n) return rawSlot;
	const normalized = withCtx((...args) => {
		return normalizeSlotValue(rawSlot(...args));
	}, ctx);
	normalized._c = false;
	return normalized;
};
var normalizeObjectSlots = (rawSlots, slots, instance) => {
	const ctx = rawSlots._ctx;
	for (const key in rawSlots) {
		if (isInternalKey(key)) continue;
		const value = rawSlots[key];
		if (isFunction(value)) slots[key] = normalizeSlot(key, value, ctx);
		else if (value != null) {
			const normalized = normalizeSlotValue(value);
			slots[key] = () => normalized;
		}
	}
};
var normalizeVNodeSlots = (instance, children) => {
	const normalized = normalizeSlotValue(children);
	instance.slots.default = () => normalized;
};
var assignSlots = (slots, children, optimized) => {
	for (const key in children) if (optimized || !isInternalKey(key)) slots[key] = children[key];
};
var initSlots = (instance, children, optimized) => {
	const slots = instance.slots = createInternalObject();
	if (instance.vnode.shapeFlag & 32) {
		const type = children._;
		if (type) {
			assignSlots(slots, children, optimized);
			if (optimized) def(slots, "_", type, true);
		} else normalizeObjectSlots(children, slots);
	} else if (children) normalizeVNodeSlots(instance, children);
};
var updateSlots = (instance, children, optimized) => {
	const { vnode, slots } = instance;
	let needDeletionCheck = true;
	let deletionComparisonTarget = EMPTY_OBJ;
	if (vnode.shapeFlag & 32) {
		const type = children._;
		if (type) {
			if (optimized && type === 1) needDeletionCheck = false;
			else assignSlots(slots, children, optimized);
		} else {
			needDeletionCheck = !children.$stable;
			normalizeObjectSlots(children, slots);
		}
		deletionComparisonTarget = children;
	} else if (children) {
		normalizeVNodeSlots(instance, children);
		deletionComparisonTarget = { default: 1 };
	}
	if (needDeletionCheck) {
		for (const key in slots) if (!isInternalKey(key) && deletionComparisonTarget[key] == null) delete slots[key];
	}
};
var queuePostRenderEffect = queueEffectWithSuspense;
function createRenderer(options) {
	return baseCreateRenderer(options);
}
function baseCreateRenderer(options, createHydrationFns) {
	const target = getGlobalThis();
	target.__VUE__ = true;
	const { insert: hostInsert, remove: hostRemove, patchProp: hostPatchProp, createElement: hostCreateElement, createText: hostCreateText, createComment: hostCreateComment, setText: hostSetText, setElementText: hostSetElementText, parentNode: hostParentNode, nextSibling: hostNextSibling, setScopeId: hostSetScopeId = NOOP, insertStaticContent: hostInsertStaticContent } = options;
	const patch = (n1, n2, container, anchor = null, parentComponent = null, parentSuspense = null, namespace = void 0, slotScopeIds = null, optimized = !!n2.dynamicChildren) => {
		if (n1 === n2) return;
		if (n1 && !isSameVNodeType(n1, n2)) {
			anchor = getNextHostNode(n1);
			unmount(n1, parentComponent, parentSuspense, true);
			n1 = null;
		}
		if (n2.patchFlag === -2) {
			optimized = false;
			n2.dynamicChildren = null;
		}
		if (n2.dynamicChildren && n1 && n1.dynamicChildren && n1.dynamicChildren.hasOnce) {
			if (n2.dynamicChildren === EMPTY_ARR) n2.dynamicChildren = [];
			n2.dynamicChildren.hasOnce = true;
		}
		const { type, ref, shapeFlag } = n2;
		switch (type) {
			case Text:
				processText(n1, n2, container, anchor);
				break;
			case Comment:
				processCommentNode(n1, n2, container, anchor);
				break;
			case Static:
				if (n1 == null) mountStaticNode(n2, container, anchor, namespace);
				break;
			case Fragment:
				processFragment(n1, n2, container, anchor, parentComponent, parentSuspense, namespace, slotScopeIds, optimized);
				break;
			default: if (shapeFlag & 1) processElement(n1, n2, container, anchor, parentComponent, parentSuspense, namespace, slotScopeIds, optimized);
			else if (shapeFlag & 6) processComponent(n1, n2, container, anchor, parentComponent, parentSuspense, namespace, slotScopeIds, optimized);
			else if (shapeFlag & 64) type.process(n1, n2, container, anchor, parentComponent, parentSuspense, namespace, slotScopeIds, optimized, internals);
			else if (shapeFlag & 128) type.process(n1, n2, container, anchor, parentComponent, parentSuspense, namespace, slotScopeIds, optimized, internals);
		}
		if (ref != null && parentComponent) setRef(ref, n1 && n1.ref, parentSuspense, n2 || n1, !n2);
		else if (ref == null && n1 && n1.ref != null) setRef(n1.ref, null, parentSuspense, n1, true);
	};
	const processText = (n1, n2, container, anchor) => {
		if (n1 == null) hostInsert(n2.el = hostCreateText(n2.children), container, anchor);
		else {
			const el = n2.el = n1.el;
			if (n2.children !== n1.children) hostSetText(el, n2.children);
		}
	};
	const processCommentNode = (n1, n2, container, anchor) => {
		if (n1 == null) hostInsert(n2.el = hostCreateComment(n2.children || ""), container, anchor);
		else n2.el = n1.el;
	};
	const mountStaticNode = (n2, container, anchor, namespace) => {
		[n2.el, n2.anchor] = hostInsertStaticContent(n2.children, container, anchor, namespace, n2.el, n2.anchor);
	};
	const moveStaticNode = ({ el, anchor }, container, nextSibling) => {
		let next;
		while (el && el !== anchor) {
			next = hostNextSibling(el);
			hostInsert(el, container, nextSibling);
			el = next;
		}
		hostInsert(anchor, container, nextSibling);
	};
	const removeStaticNode = ({ el, anchor }) => {
		let next;
		while (el && el !== anchor) {
			next = hostNextSibling(el);
			hostRemove(el);
			el = next;
		}
		hostRemove(anchor);
	};
	const processElement = (n1, n2, container, anchor, parentComponent, parentSuspense, namespace, slotScopeIds, optimized) => {
		if (n2.type === "svg") namespace = "svg";
		else if (n2.type === "math") namespace = "mathml";
		if (n1 == null) mountElement(n2, container, anchor, parentComponent, parentSuspense, namespace, slotScopeIds, optimized);
		else {
			const customElement = n1.el && n1.el._isVueCE ? n1.el : null;
			try {
				if (customElement) customElement._beginPatch();
				patchElement(n1, n2, parentComponent, parentSuspense, namespace, slotScopeIds, optimized);
			} finally {
				if (customElement) customElement._endPatch();
			}
		}
	};
	const mountElement = (vnode, container, anchor, parentComponent, parentSuspense, namespace, slotScopeIds, optimized) => {
		let el;
		let vnodeHook;
		const { props, shapeFlag, transition, dirs } = vnode;
		el = vnode.el = hostCreateElement(vnode.type, namespace, props && props.is, props);
		if (shapeFlag & 8) hostSetElementText(el, vnode.children);
		else if (shapeFlag & 16) mountChildren(vnode.children, el, null, parentComponent, parentSuspense, resolveChildrenNamespace(vnode, namespace), slotScopeIds, optimized);
		if (dirs) invokeDirectiveHook(vnode, null, parentComponent, "created");
		setScopeId(el, vnode, vnode.scopeId, slotScopeIds, parentComponent);
		if (props) {
			for (const key in props) if (key !== "value" && !isReservedProp(key)) hostPatchProp(el, key, null, props[key], namespace, parentComponent);
			if ("value" in props) hostPatchProp(el, "value", null, props.value, namespace);
			if (vnodeHook = props.onVnodeBeforeMount) invokeVNodeHook(vnodeHook, parentComponent, vnode);
		}
		if (dirs) invokeDirectiveHook(vnode, null, parentComponent, "beforeMount");
		const needCallTransitionHooks = needTransition(parentSuspense, transition);
		if (needCallTransitionHooks) transition.beforeEnter(el);
		else if (transition && !transition.persisted) el[deferredEnterKey] = true;
		hostInsert(el, container, anchor);
		if ((vnodeHook = props && props.onVnodeMounted) || needCallTransitionHooks || dirs) queuePostRenderEffect(() => {
			vnodeHook && invokeVNodeHook(vnodeHook, parentComponent, vnode);
			needCallTransitionHooks && transition.enter(el);
			dirs && invokeDirectiveHook(vnode, null, parentComponent, "mounted");
		}, parentSuspense);
	};
	const setScopeId = (el, vnode, scopeId, slotScopeIds, parentComponent) => {
		if (scopeId) hostSetScopeId(el, scopeId);
		if (slotScopeIds) for (let i = 0; i < slotScopeIds.length; i++) hostSetScopeId(el, slotScopeIds[i]);
		if (parentComponent) {
			let subTree = parentComponent.subTree;
			if (vnode === subTree || isSuspense(subTree.type) && (subTree.ssContent === vnode || subTree.ssFallback === vnode)) {
				const parentVNode = parentComponent.vnode;
				setScopeId(el, parentVNode, parentVNode.scopeId, parentVNode.slotScopeIds, parentComponent.parent);
			}
		}
	};
	const mountChildren = (children, container, anchor, parentComponent, parentSuspense, namespace, slotScopeIds, optimized, start = 0) => {
		for (let i = start; i < children.length; i++) {
			const child = children[i] = optimized ? cloneIfMounted(children[i]) : normalizeVNode(children[i]);
			patch(null, child, container, anchor, parentComponent, parentSuspense, namespace, slotScopeIds, optimized);
		}
	};
	const patchElement = (n1, n2, parentComponent, parentSuspense, namespace, slotScopeIds, optimized) => {
		const el = n2.el = n1.el;
		let { patchFlag, dynamicChildren, dirs } = n2;
		patchFlag |= n1.patchFlag & 16;
		const oldProps = n1.props || EMPTY_OBJ;
		const newProps = n2.props || EMPTY_OBJ;
		let vnodeHook;
		parentComponent && toggleRecurse(parentComponent, false);
		if (vnodeHook = newProps.onVnodeBeforeUpdate) invokeVNodeHook(vnodeHook, parentComponent, n2, n1);
		if (dirs) invokeDirectiveHook(n2, n1, parentComponent, "beforeUpdate");
		parentComponent && toggleRecurse(parentComponent, true);
		if (dynamicChildren && (!n1.dynamicChildren || n1.dynamicChildren.length !== dynamicChildren.length)) {
			patchFlag = 0;
			optimized = false;
			dynamicChildren = null;
		}
		if (oldProps.innerHTML && newProps.innerHTML == null || oldProps.textContent && newProps.textContent == null) hostSetElementText(el, "");
		if (dynamicChildren) patchBlockChildren(n1.dynamicChildren, dynamicChildren, el, parentComponent, parentSuspense, resolveChildrenNamespace(n2, namespace), slotScopeIds);
		else if (!optimized) patchChildren(n1, n2, el, null, parentComponent, parentSuspense, resolveChildrenNamespace(n2, namespace), slotScopeIds, false);
		if (patchFlag > 0) {
			if (patchFlag & 16) patchProps(el, oldProps, newProps, parentComponent, namespace);
			else {
				if (patchFlag & 2) {
					if (oldProps.class !== newProps.class) hostPatchProp(el, "class", null, newProps.class, namespace);
				}
				if (patchFlag & 4) hostPatchProp(el, "style", oldProps.style, newProps.style, namespace);
				if (patchFlag & 8) {
					const propsToUpdate = n2.dynamicProps;
					for (let i = 0; i < propsToUpdate.length; i++) {
						const key = propsToUpdate[i];
						const prev = oldProps[key];
						const next = newProps[key];
						if (next !== prev || key === "value") hostPatchProp(el, key, prev, next, namespace, parentComponent);
					}
				}
			}
			if (patchFlag & 1) {
				if (n1.children !== n2.children) hostSetElementText(el, n2.children);
			}
		} else if (!optimized && dynamicChildren == null) patchProps(el, oldProps, newProps, parentComponent, namespace);
		if ((vnodeHook = newProps.onVnodeUpdated) || dirs) queuePostRenderEffect(() => {
			vnodeHook && invokeVNodeHook(vnodeHook, parentComponent, n2, n1);
			dirs && invokeDirectiveHook(n2, n1, parentComponent, "updated");
		}, parentSuspense);
	};
	const patchBlockChildren = (oldChildren, newChildren, fallbackContainer, parentComponent, parentSuspense, namespace, slotScopeIds) => {
		for (let i = 0; i < newChildren.length; i++) {
			const oldVNode = oldChildren[i];
			const newVNode = newChildren[i];
			const oldEl = oldVNode.el || resolveAsyncComponentPlaceholder(oldVNode);
			const container = oldEl && (oldVNode.type === Fragment || !isSameVNodeType(oldVNode, newVNode) || oldVNode.shapeFlag & 198) ? hostParentNode(oldEl) : fallbackContainer;
			patch(oldVNode, newVNode, container, null, parentComponent, parentSuspense, namespace, slotScopeIds, true);
		}
	};
	const patchProps = (el, oldProps, newProps, parentComponent, namespace) => {
		if (oldProps !== newProps) {
			if (oldProps !== EMPTY_OBJ) {
				for (const key in oldProps) if (!isReservedProp(key) && !(key in newProps)) hostPatchProp(el, key, oldProps[key], null, namespace, parentComponent);
			}
			for (const key in newProps) {
				if (isReservedProp(key)) continue;
				const next = newProps[key];
				const prev = oldProps[key];
				if (next !== prev && key !== "value") hostPatchProp(el, key, prev, next, namespace, parentComponent);
			}
			if ("value" in newProps) hostPatchProp(el, "value", oldProps.value, newProps.value, namespace);
		}
	};
	const processFragment = (n1, n2, container, anchor, parentComponent, parentSuspense, namespace, slotScopeIds, optimized) => {
		const fragmentStartAnchor = n2.el = n1 ? n1.el : hostCreateText("");
		const fragmentEndAnchor = n2.anchor = n1 ? n1.anchor : hostCreateText("");
		let { patchFlag, dynamicChildren, slotScopeIds: fragmentSlotScopeIds } = n2;
		if (fragmentSlotScopeIds) slotScopeIds = slotScopeIds ? slotScopeIds.concat(fragmentSlotScopeIds) : fragmentSlotScopeIds;
		if (n1 == null) {
			hostInsert(fragmentStartAnchor, container, anchor);
			hostInsert(fragmentEndAnchor, container, anchor);
			mountChildren(n2.children || [], container, fragmentEndAnchor, parentComponent, parentSuspense, namespace, slotScopeIds, optimized);
		} else if (patchFlag > 0 && patchFlag & 64 && dynamicChildren && n1.dynamicChildren && n1.dynamicChildren.length === dynamicChildren.length) {
			patchBlockChildren(n1.dynamicChildren, dynamicChildren, container, parentComponent, parentSuspense, namespace, slotScopeIds);
			if (n2.key != null || parentComponent && n2 === parentComponent.subTree) traverseStaticChildren(n1, n2, true);
		} else patchChildren(n1, n2, container, fragmentEndAnchor, parentComponent, parentSuspense, namespace, slotScopeIds, optimized);
	};
	const processComponent = (n1, n2, container, anchor, parentComponent, parentSuspense, namespace, slotScopeIds, optimized) => {
		n2.slotScopeIds = slotScopeIds;
		if (n1 == null) {
			if (n2.shapeFlag & 512) parentComponent.ctx.activate(n2, container, anchor, namespace, optimized);
			else mountComponent(n2, container, anchor, parentComponent, parentSuspense, namespace, optimized);
		} else updateComponent(n1, n2, optimized);
	};
	const mountComponent = (initialVNode, container, anchor, parentComponent, parentSuspense, namespace, optimized) => {
		const instance = initialVNode.component = createComponentInstance(initialVNode, parentComponent, parentSuspense);
		if (isKeepAlive(initialVNode)) instance.ctx.renderer = internals;
		setupComponent(instance, false, optimized);
		if (instance.asyncDep) {
			parentSuspense && parentSuspense.registerDep(instance, setupRenderEffect, optimized, namespace);
			if (!initialVNode.el) {
				const placeholder = instance.subTree = createVNode(Comment);
				processCommentNode(null, placeholder, container, anchor);
				initialVNode.placeholder = placeholder.el;
			}
		} else setupRenderEffect(instance, initialVNode, container, anchor, parentSuspense, namespace, optimized);
	};
	const updateComponent = (n1, n2, optimized) => {
		const instance = n2.component = n1.component;
		if (shouldUpdateComponent(n1, n2, optimized)) {
			if (instance.asyncDep && !instance.asyncResolved) {
				n2.el = n1.el;
				n2.placeholder = n1.placeholder;
				updateComponentPreRender(instance, n2, optimized);
				return;
			} else {
				instance.next = n2;
				instance.update();
			}
		} else {
			n2.el = n1.el;
			n2.placeholder = n1.placeholder;
			instance.vnode = n2;
		}
	};
	const setupRenderEffect = (instance, initialVNode, container, anchor, parentSuspense, namespace, optimized) => {
		const componentUpdateFn = () => {
			if (!instance.isMounted) {
				let vnodeHook;
				const { el, props } = initialVNode;
				const { bm, m, parent, root, type } = instance;
				const isAsyncWrapperVNode = isAsyncWrapper(initialVNode);
				toggleRecurse(instance, false);
				if (bm) invokeArrayFns(bm);
				if (!isAsyncWrapperVNode && (vnodeHook = props && props.onVnodeBeforeMount)) invokeVNodeHook(vnodeHook, parent, initialVNode);
				toggleRecurse(instance, true);
				if (el && hydrateNode) {
					const hydrateSubTree = () => {
						instance.subTree = renderComponentRoot(instance);
						hydrateNode(el, instance.subTree, instance, parentSuspense, null);
					};
					if (isAsyncWrapperVNode && type.__asyncHydrate) type.__asyncHydrate(el, instance, hydrateSubTree);
					else hydrateSubTree();
				} else {
					if (root.ce && root.ce._hasShadowRoot()) root.ce._injectChildStyle(type, instance.parent ? instance.parent.type : void 0);
					const subTree = instance.subTree = renderComponentRoot(instance);
					patch(null, subTree, container, anchor, instance, parentSuspense, namespace);
					initialVNode.el = subTree.el;
				}
				if (m) queuePostRenderEffect(m, parentSuspense);
				if (!isAsyncWrapperVNode && (vnodeHook = props && props.onVnodeMounted)) {
					const scopedInitialVNode = initialVNode;
					queuePostRenderEffect(() => invokeVNodeHook(vnodeHook, parent, scopedInitialVNode), parentSuspense);
				}
				if (initialVNode.shapeFlag & 256 || parent && isAsyncWrapper(parent.vnode) && parent.vnode.shapeFlag & 256) instance.a && queuePostRenderEffect(instance.a, parentSuspense);
				instance.isMounted = true;
				initialVNode = container = anchor = null;
			} else {
				let { next, bu, u, parent, vnode } = instance;
				{
					const unresolvedAsyncRoot = locateUnresolvedAsyncRoot(instance);
					if (unresolvedAsyncRoot) {
						if (next) {
							next.el = vnode.el;
							updateComponentPreRender(instance, next, optimized);
						}
						unresolvedAsyncRoot.asyncDep.then(() => {
							const retry = () => {
								if (instance.job.flags & 8) return;
								if (parentSuspense && parentSuspense.pendingBranch) queuePostRenderEffect(retry, parentSuspense);
								else update();
							};
							retry.flags = 48;
							queuePostRenderEffect(retry, parentSuspense);
						});
						return;
					}
				}
				let originNext = next;
				let vnodeHook;
				toggleRecurse(instance, false);
				if (next) {
					next.el = vnode.el;
					updateComponentPreRender(instance, next, optimized);
				} else next = vnode;
				if (bu) invokeArrayFns(bu);
				if (vnodeHook = next.props && next.props.onVnodeBeforeUpdate) invokeVNodeHook(vnodeHook, parent, next, vnode);
				toggleRecurse(instance, true);
				const nextTree = renderComponentRoot(instance);
				const prevTree = instance.subTree;
				instance.subTree = nextTree;
				patch(prevTree, nextTree, hostParentNode(prevTree.el || resolveAsyncComponentPlaceholder(prevTree)), getNextHostNode(prevTree), instance, parentSuspense, namespace);
				next.el = nextTree.el;
				if (originNext === null) updateHOCHostEl(instance, nextTree.el);
				if (u) queuePostRenderEffect(u, parentSuspense);
				if (vnodeHook = next.props && next.props.onVnodeUpdated) queuePostRenderEffect(() => invokeVNodeHook(vnodeHook, parent, next, vnode), parentSuspense);
			}
		};
		instance.scope.on();
		const effect = instance.effect = new ReactiveEffect(componentUpdateFn);
		instance.scope.off();
		const update = instance.update = effect.run.bind(effect);
		const job = instance.job = effect.runIfDirty.bind(effect);
		job.i = instance;
		job.id = instance.uid;
		effect.scheduler = () => queueJob(job);
		toggleRecurse(instance, true);
		update();
	};
	const updateComponentPreRender = (instance, nextVNode, optimized) => {
		nextVNode.component = instance;
		const prevProps = instance.vnode.props;
		instance.vnode = nextVNode;
		instance.next = null;
		updateProps(instance, nextVNode.props, prevProps, optimized);
		updateSlots(instance, nextVNode.children, optimized);
		pauseTracking();
		flushPreFlushCbs(instance);
		resetTracking();
	};
	const patchChildren = (n1, n2, container, anchor, parentComponent, parentSuspense, namespace, slotScopeIds, optimized = false) => {
		const c1 = n1 && n1.children;
		const prevShapeFlag = n1 ? n1.shapeFlag : 0;
		const c2 = n2.children;
		const { patchFlag, shapeFlag } = n2;
		if (patchFlag > 0) {
			if (patchFlag & 128) {
				patchKeyedChildren(c1, c2, container, anchor, parentComponent, parentSuspense, namespace, slotScopeIds, optimized);
				return;
			} else if (patchFlag & 256) {
				patchUnkeyedChildren(c1, c2, container, anchor, parentComponent, parentSuspense, namespace, slotScopeIds, optimized);
				return;
			}
		}
		if (shapeFlag & 8) {
			if (prevShapeFlag & 16) unmountChildren(c1, parentComponent, parentSuspense);
			if (c2 !== c1) hostSetElementText(container, c2);
		} else if (prevShapeFlag & 16) {
			if (shapeFlag & 16) patchKeyedChildren(c1, c2, container, anchor, parentComponent, parentSuspense, namespace, slotScopeIds, optimized);
			else unmountChildren(c1, parentComponent, parentSuspense, true);
		} else {
			if (prevShapeFlag & 8) hostSetElementText(container, "");
			if (shapeFlag & 16) mountChildren(c2, container, anchor, parentComponent, parentSuspense, namespace, slotScopeIds, optimized);
		}
	};
	const patchUnkeyedChildren = (c1, c2, container, anchor, parentComponent, parentSuspense, namespace, slotScopeIds, optimized) => {
		c1 = c1 || EMPTY_ARR;
		c2 = c2 || EMPTY_ARR;
		const oldLength = c1.length;
		const newLength = c2.length;
		const commonLength = Math.min(oldLength, newLength);
		let i = 0;
		for (; i < commonLength; i++) {
			const nextChild = c2[i] = optimized ? cloneIfMounted(c2[i]) : normalizeVNode(c2[i]);
			patch(c1[i], nextChild, container, null, parentComponent, parentSuspense, namespace, slotScopeIds, optimized);
		}
		if (oldLength > newLength) unmountChildren(c1, parentComponent, parentSuspense, true, false, commonLength);
		else mountChildren(c2, container, anchor, parentComponent, parentSuspense, namespace, slotScopeIds, optimized, commonLength);
	};
	const patchKeyedChildren = (c1, c2, container, parentAnchor, parentComponent, parentSuspense, namespace, slotScopeIds, optimized) => {
		let i = 0;
		const l2 = c2.length;
		let e1 = c1.length - 1;
		let e2 = l2 - 1;
		while (i <= e1 && i <= e2) {
			const n1 = c1[i];
			const n2 = c2[i] = optimized ? cloneIfMounted(c2[i]) : normalizeVNode(c2[i]);
			if (isSameVNodeType(n1, n2)) patch(n1, n2, container, null, parentComponent, parentSuspense, namespace, slotScopeIds, optimized);
			else break;
			i++;
		}
		while (i <= e1 && i <= e2) {
			const n1 = c1[e1];
			const n2 = c2[e2] = optimized ? cloneIfMounted(c2[e2]) : normalizeVNode(c2[e2]);
			if (isSameVNodeType(n1, n2)) patch(n1, n2, container, null, parentComponent, parentSuspense, namespace, slotScopeIds, optimized);
			else break;
			e1--;
			e2--;
		}
		if (i > e1) {
			if (i <= e2) {
				const nextPos = e2 + 1;
				const anchor = nextPos < l2 ? c2[nextPos].el : parentAnchor;
				while (i <= e2) {
					patch(null, c2[i] = optimized ? cloneIfMounted(c2[i]) : normalizeVNode(c2[i]), container, anchor, parentComponent, parentSuspense, namespace, slotScopeIds, optimized);
					i++;
				}
			}
		} else if (i > e2) while (i <= e1) {
			unmount(c1[i], parentComponent, parentSuspense, true);
			i++;
		}
		else {
			const s1 = i;
			const s2 = i;
			const keyToNewIndexMap = /* @__PURE__ */ new Map();
			for (i = s2; i <= e2; i++) {
				const nextChild = c2[i] = optimized ? cloneIfMounted(c2[i]) : normalizeVNode(c2[i]);
				if (nextChild.key != null) keyToNewIndexMap.set(nextChild.key, i);
			}
			let j;
			let patched = 0;
			const toBePatched = e2 - s2 + 1;
			let moved = false;
			let maxNewIndexSoFar = 0;
			const newIndexToOldIndexMap = new Array(toBePatched);
			for (i = 0; i < toBePatched; i++) newIndexToOldIndexMap[i] = 0;
			for (i = s1; i <= e1; i++) {
				const prevChild = c1[i];
				if (patched >= toBePatched) {
					unmount(prevChild, parentComponent, parentSuspense, true);
					continue;
				}
				let newIndex;
				if (prevChild.key != null) newIndex = keyToNewIndexMap.get(prevChild.key);
				else for (j = s2; j <= e2; j++) if (newIndexToOldIndexMap[j - s2] === 0 && isSameVNodeType(prevChild, c2[j])) {
					newIndex = j;
					break;
				}
				if (newIndex === void 0) unmount(prevChild, parentComponent, parentSuspense, true);
				else {
					newIndexToOldIndexMap[newIndex - s2] = i + 1;
					if (newIndex >= maxNewIndexSoFar) maxNewIndexSoFar = newIndex;
					else moved = true;
					patch(prevChild, c2[newIndex], container, null, parentComponent, parentSuspense, namespace, slotScopeIds, optimized);
					patched++;
				}
			}
			const increasingNewIndexSequence = moved ? getSequence(newIndexToOldIndexMap) : EMPTY_ARR;
			j = increasingNewIndexSequence.length - 1;
			for (i = toBePatched - 1; i >= 0; i--) {
				const nextIndex = s2 + i;
				const nextChild = c2[nextIndex];
				const anchorVNode = c2[nextIndex + 1];
				const anchor = nextIndex + 1 < l2 ? anchorVNode.el || resolveAsyncComponentPlaceholder(anchorVNode) : parentAnchor;
				if (newIndexToOldIndexMap[i] === 0) patch(null, nextChild, container, anchor, parentComponent, parentSuspense, namespace, slotScopeIds, optimized);
				else if (moved) {
					if (j < 0 || i !== increasingNewIndexSequence[j]) move(nextChild, container, anchor, 2);
					else j--;
				}
			}
		}
	};
	const move = (vnode, container, anchor, moveType, parentSuspense = null) => {
		const { el, type, transition, children, shapeFlag } = vnode;
		if (shapeFlag & 6) {
			move(vnode.component.subTree, container, anchor, moveType);
			return;
		}
		if (shapeFlag & 128) {
			vnode.suspense.move(container, anchor, moveType);
			return;
		}
		if (shapeFlag & 64) {
			type.move(vnode, container, anchor, internals);
			return;
		}
		if (type === Fragment) {
			hostInsert(el, container, anchor);
			for (let i = 0; i < children.length; i++) move(children[i], container, anchor, moveType);
			hostInsert(vnode.anchor, container, anchor);
			return;
		}
		if (type === Static) {
			moveStaticNode(vnode, container, anchor);
			return;
		}
		if (moveType !== 2 && shapeFlag & 1 && transition) {
			if (moveType === 0) {
				if (transition.persisted && !el[leaveCbKey]) hostInsert(el, container, anchor);
				else {
					transition.beforeEnter(el);
					hostInsert(el, container, anchor);
					queuePostRenderEffect(() => transition.enter(el), parentSuspense);
				}
			} else {
				const { leave, delayLeave, afterLeave } = transition;
				const remove2 = () => {
					if (vnode.ctx.isUnmounted) hostRemove(el);
					else hostInsert(el, container, anchor);
				};
				const performLeave = () => {
					const wasLeaving = el._isLeaving || !!el[leaveCbKey];
					if (el._isLeaving) el[leaveCbKey](true);
					if (transition.persisted && !wasLeaving) remove2();
					else leave(el, () => {
						remove2();
						afterLeave && afterLeave();
					});
				};
				if (delayLeave) delayLeave(el, remove2, performLeave);
				else performLeave();
			}
		} else hostInsert(el, container, anchor);
	};
	const unmount = (vnode, parentComponent, parentSuspense, doRemove = false, optimized = false) => {
		const { type, props, ref, children, dynamicChildren, shapeFlag, patchFlag, dirs, cacheIndex, memo } = vnode;
		if (patchFlag === -2 || dynamicChildren && dynamicChildren.hasOnce) optimized = false;
		if (ref != null) {
			pauseTracking();
			setRef(ref, null, parentSuspense, vnode, true);
			resetTracking();
		}
		if (cacheIndex != null && (!vnode.ctx || vnode.ctx === parentComponent)) parentComponent.renderCache[cacheIndex] = void 0;
		if (shapeFlag & 256 && parentComponent.ctx.deactivate(vnode)) return;
		const shouldInvokeDirs = shapeFlag & 1 && dirs;
		const shouldInvokeVnodeHook = !isAsyncWrapper(vnode);
		let vnodeHook;
		if (shouldInvokeVnodeHook && (vnodeHook = props && props.onVnodeBeforeUnmount)) invokeVNodeHook(vnodeHook, parentComponent, vnode);
		if (shapeFlag & 6) unmountComponent(vnode.component, parentSuspense, doRemove);
		else {
			if (shapeFlag & 128) {
				vnode.suspense.unmount(parentSuspense, doRemove);
				return;
			}
			if (shouldInvokeDirs) invokeDirectiveHook(vnode, null, parentComponent, "beforeUnmount");
			if (shapeFlag & 64) vnode.type.remove(vnode, parentComponent, parentSuspense, internals, doRemove);
			else if (dynamicChildren && !dynamicChildren.hasOnce && (type !== Fragment || patchFlag > 0 && patchFlag & 64)) unmountChildren(dynamicChildren, parentComponent, parentSuspense, false, true);
			else if (type === Fragment && patchFlag & 384 || !optimized && shapeFlag & 16) unmountChildren(children, parentComponent, parentSuspense);
			if (doRemove) remove(vnode);
		}
		const shouldInvalidateMemo = memo != null && cacheIndex == null;
		if (shouldInvokeVnodeHook && (vnodeHook = props && props.onVnodeUnmounted) || shouldInvokeDirs || shouldInvalidateMemo) queuePostRenderEffect(() => {
			vnodeHook && invokeVNodeHook(vnodeHook, parentComponent, vnode);
			shouldInvokeDirs && invokeDirectiveHook(vnode, null, parentComponent, "unmounted");
			if (shouldInvalidateMemo) vnode.el = null;
		}, parentSuspense);
	};
	const remove = (vnode) => {
		const { type, el, anchor, transition } = vnode;
		const isFragment = type === Fragment;
		if (isFragment && !transition) {
			removeFragment(el, anchor);
			return;
		}
		if (type === Static) {
			removeStaticNode(vnode);
			if (transition && !transition.persisted && transition.afterLeave) transition.afterLeave();
			return;
		}
		const leavingNode = isFragment ? getTransitionRoot(vnode) : vnode;
		const performRemove = () => {
			if (isFragment) {
				if (hostParentNode(el)) removeFragment(el, anchor);
			} else hostRemove(el);
			if (transition && !transition.persisted && transition.afterLeave) transition.afterLeave();
		};
		if (leavingNode && leavingNode.shapeFlag & 1 && transition && !transition.persisted) {
			const { leave, delayLeave } = transition;
			const leavingEl = leavingNode.el;
			const performLeave = () => leave(leavingEl, performRemove);
			if (delayLeave) delayLeave(leavingEl, performRemove, performLeave);
			else performLeave();
		} else performRemove();
	};
	const removeFragment = (cur, end) => {
		let next;
		while (cur !== end) {
			next = hostNextSibling(cur);
			hostRemove(cur);
			cur = next;
		}
		hostRemove(end);
	};
	const unmountComponent = (instance, parentSuspense, doRemove) => {
		const { bum, scope, job, subTree, um, m, a } = instance;
		invalidateMount(m);
		invalidateMount(a);
		if (bum) invokeArrayFns(bum);
		scope.stop();
		if (job) {
			job.flags |= 8;
			unmount(subTree, instance, parentSuspense, doRemove);
		} else if (subTree) {
			subTree.transition = instance.vnode.transition;
			unmount(subTree, instance, parentSuspense, doRemove);
		}
		if (um) queuePostRenderEffect(um, parentSuspense);
		const markUnmounted = () => {
			instance.isUnmounted = true;
		};
		markUnmounted.flags = 16;
		queuePostRenderEffect(markUnmounted, parentSuspense);
	};
	const unmountChildren = (children, parentComponent, parentSuspense, doRemove = false, optimized = false, start = 0) => {
		for (let i = start; i < children.length; i++) unmount(children[i], parentComponent, parentSuspense, doRemove, optimized);
	};
	const getNextHostNode = (vnode) => {
		if (vnode.shapeFlag & 6) return getNextHostNode(vnode.component.subTree);
		if (vnode.shapeFlag & 128) return vnode.suspense.next();
		const el = hostNextSibling(vnode.anchor || vnode.el);
		const teleportEnd = el && el[TeleportEndKey];
		return teleportEnd ? hostNextSibling(teleportEnd) : el;
	};
	const render = (vnode, container, namespace) => {
		flushOnAppMount(() => {
			if (vnode == null) {
				if (container._vnode) unmount(container._vnode, null, null, true);
			} else patch(container._vnode || null, vnode, container, null, null, null, namespace);
			container._vnode = vnode;
		}, vnode && container._vnode ? void 0 : vnode && vnode.component ? vnode.component.uid : getNextUid());
	};
	const internals = {
		p: patch,
		um: unmount,
		m: move,
		r: remove,
		mt: mountComponent,
		mc: mountChildren,
		pc: patchChildren,
		pbc: patchBlockChildren,
		n: getNextHostNode,
		o: options
	};
	let hydrate;
	let hydrateNode;
	if (createHydrationFns) [hydrate, hydrateNode] = createHydrationFns(internals);
	return {
		render,
		hydrate,
		createApp: createAppAPI(render, hydrate)
	};
}
function resolveChildrenNamespace({ type, props }, currentNamespace) {
	return currentNamespace === "svg" && type === "foreignObject" || currentNamespace === "mathml" && type === "annotation-xml" && props && props.encoding && props.encoding.includes("html") ? void 0 : currentNamespace;
}
function toggleRecurse({ effect, job }, allowed) {
	if (allowed) {
		effect.flags |= 32;
		job.flags |= 4;
	} else {
		effect.flags &= -33;
		job.flags &= -5;
	}
}
function needTransition(parentSuspense, transition) {
	return (!parentSuspense || parentSuspense && !parentSuspense.pendingBranch) && transition && !transition.persisted;
}
function traverseStaticChildren(n1, n2, shallow = false) {
	const ch1 = n1.children;
	const ch2 = n2.children;
	if (isArray(ch1) && isArray(ch2)) for (let i = 0; i < ch1.length; i++) {
		const c1 = ch1[i];
		let c2 = ch2[i];
		if (c2.shapeFlag & 1 && !c2.dynamicChildren) {
			if (c2.patchFlag <= 0 || c2.patchFlag === 32) {
				c2 = ch2[i] = cloneIfMounted(ch2[i]);
				c2.el = c1.el;
			}
			if (!shallow && c2.patchFlag !== -2) traverseStaticChildren(c1, c2);
		}
		if (c2.type === Text) {
			if (c2.patchFlag === -1) c2 = ch2[i] = cloneIfMounted(c2);
			c2.el = c1.el;
		}
		if (c2.type === Static) {
			c2 = ch2[i] = cloneIfMounted(c2);
			c2.el = c1.el;
			c2.anchor = c1.anchor;
		}
		if (c2.type === Comment && !c2.el) c2.el = c1.el;
	}
}
function getSequence(arr) {
	const p = arr.slice();
	const result = [0];
	let i, j, u, v, c;
	const len = arr.length;
	for (i = 0; i < len; i++) {
		const arrI = arr[i];
		if (arrI !== 0) {
			j = result[result.length - 1];
			if (arr[j] < arrI) {
				p[i] = j;
				result.push(i);
				continue;
			}
			u = 0;
			v = result.length - 1;
			while (u < v) {
				c = u + v >> 1;
				if (arr[result[c]] < arrI) u = c + 1;
				else v = c;
			}
			if (arrI < arr[result[u]]) {
				if (u > 0) p[i] = result[u - 1];
				result[u] = i;
			}
		}
	}
	u = result.length;
	v = result[u - 1];
	while (u-- > 0) {
		result[u] = v;
		v = p[v];
	}
	return result;
}
function locateUnresolvedAsyncRoot(instance) {
	const subComponent = instance.subTree.component;
	if (subComponent) {
		if (subComponent.asyncDep && !subComponent.asyncResolved) return subComponent;
		else return locateUnresolvedAsyncRoot(subComponent);
	}
}
function invalidateMount(hooks) {
	if (hooks) for (let i = 0; i < hooks.length; i++) hooks[i].flags |= 8;
}
function resolveAsyncComponentPlaceholder(anchorVnode) {
	if (anchorVnode.placeholder) return anchorVnode.placeholder;
	const instance = anchorVnode.component;
	if (instance) return resolveAsyncComponentPlaceholder(instance.subTree);
	const suspense = anchorVnode.suspense;
	if (suspense && suspense.activeBranch) return resolveAsyncComponentPlaceholder(suspense.activeBranch);
	return null;
}
var isSuspense = (type) => type.__isSuspense;
var deferredEnterKey = /* @__PURE__ */ Symbol("_deferredEnter");
function queueEffectWithSuspense(fn, suspense) {
	if (suspense && suspense.pendingBranch) {
		if (isArray(fn)) suspense.effects.push(...fn);
		else suspense.effects.push(fn);
	} else queuePostFlushCb(fn);
}
var Fragment = /* @__PURE__ */ Symbol.for("v-fgt");
var Text = /* @__PURE__ */ Symbol.for("v-txt");
var Comment = /* @__PURE__ */ Symbol.for("v-cmt");
var Static = /* @__PURE__ */ Symbol.for("v-stc");
var blockStack = [];
var currentBlock = null;
function openBlock(disableTracking = false) {
	blockStack.push(currentBlock = disableTracking ? null : []);
}
function closeBlock() {
	blockStack.pop();
	currentBlock = blockStack[blockStack.length - 1] || null;
}
var isBlockTreeEnabled = 1;
function setBlockTracking(value, inVOnce = false) {
	isBlockTreeEnabled += value;
	if (value < 0 && currentBlock && inVOnce) currentBlock.hasOnce = true;
}
function setupBlock(vnode) {
	vnode.dynamicChildren = isBlockTreeEnabled > 0 ? currentBlock || EMPTY_ARR : null;
	closeBlock();
	if (isBlockTreeEnabled > 0 && currentBlock) currentBlock.push(vnode);
	return vnode;
}
function createElementBlock(type, props, children, patchFlag, dynamicProps, shapeFlag) {
	return setupBlock(createBaseVNode(type, props, children, patchFlag, dynamicProps, shapeFlag, true));
}
function createBlock(type, props, children, patchFlag, dynamicProps) {
	return setupBlock(createVNode(type, props, children, patchFlag, dynamicProps, true));
}
function isVNode(value) {
	return value ? value.__v_isVNode === true : false;
}
function isSameVNodeType(n1, n2) {
	return n1.type === n2.type && n1.key === n2.key;
}
var normalizeKey = ({ key }) => key != null ? key : null;
var normalizeRef = ({ ref, ref_key, ref_for }) => {
	if (typeof ref === "number") ref = "" + ref;
	return ref != null ? isString(ref) || /* @__PURE__ */ isRef(ref) || isFunction(ref) ? {
		i: currentRenderingInstance,
		r: ref,
		k: ref_key,
		f: !!ref_for
	} : ref : null;
};
function createBaseVNode(type, props = null, children = null, patchFlag = 0, dynamicProps = null, shapeFlag = type === Fragment ? 0 : 1, isBlockNode = false, needFullChildrenNormalization = false) {
	const vnode = {
		__v_isVNode: true,
		__v_skip: true,
		type,
		props,
		key: props && normalizeKey(props),
		ref: props && normalizeRef(props),
		scopeId: currentScopeId,
		slotScopeIds: null,
		children,
		component: null,
		suspense: null,
		ssContent: null,
		ssFallback: null,
		dirs: null,
		transition: null,
		el: null,
		anchor: null,
		target: null,
		targetStart: null,
		targetAnchor: null,
		staticCount: 0,
		shapeFlag,
		patchFlag,
		dynamicProps,
		dynamicChildren: null,
		appContext: null,
		ctx: currentRenderingInstance
	};
	if (needFullChildrenNormalization) {
		normalizeChildren(vnode, children);
		if (shapeFlag & 128) type.normalize(vnode);
	} else if (children) vnode.shapeFlag |= isString(children) ? 8 : 16;
	if (isBlockTreeEnabled > 0 && !isBlockNode && currentBlock && (vnode.patchFlag > 0 || shapeFlag & 6) && vnode.patchFlag !== 32) currentBlock.push(vnode);
	return vnode;
}
var createVNode = _createVNode;
function _createVNode(type, props = null, children = null, patchFlag = 0, dynamicProps = null, isBlockNode = false) {
	if (!type || type === NULL_DYNAMIC_COMPONENT) type = Comment;
	if (isVNode(type)) {
		const cloned = cloneVNode(type, props, true);
		if (children) normalizeChildren(cloned, children);
		if (isBlockTreeEnabled > 0 && !isBlockNode && currentBlock) {
			const index = cloned.shapeFlag & 6 ? currentBlock.indexOf(type) : -1;
			if (index > -1) currentBlock[index] = cloned;
			else currentBlock.push(cloned);
		}
		cloned.patchFlag = -2;
		return cloned;
	}
	if (isClassComponent(type)) type = type.__vccOpts;
	if (props) {
		props = guardReactiveProps(props);
		let { class: klass, style } = props;
		if (klass && !isString(klass)) props.class = normalizeClass(klass);
		if (isObject(style)) {
			if (/* @__PURE__ */ isProxy(style) && !isArray(style)) style = extend({}, style);
			props.style = normalizeStyle(style);
		}
	}
	const shapeFlag = isString(type) ? 1 : isSuspense(type) ? 128 : isTeleport(type) ? 64 : isObject(type) ? 4 : isFunction(type) ? 2 : 0;
	return createBaseVNode(type, props, children, patchFlag, dynamicProps, shapeFlag, isBlockNode, true);
}
function guardReactiveProps(props) {
	if (!props) return null;
	if (/* @__PURE__ */ isProxy(props)) return extend({}, props);
	return isInternalObject(props) ? extend({}, props[rawAttrsKey] || props) : props;
}
function cloneVNode(vnode, extraProps, mergeRef = false, cloneTransition = false) {
	const { props, ref, patchFlag, children, transition } = vnode;
	const mergedProps = extraProps ? mergeProps(props || {}, extraProps) : props;
	const cloned = {
		__v_isVNode: true,
		__v_skip: true,
		type: vnode.type,
		props: mergedProps,
		key: mergedProps && normalizeKey(mergedProps),
		ref: extraProps && extraProps.ref ? mergeRef && ref ? isArray(ref) ? ref.concat(normalizeRef(extraProps)) : [ref, normalizeRef(extraProps)] : normalizeRef(extraProps) : ref,
		scopeId: vnode.scopeId,
		slotScopeIds: vnode.slotScopeIds,
		children,
		target: vnode.target,
		targetStart: vnode.targetStart,
		targetAnchor: vnode.targetAnchor,
		staticCount: vnode.staticCount,
		shapeFlag: vnode.shapeFlag,
		patchFlag: extraProps && vnode.type !== Fragment ? patchFlag === -1 ? 16 : patchFlag | 16 : patchFlag,
		dynamicProps: vnode.dynamicProps,
		dynamicChildren: vnode.dynamicChildren,
		appContext: vnode.appContext,
		dirs: vnode.dirs,
		transition,
		component: vnode.component,
		suspense: vnode.suspense,
		ssContent: vnode.ssContent && cloneVNode(vnode.ssContent),
		ssFallback: vnode.ssFallback && cloneVNode(vnode.ssFallback),
		placeholder: vnode.placeholder,
		el: vnode.el,
		anchor: vnode.anchor,
		ctx: vnode.ctx,
		ce: vnode.ce,
		cacheIndex: vnode.cacheIndex
	};
	if (transition && cloneTransition) setTransitionHooks(cloned, transition.clone(cloned));
	return cloned;
}
function createTextVNode(text = " ", flag = 0) {
	return createVNode(Text, null, text, flag);
}
function createStaticVNode(content, numberOfNodes) {
	const vnode = createVNode(Static, null, content);
	vnode.staticCount = numberOfNodes;
	return vnode;
}
function createCommentVNode(text = "", asBlock = false) {
	return asBlock ? (openBlock(), createBlock(Comment, null, text)) : createVNode(Comment, null, text);
}
function normalizeVNode(child) {
	if (child == null || typeof child === "boolean") return createVNode(Comment);
	else if (isArray(child)) return createVNode(Fragment, null, child.slice());
	else if (isVNode(child)) return cloneIfMounted(child);
	else return createVNode(Text, null, String(child));
}
function cloneIfMounted(child) {
	return child.el === null && child.patchFlag !== -1 || child.memo ? child : cloneVNode(child);
}
function normalizeChildren(vnode, children) {
	let type = 0;
	const { shapeFlag } = vnode;
	if (children == null) children = null;
	else if (isArray(children)) type = 16;
	else if (typeof children === "object") {
		if (shapeFlag & 65) {
			const slot = children.default;
			if (slot) {
				slot._c && (slot._d = false);
				normalizeChildren(vnode, slot());
				slot._c && (slot._d = true);
			}
			return;
		} else {
			type = 32;
			const slotFlag = children._;
			if (!slotFlag && !isInternalObject(children)) children._ctx = currentRenderingInstance;
			else if (slotFlag === 3 && currentRenderingInstance) {
				if (currentRenderingInstance.slots._ === 1) children._ = 1;
				else {
					children._ = 2;
					vnode.patchFlag |= 1024;
				}
			}
		}
	} else if (isFunction(children)) {
		if (shapeFlag & 65) {
			normalizeChildren(vnode, { default: children });
			return;
		}
		children = {
			default: children,
			_ctx: currentRenderingInstance
		};
		type = 32;
	} else {
		children = String(children);
		if (shapeFlag & 64) {
			type = 16;
			children = [createTextVNode(children)];
		} else type = 8;
	}
	vnode.children = children;
	vnode.shapeFlag |= type;
}
function mergeProps(...args) {
	const ret = {};
	for (let i = 0; i < args.length; i++) {
		const toMerge = args[i];
		for (const key in toMerge) if (key === "class") {
			if (ret.class !== toMerge.class) ret.class = normalizeClass([ret.class, toMerge.class]);
		} else if (key === "style") ret.style = normalizeStyle([ret.style, toMerge.style]);
		else if (isOn(key)) {
			const existing = ret[key];
			const incoming = toMerge[key];
			if (incoming && existing !== incoming && !(isArray(existing) && existing.includes(incoming))) ret[key] = existing ? [].concat(existing, incoming) : incoming;
			else if (incoming == null && existing == null && !isModelListener(key)) ret[key] = incoming;
		} else if (key !== "") ret[key] = toMerge[key];
	}
	return ret;
}
function invokeVNodeHook(hook, instance, vnode, prevVNode = null) {
	callWithAsyncErrorHandling(hook, instance, 7, [vnode, prevVNode]);
}
var emptyAppContext = /* @__PURE__ */ createAppContext();
var uid = 0;
function getNextUid() {
	return uid;
}
function createComponentInstance(vnode, parent, suspense) {
	const type = vnode.type;
	const appContext = (parent ? parent.appContext : vnode.appContext) || emptyAppContext;
	const instance = {
		uid: uid++,
		vnode,
		type,
		parent,
		appContext,
		root: null,
		next: null,
		subTree: null,
		effect: null,
		update: null,
		job: null,
		scope: new EffectScope(true),
		render: null,
		proxy: null,
		exposed: null,
		exposeProxy: null,
		withProxy: null,
		provides: parent ? parent.provides : Object.create(appContext.provides),
		ids: parent ? parent.ids : [
			"",
			0,
			0
		],
		accessCache: null,
		renderCache: [],
		components: null,
		directives: null,
		propsOptions: normalizePropsOptions(type, appContext),
		emitsOptions: normalizeEmitsOptions(type, appContext),
		emit: null,
		emitted: null,
		propsDefaults: EMPTY_OBJ,
		inheritAttrs: type.inheritAttrs,
		ctx: EMPTY_OBJ,
		data: EMPTY_OBJ,
		props: EMPTY_OBJ,
		attrs: EMPTY_OBJ,
		slots: EMPTY_OBJ,
		refs: EMPTY_OBJ,
		setupState: EMPTY_OBJ,
		setupContext: null,
		suspense,
		suspenseId: suspense ? suspense.pendingId : 0,
		asyncDep: null,
		asyncResolved: false,
		isMounted: false,
		isUnmounted: false,
		isDeactivated: false,
		bc: null,
		c: null,
		bm: null,
		m: null,
		bu: null,
		u: null,
		um: null,
		bum: null,
		da: null,
		a: null,
		rtg: null,
		rtc: null,
		ec: null,
		sp: null
	};
	instance.ctx = { _: instance };
	instance.root = parent ? parent.root : instance;
	instance.emit = emit.bind(null, instance);
	if (vnode.ce) vnode.ce(instance);
	return instance;
}
var currentInstance = null;
var getCurrentInstance = () => currentInstance || currentRenderingInstance;
var internalSetCurrentInstance;
var setInSSRSetupState;
{
	const g = getGlobalThis();
	const registerGlobalSetter = (key, setter) => {
		let setters;
		if (!(setters = g[key])) setters = g[key] = [];
		setters.push(setter);
		return (v) => {
			if (setters.length > 1) setters.forEach((set) => set(v));
			else setters[0](v);
		};
	};
	internalSetCurrentInstance = registerGlobalSetter(`__VUE_INSTANCE_SETTERS__`, (v) => currentInstance = v);
	setInSSRSetupState = registerGlobalSetter(`__VUE_SSR_SETTERS__`, (v) => isInSSRComponentSetup = v);
}
var setCurrentInstance = (instance) => {
	const prev = currentInstance;
	internalSetCurrentInstance(instance);
	instance.scope.on();
	return () => {
		instance.scope.off();
		internalSetCurrentInstance(prev);
	};
};
var unsetCurrentInstance = () => {
	currentInstance && currentInstance.scope.off();
	internalSetCurrentInstance(null);
};
function isStatefulComponent(instance) {
	return instance.vnode.shapeFlag & 4;
}
var isInSSRComponentSetup = false;
function setupComponent(instance, isSSR = false, optimized = false) {
	isSSR && setInSSRSetupState(isSSR);
	const { props, children } = instance.vnode;
	const isStateful = isStatefulComponent(instance);
	initProps(instance, props, isStateful, isSSR);
	initSlots(instance, children, optimized || isSSR);
	const setupResult = isStateful ? setupStatefulComponent(instance, isSSR) : void 0;
	isSSR && setInSSRSetupState(false);
	return setupResult;
}
function setupStatefulComponent(instance, isSSR) {
	const Component = instance.type;
	instance.accessCache = /* @__PURE__ */ Object.create(null);
	instance.proxy = new Proxy(instance.ctx, PublicInstanceProxyHandlers);
	const { setup } = Component;
	if (setup) {
		pauseTracking();
		const setupContext = instance.setupContext = setup.length > 1 ? createSetupContext(instance) : null;
		const reset = setCurrentInstance(instance);
		const setupResult = callWithErrorHandling(setup, instance, 0, [instance.props, setupContext]);
		const isAsyncSetup = isPromise(setupResult);
		resetTracking();
		reset();
		if ((isAsyncSetup || instance.sp) && !isAsyncWrapper(instance)) markAsyncBoundary(instance);
		if (isAsyncSetup) {
			setupResult.then(unsetCurrentInstance, unsetCurrentInstance);
			if (isSSR) return setupResult.then((resolvedResult) => {
				setInSSRSetupState(true);
				try {
					handleSetupResult(instance, resolvedResult, isSSR);
				} finally {
					setInSSRSetupState(false);
				}
			}).catch((e) => {
				handleError(e, instance, 0, void 0, true);
				instance.ssrRender = (_, push) => push("<!---->");
			});
			else instance.asyncDep = setupResult;
		} else handleSetupResult(instance, setupResult, isSSR);
	} else finishComponentSetup(instance, isSSR);
}
function handleSetupResult(instance, setupResult, isSSR) {
	if (isFunction(setupResult)) {
		if (instance.type.__ssrInlineRender) instance.ssrRender = setupResult;
		else instance.render = setupResult;
	} else if (isObject(setupResult)) instance.setupState = proxyRefs(setupResult);
	finishComponentSetup(instance, isSSR);
}
function finishComponentSetup(instance, isSSR, skipOptions) {
	const Component = instance.type;
	if (!instance.render) instance.render = Component.render || NOOP;
	{
		const reset = setCurrentInstance(instance);
		pauseTracking();
		try {
			applyOptions(instance);
		} finally {
			resetTracking();
			reset();
		}
	}
}
var rawAttrsKey = /* @__PURE__ */ Symbol();
var attrsProxyHandlers = { get(target, key) {
	track(target, "get", "");
	return key === rawAttrsKey ? target : target[key];
} };
function createSetupContext(instance) {
	const expose = (exposed) => {
		instance.exposed = exposed || {};
	};
	return {
		attrs: new Proxy(instance.attrs, attrsProxyHandlers),
		slots: instance.slots,
		emit: instance.emit,
		expose
	};
}
function getComponentPublicInstance(instance) {
	if (instance.exposed) return instance.exposeProxy || (instance.exposeProxy = new Proxy(proxyRefs(markRaw(instance.exposed)), {
		get(target, key) {
			if (key in target) return target[key];
			else if (key in publicPropertiesMap) return publicPropertiesMap[key](instance);
		},
		has(target, key) {
			return key in target || key in publicPropertiesMap;
		}
	}));
	else return instance.proxy;
}
function isClassComponent(value) {
	return isFunction(value) && "__vccOpts" in value;
}
var computed = (getterOrOptions, debugOptions) => {
	return /* @__PURE__ */ computed$1(getterOrOptions, debugOptions, isInSSRComponentSetup);
};
var version = "3.5.48";
// node_modules/@vue/runtime-dom/dist/runtime-dom.esm-bundler.js
/**
* @vue/runtime-dom v3.5.48
* (c) 2018-present Yuxi (Evan) You and Vue contributors
* @license MIT
**/
var policy = void 0;
var tt = typeof window !== "undefined" && window.trustedTypes;
if (tt) try {
	policy = /* @__PURE__ */ tt.createPolicy("vue", { createHTML: (val) => val });
} catch (e) {}
var unsafeToTrustedHTML = policy ? (val) => policy.createHTML(val) : (val) => val;
var svgNS = "http://www.w3.org/2000/svg";
var mathmlNS = "http://www.w3.org/1998/Math/MathML";
var doc = typeof document !== "undefined" ? document : null;
var templateContainer = doc && /* @__PURE__ */ doc.createElement("template");
var nodeOps = {
	insert: (child, parent, anchor) => {
		parent.insertBefore(child, anchor || null);
	},
	remove: (child) => {
		const parent = child.parentNode;
		if (parent) parent.removeChild(child);
	},
	createElement: (tag, namespace, is, props) => {
		const el = namespace === "svg" ? doc.createElementNS(svgNS, tag) : namespace === "mathml" ? doc.createElementNS(mathmlNS, tag) : is ? doc.createElement(tag, { is }) : doc.createElement(tag);
		if (tag === "select" && props && props.multiple != null) el.setAttribute("multiple", props.multiple);
		return el;
	},
	createText: (text) => doc.createTextNode(text),
	createComment: (text) => doc.createComment(text),
	setText: (node, text) => {
		node.nodeValue = text;
	},
	setElementText: (el, text) => {
		el.textContent = text;
	},
	parentNode: (node) => node.parentNode,
	nextSibling: (node) => node.nextSibling,
	querySelector: (selector) => doc.querySelector(selector),
	setScopeId(el, id) {
		el.setAttribute(id, "");
	},
	insertStaticContent(content, parent, anchor, namespace, start, end) {
		const before = anchor ? anchor.previousSibling : parent.lastChild;
		if (start && (start === end || start.nextSibling)) while (true) {
			parent.insertBefore(start.cloneNode(true), anchor);
			if (start === end || !(start = start.nextSibling)) break;
		}
		else {
			templateContainer.innerHTML = unsafeToTrustedHTML(namespace === "svg" ? `<svg>${content}</svg>` : namespace === "mathml" ? `<math>${content}</math>` : content);
			const template = templateContainer.content;
			if (namespace === "svg" || namespace === "mathml") {
				const wrapper = template.firstChild;
				while (wrapper.firstChild) template.appendChild(wrapper.firstChild);
				template.removeChild(wrapper);
			}
			parent.insertBefore(template, anchor);
		}
		return [before ? before.nextSibling : parent.firstChild, anchor ? anchor.previousSibling : parent.lastChild];
	}
};
var vtcKey = /* @__PURE__ */ Symbol("_vtc");
function patchClass(el, value, isSVG) {
	const transitionClasses = el[vtcKey];
	if (transitionClasses) value = (value ? [value, ...transitionClasses] : [...transitionClasses]).join(" ");
	if (value == null) el.removeAttribute("class");
	else if (isSVG) el.setAttribute("class", value);
	else el.className = value;
}
var vShowOriginalDisplay = /* @__PURE__ */ Symbol("_vod");
var vShowHidden = /* @__PURE__ */ Symbol("_vsh");
var vShow = {
	name: "show",
	beforeMount(el, { value }, vnode) {
		el[vShowOriginalDisplay] = resolveOriginalDisplay(el, vnode);
		const { transition } = vnode;
		if (transition && value) transition.beforeEnter(el);
		else setDisplay(el, value);
	},
	mounted(el, { value }, { transition }) {
		if (transition && value) transition.enter(el);
	},
	updated(el, { value, oldValue }, { transition }) {
		if (!value === !oldValue) return;
		if (transition) {
			if (value) {
				transition.beforeEnter(el);
				setDisplay(el, true);
				transition.enter(el);
			} else transition.leave(el, () => {
				setDisplay(el, false);
			});
		} else setDisplay(el, value);
	},
	beforeUnmount(el, { value }) {
		setDisplay(el, value);
	}
};
function setDisplay(el, value) {
	el.style.display = value ? el[vShowOriginalDisplay] : "none";
	el[vShowHidden] = !value;
}
var scratch;
function resolveOriginalDisplay(el, { props }) {
	let display = el.style.display;
	const style = props && props.style;
	if (display === "none" && style) {
		patchStyle(scratch || (scratch = document.createElement("div")), null, style);
		display = scratch.style.display;
		scratch.style.cssText = "";
	}
	return display === "none" ? "" : display;
}
var CSS_VAR_TEXT = /* @__PURE__ */ Symbol("");
var displayRE = /(?:^|;)\s*display\s*:/;
function patchStyle(el, prev, next) {
	const style = el.style;
	const isCssString = isString(next);
	let hasControlledDisplay = false;
	if (next && !isCssString) {
		if (prev) {
			if (!isString(prev)) {
				for (const key in prev) if (next[key] == null) setStyle(style, key, "");
			} else for (const prevStyle of prev.split(";")) {
				const key = prevStyle.slice(0, prevStyle.indexOf(":")).trim();
				if (next[key] == null) setStyle(style, key, "");
			}
		}
		for (const key in next) {
			if (key === "display") hasControlledDisplay = true;
			const value = next[key];
			if (value != null) {
				if (!shouldPreserveTextareaResizeStyle(el, key, !isString(prev) && prev ? prev[key] : void 0, value)) setStyle(style, key, value);
			} else setStyle(style, key, "");
		}
	} else if (isCssString) {
		if (prev !== next) {
			const cssVarText = style[CSS_VAR_TEXT];
			if (cssVarText) next += ";" + cssVarText;
			style.cssText = next;
			hasControlledDisplay = displayRE.test(next);
		}
	} else if (prev) el.removeAttribute("style");
	if (vShowOriginalDisplay in el) {
		if (!isCssString || prev !== next) el[vShowOriginalDisplay] = hasControlledDisplay ? style.display : "";
		if (el[vShowHidden]) style.display = "none";
	}
}
var importantRE = /\s*!important$/;
function setStyle(style, name, val) {
	if (isArray(val)) val.forEach((v) => setStyle(style, name, v));
	else {
		if (val == null) val = "";
		if (name.startsWith("--")) {
			if (importantRE.test(val)) style.setProperty(name, val.replace(importantRE, ""), "important");
			else style.setProperty(name, val);
		} else {
			const prefixed = autoPrefix(style, name);
			if (importantRE.test(val)) style.setProperty(hyphenate(prefixed), val.replace(importantRE, ""), "important");
			else style[prefixed] = val;
		}
	}
}
var prefixes = [
	"Webkit",
	"Moz",
	"ms"
];
var prefixCache = {};
function autoPrefix(style, rawName) {
	const cached = prefixCache[rawName];
	if (cached) return cached;
	let name = camelize(rawName);
	if (name !== "filter" && name in style) return prefixCache[rawName] = name;
	name = capitalize(name);
	for (let i = 0; i < prefixes.length; i++) {
		const prefixed = prefixes[i] + name;
		if (prefixed in style) return prefixCache[rawName] = prefixed;
	}
	return rawName;
}
function shouldPreserveTextareaResizeStyle(el, key, prev, next) {
	return el.tagName === "TEXTAREA" && (key === "width" || key === "height") && isString(next) && prev === next;
}
var xlinkNS = "http://www.w3.org/1999/xlink";
function patchAttr(el, key, value, isSVG, instance, isBoolean = isSpecialBooleanAttr(key)) {
	if (isSVG && key.startsWith("xlink:")) {
		if (value == null) el.removeAttributeNS(xlinkNS, key.slice(6, key.length));
		else el.setAttributeNS(xlinkNS, key, value);
	} else if (value == null || isBoolean && !includeBooleanAttr(value)) el.removeAttribute(key);
	else el.setAttribute(key, isBoolean ? "" : isSymbol(value) ? String(value) : value);
}
function patchDOMProp(el, key, value, parentComponent, attrName) {
	if (key === "innerHTML" || key === "textContent") {
		if (value != null) el[key] = key === "innerHTML" ? unsafeToTrustedHTML(value) : value;
		return;
	}
	const tag = el.tagName;
	if (key === "value" && tag !== "PROGRESS" && !tag.includes("-")) {
		const oldValue = tag === "OPTION" ? el.getAttribute("value") || "" : el.value;
		const newValue = value == null ? el.type === "checkbox" ? "on" : "" : String(value);
		if (oldValue !== newValue || !("_value" in el)) el.value = newValue;
		if (value == null) el.removeAttribute(key);
		el._value = value;
		return;
	}
	let needRemove = false;
	if (value === "" || value == null) {
		const type = typeof el[key];
		if (type === "boolean") value = includeBooleanAttr(value);
		else if (value == null && type === "string") {
			value = "";
			needRemove = true;
		} else if (type === "number") {
			value = 0;
			needRemove = true;
		}
	}
	try {
		el[key] = value;
	} catch (e) {}
	needRemove && el.removeAttribute(attrName || key);
}
function addEventListener(el, event, handler, options) {
	el.addEventListener(event, handler, options);
}
function removeEventListener(el, event, handler, options) {
	el.removeEventListener(event, handler, options);
}
var veiKey = /* @__PURE__ */ Symbol("_vei");
function patchEvent(el, rawName, prevValue, nextValue, instance = null) {
	const invokers = el[veiKey] || (el[veiKey] = {});
	const existingInvoker = invokers[rawName];
	if (nextValue && existingInvoker) existingInvoker.value = nextValue;
	else {
		const [name, options] = parseName(rawName);
		if (nextValue) addEventListener(el, name, invokers[rawName] = createInvoker(nextValue, instance), options);
		else if (existingInvoker) {
			removeEventListener(el, name, existingInvoker, options);
			invokers[rawName] = void 0;
		}
	}
}
var optionsModifierRE = /(Once|Passive|Capture)$/;
var optionsModifierEventRE = /^on:?(?:Once|Passive|Capture)$/;
function parseName(name) {
	let options;
	let m;
	while ((m = name.match(optionsModifierRE)) && !optionsModifierEventRE.test(name)) {
		if (!options) options = {};
		name = name.slice(0, name.length - m[1].length);
		options[m[1].toLowerCase()] = true;
	}
	return [name[2] === ":" ? name.slice(3) : hyphenate(name.slice(2)), options];
}
var cachedNow = 0;
var p = /* @__PURE__ */ Promise.resolve();
var getNow = () => cachedNow || (p.then(() => cachedNow = 0), cachedNow = Date.now());
function createInvoker(initialValue, instance) {
	const invoker = (e) => {
		if (!e._vts) e._vts = Date.now();
		else if (e._vts <= invoker.attached) return;
		const value = invoker.value;
		if (isArray(value)) {
			const originalStop = e.stopImmediatePropagation;
			e.stopImmediatePropagation = () => {
				originalStop.call(e);
				e._stopped = true;
			};
			const handlers = value.slice();
			const args = [e];
			for (let i = 0; i < handlers.length; i++) {
				if (e._stopped) break;
				const handler = handlers[i];
				if (handler) callWithAsyncErrorHandling(handler, instance, 5, args);
			}
		} else callWithAsyncErrorHandling(value, instance, 5, [e]);
	};
	invoker.value = initialValue;
	invoker.attached = getNow();
	return invoker;
}
var isNativeOn = (key) => key.charCodeAt(0) === 111 && key.charCodeAt(1) === 110 && key.charCodeAt(2) > 96 && key.charCodeAt(2) < 123;
var patchProp = (el, key, prevValue, nextValue, namespace, parentComponent) => {
	const isSVG = namespace === "svg";
	if (key === "class") patchClass(el, nextValue, isSVG);
	else if (key === "style") patchStyle(el, prevValue, nextValue);
	else if (isOn(key)) {
		if (!isModelListener(key)) patchEvent(el, key, prevValue, nextValue, parentComponent);
	} else if (key[0] === "." ? (key = key.slice(1), true) : key[0] === "^" ? (key = key.slice(1), false) : shouldSetAsProp(el, key, nextValue, isSVG)) {
		patchDOMProp(el, key, nextValue);
		if (!el.tagName.includes("-") && (key === "value" || key === "checked" || key === "selected")) patchAttr(el, key, nextValue, isSVG, parentComponent, key !== "value");
	} else if (el._isVueCE && (shouldSetAsPropForVueCE(el, key) || el._def.__asyncLoader && (/[A-Z]/.test(key) || !isString(nextValue)))) patchDOMProp(el, camelize(key), nextValue, parentComponent, key);
	else {
		if (key === "true-value") el._trueValue = nextValue;
		else if (key === "false-value") el._falseValue = nextValue;
		patchAttr(el, key, nextValue, isSVG);
	}
};
function shouldSetAsProp(el, key, value, isSVG) {
	if (isSVG) {
		if (key === "innerHTML" || key === "textContent") return true;
		if (key in el && isNativeOn(key) && isFunction(value)) return true;
		return false;
	}
	if (key === "spellcheck" || key === "draggable" || key === "translate" || key === "autocorrect") return false;
	if (key === "sandbox" && el.tagName === "IFRAME") return false;
	if (key === "form") return false;
	if (key === "list" && el.tagName === "INPUT") return false;
	if (key === "type" && el.tagName === "TEXTAREA") return false;
	if (key === "width" || key === "height") {
		const tag = el.tagName;
		if (tag === "IMG" || tag === "VIDEO" || tag === "CANVAS" || tag === "SOURCE") return false;
	}
	if (isNativeOn(key) && isString(value)) return false;
	return key in el;
}
function shouldSetAsPropForVueCE(el, key) {
	const props = el._def.props;
	if (!props) return false;
	const camelKey = camelize(key);
	return Array.isArray(props) ? props.some((prop) => camelize(prop) === camelKey) : Object.keys(props).some((prop) => camelize(prop) === camelKey);
}
var getModelAssigner = (vnode) => {
	const fn = vnode.props["onUpdate:modelValue"] || false;
	return isArray(fn) ? (value) => invokeArrayFns(fn, value) : fn;
};
function onCompositionStart(e) {
	e.target.composing = true;
}
function onCompositionEnd(e) {
	const target = e.target;
	if (target.composing) {
		target.composing = false;
		target.dispatchEvent(new Event("input"));
	}
}
var assignKey = /* @__PURE__ */ Symbol("_assign");
var initialValueKey = /* @__PURE__ */ Symbol("_initialValue");
function castValue(value, trim, number) {
	if (trim) value = value.trim();
	if (number) value = looseToNumber(value);
	return value;
}
var vModelText = {
	created(el, { modifiers: { lazy, trim, number } }, vnode) {
		if (el.parentNode) {
			if (el.type === "text") el[initialValueKey] = el.defaultValue.replace(/[\r\n]/g, "");
			else if (el.type === "textarea") el[initialValueKey] = el.defaultValue.replace(/\r\n?/g, "\n");
		}
		el[assignKey] = getModelAssigner(vnode);
		const castToNumber = number || vnode.props && vnode.props.type === "number";
		addEventListener(el, lazy ? "change" : "input", (e) => {
			if (e.target.composing) return;
			el[assignKey](castValue(el.value, trim, castToNumber));
		});
		if (trim || castToNumber) addEventListener(el, "change", () => {
			el.value = castValue(el.value, trim, castToNumber);
		});
		if (!lazy) {
			addEventListener(el, "compositionstart", onCompositionStart);
			addEventListener(el, "compositionend", onCompositionEnd);
			addEventListener(el, "change", onCompositionEnd);
		}
	},
	mounted(el, { value, modifiers: { trim, number } }) {
		const newValue = value == null ? "" : value;
		const initialValue = el[initialValueKey];
		delete el[initialValueKey];
		if (initialValue !== void 0 && (el.type === "text" || el.type === "textarea") && el.value !== initialValue) el[assignKey](castValue(el.value, trim, number));
		else el.value = newValue;
	},
	beforeUpdate(el, { value, oldValue, modifiers: { lazy, trim, number } }, vnode) {
		el[assignKey] = getModelAssigner(vnode);
		if (el.composing) return;
		const elValue = (number || el.type === "number") && !/^0\d/.test(el.value) ? looseToNumber(el.value) : el.value;
		const newValue = value == null ? "" : value;
		if (elValue === newValue) return;
		const rootNode = el.getRootNode();
		if ((rootNode instanceof Document || rootNode instanceof ShadowRoot) && rootNode.activeElement === el && el.type !== "range") {
			if (lazy && value === oldValue) return;
			if (trim && el.value.trim() === newValue) return;
		}
		el.value = newValue;
	}
};
var vModelCheckbox = {
	deep: true,
	created(el, _, vnode) {
		el[assignKey] = getModelAssigner(vnode);
		addEventListener(el, "change", () => {
			const modelValue = el._modelValue;
			const elementValue = getValue(el);
			const checked = el.checked;
			const assign = el[assignKey];
			if (isArray(modelValue)) {
				const index = looseIndexOf(modelValue, elementValue);
				const found = index !== -1;
				if (checked && !found) assign(modelValue.concat(elementValue));
				else if (!checked && found) {
					const filtered = [...modelValue];
					filtered.splice(index, 1);
					assign(filtered);
				}
			} else if (isSet(modelValue)) {
				const cloned = new Set(modelValue);
				if (checked) cloned.add(elementValue);
				else cloned.delete(elementValue);
				assign(cloned);
			} else assign(getCheckboxValue(el, checked));
		});
	},
	mounted: setChecked,
	beforeUpdate(el, binding, vnode) {
		el[assignKey] = getModelAssigner(vnode);
		setChecked(el, binding, vnode);
	}
};
function setChecked(el, { value, oldValue }, vnode) {
	el._modelValue = value;
	let checked;
	if (isArray(value)) checked = looseIndexOf(value, vnode.props.value) > -1;
	else if (isSet(value)) checked = value.has(vnode.props.value);
	else {
		if (value === oldValue) return;
		checked = looseEqual(value, getCheckboxValue(el, true));
	}
	if (el.checked !== checked) el.checked = checked;
}
var vModelSelect = {
	deep: true,
	created(el, { value, modifiers: { number } }, vnode) {
		el._modelValue = value;
		addEventListener(el, "change", () => {
			const selectedVal = Array.prototype.filter.call(el.options, (o) => o.selected).map((o) => number ? looseToNumber(getValue(o)) : getValue(o));
			const multiple = el.multiple;
			const assignedValue = multiple ? isSet(el._modelValue) ? new Set(selectedVal) : selectedVal : selectedVal[0];
			const pending = el._pendingValue = [multiple, multiple ? isArray(assignedValue) ? selectedVal.slice() : selectedVal : assignedValue];
			try {
				el[assignKey](assignedValue);
			} finally {
				nextTick(() => {
					if (el._pendingValue === pending) el._pendingValue = void 0;
				});
			}
		});
		el[assignKey] = getModelAssigner(vnode);
	},
	mounted(el, { value, modifiers: { number } }) {
		setSelected(el, value, number);
	},
	beforeUpdate(el, { value }, vnode) {
		el._modelValue = value;
		el[assignKey] = getModelAssigner(vnode);
	},
	updated(el, { value, modifiers: { number } }) {
		const pending = el._pendingValue;
		el._pendingValue = void 0;
		if (!pending || pending[0] !== el.multiple || !isSameSelectValue(value, pending[1], pending[0])) setSelected(el, value, number);
	}
};
function isSameSelectValue(value, assignedValue, multiple) {
	if (!multiple) return looseEqual(value, assignedValue);
	if (isArray(value)) return looseEqual(value, assignedValue);
	if (isSet(value)) {
		if (value.size !== assignedValue.length) return false;
		for (const item of assignedValue) if (!value.has(item)) return false;
		return true;
	}
	return false;
}
function setSelected(el, value, number = false) {
	const isMultiple = el.multiple;
	const isArrayValue = isArray(value);
	if (isMultiple && !isArrayValue && !isSet(value)) return;
	for (let i = 0, l = el.options.length; i < l; i++) {
		const option = el.options[i];
		const optionValue = getValue(option);
		if (isMultiple) {
			if (isArrayValue) {
				const optionType = typeof optionValue;
				if (optionType === "string" || optionType === "number") option.selected = value.some((v) => String(v) === String(optionValue));
				else option.selected = looseIndexOf(value, optionValue) > -1;
			} else option.selected = value.has(optionValue) || number && typeof optionValue === "string" && value.has(looseToNumber(optionValue));
		} else if (looseEqual(getValue(option), value)) {
			if (el.selectedIndex !== i) el.selectedIndex = i;
			return;
		}
	}
	if (!isMultiple && el.selectedIndex !== -1) el.selectedIndex = -1;
}
function getValue(el) {
	return "_value" in el ? el._value : el.value;
}
function getCheckboxValue(el, checked) {
	const key = checked ? "_trueValue" : "_falseValue";
	return key in el ? el[key] : checked;
}
var systemModifiers = [
	"ctrl",
	"shift",
	"alt",
	"meta"
];
var modifierGuards = {
	stop: (e) => e.stopPropagation(),
	prevent: (e) => e.preventDefault(),
	self: (e) => e.target !== e.currentTarget,
	ctrl: (e) => !e.ctrlKey,
	shift: (e) => !e.shiftKey,
	alt: (e) => !e.altKey,
	meta: (e) => !e.metaKey,
	left: (e) => "button" in e && e.button !== 0,
	middle: (e) => "button" in e && e.button !== 1,
	right: (e) => "button" in e && e.button !== 2,
	exact: (e, modifiers) => systemModifiers.some((m) => e[`${m}Key`] && !modifiers.includes(m))
};
var withModifiers = (fn, modifiers) => {
	if (!fn) return fn;
	const cache = fn._withMods || (fn._withMods = {});
	const cacheKey = modifiers.join(".");
	return cache[cacheKey] || (cache[cacheKey] = ((event, ...args) => {
		for (let i = 0; i < modifiers.length; i++) {
			const guard = modifierGuards[modifiers[i]];
			if (guard && guard(event, modifiers)) return;
		}
		return fn(event, ...args);
	}));
};
var keyNames = {
	esc: "escape",
	space: " ",
	up: "arrow-up",
	left: "arrow-left",
	right: "arrow-right",
	down: "arrow-down",
	delete: "backspace"
};
var withKeys = (fn, modifiers) => {
	const cache = fn._withKeys || (fn._withKeys = {});
	const cacheKey = modifiers.join(".");
	const cached = cache[cacheKey];
	if (cached) return cached;
	const hasButtonModifier = modifiers.some((m) => m === "left" || m === "right");
	return cache[cacheKey] = ((event) => {
		if (!("key" in event)) {
			if (hasButtonModifier) return fn(event);
			return;
		}
		const eventKey = hyphenate(event.key);
		if (modifiers.some((k) => k === eventKey || keyNames[k] === eventKey)) return fn(event);
	});
};
var rendererOptions = /* @__PURE__ */ extend({ patchProp }, nodeOps);
var renderer;
function ensureRenderer() {
	return renderer || (renderer = createRenderer(rendererOptions));
}
var createApp = ((...args) => {
	const app = ensureRenderer().createApp(...args);
	const { mount } = app;
	app.mount = (containerOrSelector) => {
		const container = normalizeContainer(containerOrSelector);
		if (!container) return;
		const component = app._component;
		if (!isFunction(component) && !component.render && !component.template) component.template = container.innerHTML;
		if (container.nodeType === 1) container.textContent = "";
		const proxy = mount(container, false, resolveRootNamespace(container));
		if (container instanceof Element) {
			container.removeAttribute("v-cloak");
			container.setAttribute("data-v-app", "");
		}
		return proxy;
	};
	return app;
});
function resolveRootNamespace(container) {
	if (container instanceof SVGElement) return "svg";
	if (typeof MathMLElement === "function" && container instanceof MathMLElement) return "mathml";
}
function normalizeContainer(container) {
	if (isString(container)) return document.querySelector(container);
	return container;
}
// \0plugin-vue:export-helper
var _plugin_vue_export_helper_default = (sfc, props) => {
	const target = sfc.__vccOpts || sfc;
	for (const [key, val] of props) target[key] = val;
	return target;
};
// src/components/BatchPanel.vue
var _hoisted_1$3 = {
	class: "panel",
	id: "batchPanel"
};
var _hoisted_2$3 = { class: "section-head" };
var _hoisted_3$2 = {
	key: 0,
	class: "badge"
};
var _hoisted_4$2 = {
	key: 0,
	class: "batch-error",
	role: "alert"
};
var _hoisted_5$2 = { class: "batch-grid" };
var _hoisted_6$2 = { class: "batch-strategies" };
var _hoisted_7$2 = ["value"];
var _hoisted_8$2 = { class: "field" };
var _hoisted_9$2 = { class: "field" };
var _hoisted_10$2 = { class: "batch-actions" };
var _hoisted_11$2 = ["disabled"];
var _hoisted_12$2 = {
	key: 0,
	class: "muted"
};
var _hoisted_13$2 = {
	key: 0,
	class: "muted"
};
var _hoisted_14$2 = { class: "batch-progress" };
var _hoisted_15$2 = { class: "progress-label" };
var _hoisted_16$2 = { class: "progress-track" };
var _hoisted_17$2 = {
	key: 0,
	class: "last-run"
};
var _hoisted_18$2 = {
	key: 1,
	class: "batch-error"
};
var _hoisted_19$2 = {
	key: 2,
	class: "batch-actions"
};
var _hoisted_20$2 = ["href"];
var _hoisted_21$2 = ["href"];
var _hoisted_22$2 = {
	key: 3,
	class: "muted"
};
var _hoisted_23$2 = {
	key: 1,
	class: "batch-empty"
};
var _hoisted_24$2 = {
	key: 1,
	class: "batch-results"
};
var _hoisted_25$2 = { class: "batch-table-wrap" };
var _hoisted_26$2 = { class: "batch-table" };
var BatchPanel_default = /*#__PURE__*/ _plugin_vue_export_helper_default({
	__name: "BatchPanel",
	setup(__props) {
		const config = /* @__PURE__ */ ref(null);
		const availableStrategies = /* @__PURE__ */ ref([
			"S0",
			"S1",
			"S2",
			"S3"
		]);
		const selectedStrategies = /* @__PURE__ */ ref([
			"S0",
			"S1",
			"S2",
			"S3"
		]);
		const seedText = /* @__PURE__ */ ref("101, 102");
		const epsText = /* @__PURE__ */ ref("0.1");
		const job = /* @__PURE__ */ ref(null);
		const busy = /* @__PURE__ */ ref(false);
		const error = /* @__PURE__ */ ref("");
		let pollTimer = null;
		const STATUS_LABELS = {
			queued: "排队中",
			running: "运行中",
			done: "完成",
			failed: "失败"
		};
		const statusLabel = (s) => STATUS_LABELS[s] || s || "—";
		const running = computed(() => ["queued", "running"].includes(job.value?.status));
		const progressPct = computed(() => {
			if (!job.value || !job.value.total) return 0;
			return Math.min(100, Math.round(job.value.completed / job.value.total * 100));
		});
		const lastRunLine = computed(() => {
			const r = job.value?.last_run;
			if (!r) return "";
			const m = r.metrics || {};
			const k1 = m.K1_on_time_rate == null ? "—" : pct(m.K1_on_time_rate, 1);
			const p95 = m.K2_p95_delivery_s == null ? "—" : Number(m.K2_p95_delivery_s).toFixed(1) + "s";
			return `最近完成：${r.strategy} · 种子 ${r.seed} · ε ${r.epsilon} · K1 ${k1} · P95 ${p95}`;
		});
		const parsedSpecCount = computed(() => {
			const seeds = seedText.value.split(/[\s,]+/).filter(Boolean);
			const eps = epsText.value.split(/[\s,]+/).filter(Boolean);
			return selectedStrategies.value.length * seeds.length * eps.length;
		});
		const pct = (v, d = 1) => v === null || v === void 0 ? "—" : (Number(v) * 100).toFixed(d) + "%";
		function metricText(row, metric, percent = false) {
			const m = row?.metrics?.[metric];
			if (!m || m.mean === null || m.mean === void 0) return "—";
			const mean = Number(m.mean);
			const ci = m.ci95_half === null || m.ci95_half === void 0 ? null : Number(m.ci95_half);
			if (percent) return `${(mean * 100).toFixed(2)}%${ci === null ? "" : ` ± ${(ci * 100).toFixed(2)}pp`}`;
			return `${mean.toFixed(1)}${ci === null ? "" : ` ± ${ci.toFixed(1)}`}`;
		}
		async function request(path, options = {}) {
			const response = await fetch(path, options);
			const data = await response.json().catch(() => ({}));
			if (!response.ok) throw new Error(data.detail || "HTTP " + response.status);
			return data;
		}
		function stopPoll() {
			if (pollTimer) {
				clearTimeout(pollTimer);
				pollTimer = null;
			}
		}
		function schedulePoll(jobId) {
			stopPoll();
			pollTimer = setTimeout(async () => {
				try {
					const data = await request(`/api/batch/jobs/${jobId}`);
					job.value = data;
					if (["queued", "running"].includes(data.status)) schedulePoll(jobId);
				} catch (e) {
					error.value = e.message;
				}
			}, 800);
		}
		function parseSeeds() {
			const values = seedText.value.split(/[\s,]+/).filter(Boolean).map(Number);
			if (!values.length || values.some((v) => !Number.isInteger(v))) throw new Error("种子必须是非空整数列表");
			return values;
		}
		function parseEpsilons() {
			const values = epsText.value.split(/[\s,]+/).filter(Boolean).map(Number);
			if (!values.length || values.some((v) => !Number.isFinite(v) || v < 0)) throw new Error("ε 必须是非空、非负数值列表");
			return values;
		}
		async function start() {
			error.value = "";
			stopPoll();
			try {
				if (!selectedStrategies.value.length) throw new Error("至少选择一个策略");
				const strategies = [...selectedStrategies.value];
				const seeds = parseSeeds();
				const epsilons = parseEpsilons();
				busy.value = true;
				const data = await request("/api/batch/jobs", {
					method: "POST",
					headers: { "Content-Type": "application/json" },
					body: JSON.stringify({
						strategies,
						seeds,
						epsilons
					})
				});
				job.value = data;
				if (["queued", "running"].includes(data.status)) schedulePoll(data.job_id);
			} catch (e) {
				error.value = e.message;
			} finally {
				busy.value = false;
			}
		}
		async function resumeLatest() {
			try {
				const jobs = await request("/api/batch/jobs");
				if (!Array.isArray(jobs) || !jobs.length) return;
				const latest = await request(`/api/batch/jobs/${jobs[0].job_id}`);
				job.value = latest;
				if (latest.spec) {
					selectedStrategies.value = latest.spec.strategies.filter((s) => availableStrategies.value.includes(s));
					seedText.value = latest.spec.seeds.join(", ");
					epsText.value = latest.spec.epsilons.join(", ");
				}
				if (["queued", "running"].includes(latest.status)) schedulePoll(latest.job_id);
			} catch {}
		}
		onMounted(async () => {
			try {
				const cfg = await request("/api/config");
				config.value = cfg;
				if (Array.isArray(cfg.strategies) && cfg.strategies.length) {
					availableStrategies.value = cfg.strategies;
					selectedStrategies.value = [...cfg.strategies];
				}
				if (Array.isArray(cfg.seeds) && cfg.seeds.length) seedText.value = cfg.seeds.join(", ");
				if (Array.isArray(cfg.epsilons) && cfg.epsilons.length) epsText.value = cfg.epsilons.join(", ");
			} catch (e) {
				error.value = "读取当前配置失败：" + e.message;
			}
			await resumeLatest();
		});
		onBeforeUnmount(stopPoll);
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock("section", _hoisted_1$3, [
				createBaseVNode("div", _hoisted_2$3, [_cache[3] || (_cache[3] = createBaseVNode("h2", null, [createBaseVNode("span", { class: "stepnum teal" }, "7"), createTextVNode("批量实验：多种子 / ε 扫描")], -1)), config.value ? (openBlock(), createElementBlock("span", _hoisted_3$2, "当前配置：" + toDisplayString(config.value.name) + " · " + toDisplayString(config.value.scenario.network_size) + "×" + toDisplayString(config.value.scenario.network_size) + " 路网", 1)) : createCommentVNode("", true)]),
				_cache[10] || (_cache[10] = createBaseVNode("p", { class: "lead" }, "后台线程按 seed → ε → 策略批量运行；页面自动轮询进度。任务只保存在当前服务进程内，重启服务后丢失；大规模长任务仍可用命令行归档。", -1)),
				error.value ? (openBlock(), createElementBlock("div", _hoisted_4$2, toDisplayString(error.value), 1)) : createCommentVNode("", true),
				createBaseVNode("div", _hoisted_5$2, [createBaseVNode("form", {
					class: "batch-form",
					onSubmit: withModifiers(start, ["prevent"])
				}, [
					_cache[6] || (_cache[6] = createBaseVNode("h3", null, "运行参数", -1)),
					createBaseVNode("div", _hoisted_6$2, [(openBlock(true), createElementBlock(Fragment, null, renderList(availableStrategies.value, (s) => {
						return openBlock(), createElementBlock("label", {
							key: s,
							class: "check"
						}, [withDirectives(createBaseVNode("input", {
							"onUpdate:modelValue": _cache[0] || (_cache[0] = ($event) => selectedStrategies.value = $event),
							type: "checkbox",
							value: s
						}, null, 8, _hoisted_7$2), [[vModelCheckbox, selectedStrategies.value]]), createTextVNode(" " + toDisplayString(s), 1)]);
					}), 128))]),
					createBaseVNode("label", _hoisted_8$2, [_cache[4] || (_cache[4] = createTextVNode("种子（逗号/空格分隔）", -1)), withDirectives(createBaseVNode("input", {
						"onUpdate:modelValue": _cache[1] || (_cache[1] = ($event) => seedText.value = $event),
						placeholder: "101, 102"
					}, null, 512), [[
						vModelText,
						seedText.value,
						void 0,
						{ trim: true }
					]])]),
					createBaseVNode("label", _hoisted_9$2, [_cache[5] || (_cache[5] = createTextVNode("ε（逗号/空格分隔）", -1)), withDirectives(createBaseVNode("input", {
						"onUpdate:modelValue": _cache[2] || (_cache[2] = ($event) => epsText.value = $event),
						placeholder: "0.1, 0.2"
					}, null, 512), [[
						vModelText,
						epsText.value,
						void 0,
						{ trim: true }
					]])]),
					createBaseVNode("div", _hoisted_10$2, [createBaseVNode("button", {
						class: "btn-primary",
						type: "submit",
						disabled: busy.value || running.value
					}, "开始批量实验", 8, _hoisted_11$2), job.value ? (openBlock(), createElementBlock("span", _hoisted_12$2, "任务 " + toDisplayString(job.value.job_id), 1)) : createCommentVNode("", true)]),
					config.value ? (openBlock(), createElementBlock("p", _hoisted_13$2, "默认提交量：" + toDisplayString(parsedSpecCount.value) + " 次（" + toDisplayString(selectedStrategies.value.length) + " 策略 × 种子 × ε）；上限 " + toDisplayString(job.value?.max_runs || 200) + " 次。", 1)) : createCommentVNode("", true)
				], 32), createBaseVNode("div", _hoisted_14$2, [_cache[7] || (_cache[7] = createBaseVNode("h3", null, "运行进度", -1)), job.value ? (openBlock(), createElementBlock(Fragment, { key: 0 }, [
					createBaseVNode("div", _hoisted_15$2, [createBaseVNode("b", null, toDisplayString(statusLabel(job.value.status)), 1), createBaseVNode("span", null, toDisplayString(job.value.completed) + " / " + toDisplayString(job.value.total), 1)]),
					createBaseVNode("div", _hoisted_16$2, [createBaseVNode("div", {
						class: "progress-fill",
						style: normalizeStyle({ width: progressPct.value + "%" })
					}, null, 4)]),
					lastRunLine.value ? (openBlock(), createElementBlock("div", _hoisted_17$2, toDisplayString(lastRunLine.value), 1)) : createCommentVNode("", true),
					job.value.error ? (openBlock(), createElementBlock("div", _hoisted_18$2, toDisplayString(job.value.error), 1)) : createCommentVNode("", true),
					job.value.status === "done" ? (openBlock(), createElementBlock("div", _hoisted_19$2, [createBaseVNode("a", {
						class: "btn-small",
						href: `/api/batch/jobs/${job.value.job_id}/export.json`,
						download: ""
					}, "下载完整 JSON", 8, _hoisted_20$2), createBaseVNode("a", {
						class: "btn-small",
						href: `/api/batch/jobs/${job.value.job_id}/export.csv`,
						download: ""
					}, "下载汇总 CSV", 8, _hoisted_21$2)])) : createCommentVNode("", true),
					job.value.status === "done" && job.value.results ? (openBlock(), createElementBlock("p", _hoisted_22$2, " 总耗时约 " + toDisplayString(Number(job.value.results.total_wall_time_s || 0).toFixed(1)) + " 秒；当前为 " + toDisplayString(job.value.spec.strategies.join("/")) + "，seeds " + toDisplayString(job.value.spec.seeds.join(", ")) + "，ε " + toDisplayString(job.value.spec.epsilons.join(", ")) + "。 ", 1)) : createCommentVNode("", true)
				], 64)) : (openBlock(), createElementBlock("div", _hoisted_23$2, "提交后这里显示进度；完成后在下方显示汇总表。"))])]),
				job.value && job.value.status === "done" && job.value.results ? (openBlock(), createElementBlock("div", _hoisted_24$2, [_cache[9] || (_cache[9] = createBaseVNode("h3", null, "结果汇总（均值 ± 95% CI）", -1)), createBaseVNode("div", _hoisted_25$2, [createBaseVNode("table", _hoisted_26$2, [_cache[8] || (_cache[8] = createBaseVNode("thead", null, [createBaseVNode("tr", null, [
					createBaseVNode("th", null, "ε"),
					createBaseVNode("th", null, "策略"),
					createBaseVNode("th", null, "n"),
					createBaseVNode("th", null, "K1 准时率"),
					createBaseVNode("th", null, "P95 送达(s)"),
					createBaseVNode("th", null, "K3 等餐(s)"),
					createBaseVNode("th", null, "K4 空驶率")
				])], -1)), createBaseVNode("tbody", null, [(openBlock(true), createElementBlock(Fragment, null, renderList(job.value.results.summary_table, (row) => {
					return openBlock(), createElementBlock("tr", { key: `${row.epsilon}|${row.strategy}` }, [
						createBaseVNode("td", null, toDisplayString(row.epsilon), 1),
						createBaseVNode("td", null, toDisplayString(row.strategy), 1),
						createBaseVNode("td", null, toDisplayString(row.n), 1),
						createBaseVNode("td", null, toDisplayString(metricText(row, "K1_on_time_rate", true)), 1),
						createBaseVNode("td", null, toDisplayString(metricText(row, "K2_p95_delivery_s")), 1),
						createBaseVNode("td", null, toDisplayString(metricText(row, "K3_mean_positive_wait_s")), 1),
						createBaseVNode("td", null, toDisplayString(metricText(row, "K4_empty_mileage_rate", true)), 1)
					]);
				}), 128))])])])])) : createCommentVNode("", true)
			]);
		};
	}
}, [["__scopeId", "data-v-34b82adf"]]);
// src/components/BusinessAdmin.vue
var _hoisted_1$2 = {
	class: "panel",
	id: "adminPanel"
};
var _hoisted_2$2 = {
	key: 0,
	class: "admin-error",
	role: "alert"
};
var _hoisted_3$1 = {
	key: 1,
	class: "login-box"
};
var _hoisted_4$1 = { class: "field" };
var _hoisted_5$1 = { class: "field" };
var _hoisted_6$1 = ["disabled"];
var _hoisted_7$1 = { key: 2 };
var _hoisted_8$1 = { class: "admin-bar" };
var _hoisted_9$1 = ["disabled"];
var _hoisted_10$1 = {
	key: 0,
	class: "admin-error"
};
var _hoisted_11$1 = { class: "admin-tabs" };
var _hoisted_12$1 = {
	key: 0,
	class: "dispatch-bar"
};
var _hoisted_13$1 = { class: "field" };
var _hoisted_14$1 = ["value"];
var _hoisted_15$1 = ["disabled"];
var _hoisted_16$1 = {
	key: 0,
	class: "dispatch-ok"
};
var _hoisted_17$1 = {
	key: 1,
	class: "admin-grid"
};
var _hoisted_18$1 = { class: "field" };
var _hoisted_19$1 = { class: "field" };
var _hoisted_20$1 = { class: "field" };
var _hoisted_21$1 = { class: "field" };
var _hoisted_22$1 = { class: "field" };
var _hoisted_23$1 = { class: "checkline" };
var _hoisted_24$1 = { class: "form-actions" };
var _hoisted_25$1 = ["disabled"];
var _hoisted_26$1 = { class: "admin-table-wrap" };
var _hoisted_27$1 = { class: "admin-table" };
var _hoisted_28$1 = { class: "row-actions" };
var _hoisted_29$1 = ["onClick"];
var _hoisted_30$1 = ["onClick"];
var _hoisted_31$1 = {
	key: 2,
	class: "admin-grid"
};
var _hoisted_32$1 = { class: "field" };
var _hoisted_33$1 = ["value"];
var _hoisted_34$1 = { class: "two-fields" };
var _hoisted_35$1 = { class: "field" };
var _hoisted_36$1 = { class: "field" };
var _hoisted_37$1 = { class: "two-fields" };
var _hoisted_38$1 = { class: "field" };
var _hoisted_39$1 = { class: "field" };
var _hoisted_40$1 = { class: "field" };
var _hoisted_41$1 = ["value"];
var _hoisted_42$1 = { class: "field" };
var _hoisted_43$1 = { class: "form-actions" };
var _hoisted_44$1 = ["disabled"];
var _hoisted_45$1 = {
	key: 0,
	class: "muted"
};
var _hoisted_46$1 = { class: "admin-table-wrap" };
var _hoisted_47$1 = { class: "admin-table" };
var _hoisted_48$1 = { class: "muted" };
var _hoisted_49$1 = { class: "row-actions" };
var _hoisted_50$1 = ["onClick"];
var _hoisted_51$1 = ["onClick"];
var BusinessAdmin_default = /*#__PURE__*/ _plugin_vue_export_helper_default({
	__name: "BusinessAdmin",
	emits: ["run-created", "auth-changed"],
	setup(__props, { emit: __emit }) {
		const emit = __emit;
		const user = /* @__PURE__ */ ref(null);
		const users = /* @__PURE__ */ ref([]);
		const customers = /* @__PURE__ */ ref([]);
		const orders = /* @__PURE__ */ ref([]);
		const tab = /* @__PURE__ */ ref("orders");
		const busy = /* @__PURE__ */ ref(false);
		const error = /* @__PURE__ */ ref("");
		const dispatchStrategy = /* @__PURE__ */ ref("S3");
		const dispatchMessage = /* @__PURE__ */ ref("");
		const loginForm = /* @__PURE__ */ reactive({
			username: "",
			password: ""
		});
		const userForm = /* @__PURE__ */ reactive({
			id: null,
			username: "",
			display_name: "",
			phone: "",
			role: "customer",
			password: "",
			active: true
		});
		const orderForm = /* @__PURE__ */ reactive({
			id: null,
			customer_id: null,
			pickup_node: 0,
			dropoff_node: 1,
			created_s: 0,
			promised_s: 2700,
			status: "pending",
			note: ""
		});
		const isAdmin = computed(() => user.value?.role === "admin");
		const isStaff = computed(() => ["admin", "dispatcher"].includes(user.value?.role));
		const pendingOrders = computed(() => orders.value.filter((o) => o.status === "pending"));
		const statuses = [
			"pending",
			"assigned",
			"picked_up",
			"delivering",
			"delivered",
			"timed_out",
			"cancelled"
		];
		const ROLE_LABELS = {
			admin: "管理员",
			dispatcher: "调度员",
			customer: "客户"
		};
		const STATUS_LABELS = {
			pending: "待派",
			assigned: "已派",
			picked_up: "已取",
			delivering: "配送中",
			delivered: "已送达",
			timed_out: "超时",
			cancelled: "取消"
		};
		const roleLabel = (r) => ROLE_LABELS[r] || r || "—";
		const statusLabel = (s) => STATUS_LABELS[s] || s || "—";
		function fmtSec(v) {
			const n = Number(v);
			if (!Number.isFinite(n)) return "—";
			const s = Math.max(0, Math.floor(n));
			return [
				Math.floor(s / 3600),
				Math.floor(s % 3600 / 60),
				s % 60
			].map((x) => String(x).padStart(2, "0")).join(":");
		}
		async function request(path, options = {}) {
			const response = await fetch(path, options);
			const data = await response.json().catch(() => ({}));
			if (!response.ok) throw new Error(data.detail || "HTTP " + response.status);
			return data;
		}
		const jsonOptions = (method, body) => ({
			method,
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify(body)
		});
		async function login() {
			busy.value = true;
			error.value = "";
			try {
				const data = await request("/api/auth/login", jsonOptions("POST", loginForm));
				user.value = data.user;
				emit("auth-changed", data.user);
				loginForm.password = "";
				tab.value = data.user.role === "admin" ? "users" : "orders";
				await refreshAll();
			} catch (e) {
				error.value = e.message;
			} finally {
				busy.value = false;
			}
		}
		async function logout() {
			error.value = "";
			dispatchMessage.value = "";
			try {
				await request("/api/auth/logout", { method: "POST" });
			} catch {}
			user.value = null;
			users.value = [];
			customers.value = [];
			orders.value = [];
			resetUserForm();
			resetOrderForm();
			emit("auth-changed", null);
		}
		async function loadUsers() {
			users.value = await request("/api/users");
		}
		async function loadCustomers() {
			customers.value = await request("/api/customers");
			if (!customers.value.some((c) => c.id === orderForm.customer_id)) orderForm.customer_id = customers.value[0]?.id ?? null;
		}
		async function loadOrders() {
			orders.value = await request("/api/orders");
		}
		async function refreshAll() {
			busy.value = true;
			error.value = "";
			try {
				if (isAdmin.value) await loadUsers();
				if (isStaff.value) {
					await loadCustomers();
					await loadOrders();
				}
			} catch (e) {
				error.value = e.message;
			} finally {
				busy.value = false;
			}
		}
		function resetUserForm() {
			Object.assign(userForm, {
				id: null,
				username: "",
				display_name: "",
				phone: "",
				role: "customer",
				password: "",
				active: true
			});
		}
		function editUser(u) {
			Object.assign(userForm, {
				id: u.id,
				username: u.username,
				display_name: u.display_name,
				phone: u.phone || "",
				role: u.role,
				password: "",
				active: u.active
			});
			tab.value = "users";
			error.value = "";
		}
		async function saveUser() {
			if (!userForm.id && userForm.password.length < 6) {
				error.value = "新用户密码至少 6 位";
				return;
			}
			busy.value = true;
			error.value = "";
			try {
				const body = {
					username: userForm.username,
					display_name: userForm.display_name,
					phone: userForm.phone,
					role: userForm.role,
					active: userForm.active
				};
				if (userForm.password) body.password = userForm.password;
				if (userForm.id) await request(`/api/users/${userForm.id}`, jsonOptions("PATCH", body));
				else await request("/api/users", jsonOptions("POST", body));
				resetUserForm();
				await loadUsers();
				await loadCustomers();
			} catch (e) {
				error.value = e.message;
			} finally {
				busy.value = false;
			}
		}
		async function deleteUser(u) {
			if (!window.confirm(`删除用户 ${u.username}？`)) return;
			busy.value = true;
			error.value = "";
			try {
				await request(`/api/users/${u.id}`, { method: "DELETE" });
				if (userForm.id === u.id) resetUserForm();
				await loadUsers();
				await loadCustomers();
			} catch (e) {
				error.value = e.message;
			} finally {
				busy.value = false;
			}
		}
		function resetOrderForm() {
			Object.assign(orderForm, {
				id: null,
				customer_id: customers.value[0]?.id ?? null,
				pickup_node: 0,
				dropoff_node: 1,
				created_s: 0,
				promised_s: 2700,
				status: "pending",
				note: ""
			});
		}
		function editOrder(o) {
			Object.assign(orderForm, {
				id: o.id,
				customer_id: o.customer_id,
				pickup_node: o.pickup_node,
				dropoff_node: o.dropoff_node,
				created_s: o.created_s,
				promised_s: o.promised_s,
				status: o.status,
				note: o.note || ""
			});
			tab.value = "orders";
			error.value = "";
		}
		async function dispatchOrders() {
			busy.value = true;
			error.value = "";
			dispatchMessage.value = "";
			try {
				const data = await request("/api/orders/dispatch", jsonOptions("POST", { strategy: dispatchStrategy.value }));
				await loadOrders();
				dispatchMessage.value = `已生成 ${data.run.run_id}（${data.order_ids.length} 张订单）`;
				emit("run-created", data.run.run_id);
			} catch (e) {
				error.value = e.message;
			} finally {
				busy.value = false;
			}
		}
		async function saveOrder() {
			if (!orderForm.customer_id) {
				error.value = "请选择订单客户（需为 customer 用户）";
				return;
			}
			busy.value = true;
			error.value = "";
			try {
				const body = {
					customer_id: orderForm.customer_id,
					pickup_node: orderForm.pickup_node,
					dropoff_node: orderForm.dropoff_node,
					created_s: orderForm.created_s,
					promised_s: orderForm.promised_s,
					status: orderForm.status,
					note: orderForm.note
				};
				if (orderForm.id) await request(`/api/orders/${orderForm.id}`, jsonOptions("PATCH", body));
				else await request("/api/orders", jsonOptions("POST", body));
				resetOrderForm();
				await loadOrders();
			} catch (e) {
				error.value = e.message;
			} finally {
				busy.value = false;
			}
		}
		async function deleteOrder(o) {
			if (!window.confirm(`删除订单 #${o.id}？`)) return;
			busy.value = true;
			error.value = "";
			try {
				await request(`/api/orders/${o.id}`, { method: "DELETE" });
				if (orderForm.id === o.id) resetOrderForm();
				await loadOrders();
			} catch (e) {
				error.value = e.message;
			} finally {
				busy.value = false;
			}
		}
		onMounted(async () => {
			try {
				const data = await request("/api/auth/me");
				user.value = data.user || null;
				emit("auth-changed", user.value);
				if (!user.value) return;
				tab.value = user.value.role === "admin" ? "users" : "orders";
				await refreshAll();
			} catch {
				user.value = null;
				emit("auth-changed", null);
			}
		});
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock("section", _hoisted_1$2, [
				_cache[40] || (_cache[40] = createBaseVNode("h2", null, [createBaseVNode("span", { class: "stepnum navy" }, "6"), createTextVNode("业务后台：用户管理 / 订单 CRUD")], -1)),
				_cache[41] || (_cache[41] = createBaseVNode("p", { class: "lead" }, [
					createTextVNode("本地 SQLite 持久化；默认管理员 "),
					createBaseVNode("b", null, "admin / admin123"),
					createTextVNode("（可用 DISPATCH_ADMIN_PASSWORD 覆盖）。登录后管理用户与订单；customer 账号仅作为订单客户。")
				], -1)),
				error.value ? (openBlock(), createElementBlock("div", _hoisted_2$2, toDisplayString(error.value), 1)) : createCommentVNode("", true),
				!user.value ? (openBlock(), createElementBlock("div", _hoisted_3$1, [
					createBaseVNode("label", _hoisted_4$1, [_cache[18] || (_cache[18] = createTextVNode("用户名", -1)), withDirectives(createBaseVNode("input", {
						"onUpdate:modelValue": _cache[0] || (_cache[0] = ($event) => loginForm.username = $event),
						autocomplete: "username"
					}, null, 512), [[
						vModelText,
						loginForm.username,
						void 0,
						{ trim: true }
					]])]),
					createBaseVNode("label", _hoisted_5$1, [_cache[19] || (_cache[19] = createTextVNode("密码", -1)), withDirectives(createBaseVNode("input", {
						"onUpdate:modelValue": _cache[1] || (_cache[1] = ($event) => loginForm.password = $event),
						type: "password",
						autocomplete: "current-password",
						onKeyup: withKeys(login, ["enter"])
					}, null, 544), [[vModelText, loginForm.password]])]),
					createBaseVNode("button", {
						class: "btn-primary",
						disabled: busy.value,
						onClick: login
					}, "登录", 8, _hoisted_6$1),
					_cache[20] || (_cache[20] = createBaseVNode("span", { class: "muted" }, "首次登录：admin / admin123", -1))
				])) : (openBlock(), createElementBlock("div", _hoisted_7$1, [createBaseVNode("div", _hoisted_8$1, [
					createBaseVNode("span", null, [
						_cache[21] || (_cache[21] = createTextVNode("当前：", -1)),
						createBaseVNode("b", null, toDisplayString(user.value.display_name), 1),
						createTextVNode("（" + toDisplayString(roleLabel(user.value.role)) + "）", 1)
					]),
					createBaseVNode("button", {
						class: "btn-small",
						disabled: busy.value,
						onClick: refreshAll
					}, "刷新", 8, _hoisted_9$1),
					createBaseVNode("button", {
						class: "btn-small",
						onClick: logout
					}, "退出登录")
				]), !isStaff.value ? (openBlock(), createElementBlock("div", _hoisted_10$1, "当前账号为 customer，无后台管理权限。")) : (openBlock(), createElementBlock(Fragment, { key: 1 }, [
					createBaseVNode("div", _hoisted_11$1, [isAdmin.value ? (openBlock(), createElementBlock("button", {
						key: 0,
						class: normalizeClass(["tab-btn", { active: tab.value === "users" }]),
						onClick: _cache[2] || (_cache[2] = ($event) => tab.value = "users")
					}, "用户管理", 2)) : createCommentVNode("", true), createBaseVNode("button", {
						class: normalizeClass(["tab-btn", { active: tab.value === "orders" }]),
						onClick: _cache[3] || (_cache[3] = ($event) => tab.value = "orders")
					}, "订单管理", 2)]),
					tab.value === "orders" ? (openBlock(), createElementBlock("div", _hoisted_12$1, [
						createBaseVNode("label", _hoisted_13$1, [_cache[22] || (_cache[22] = createTextVNode("派单策略 ", -1)), withDirectives(createBaseVNode("select", { "onUpdate:modelValue": _cache[4] || (_cache[4] = ($event) => dispatchStrategy.value = $event) }, [(openBlock(), createElementBlock(Fragment, null, renderList([
							"S0",
							"S1",
							"S2",
							"S3"
						], (s) => {
							return createBaseVNode("option", {
								key: s,
								value: s
							}, toDisplayString(s), 9, _hoisted_14$1);
						}), 64))], 512), [[vModelSelect, dispatchStrategy.value]])]),
						createBaseVNode("button", {
							class: "btn-primary",
							disabled: busy.value || !pendingOrders.value.length,
							onClick: dispatchOrders
						}, " 派单（" + toDisplayString(pendingOrders.value.length) + " 张 pending） ", 9, _hoisted_15$1),
						dispatchMessage.value ? (openBlock(), createElementBlock("span", _hoisted_16$1, toDisplayString(dispatchMessage.value), 1)) : createCommentVNode("", true),
						_cache[23] || (_cache[23] = createBaseVNode("span", { class: "muted" }, "用台账 pending 订单替换本次仿真订单流，完成后打开结果。", -1))
					])) : createCommentVNode("", true),
					isAdmin.value && tab.value === "users" ? (openBlock(), createElementBlock("div", _hoisted_17$1, [createBaseVNode("form", {
						class: "admin-form",
						onSubmit: withModifiers(saveUser, ["prevent"])
					}, [
						createBaseVNode("h3", null, toDisplayString(userForm.id ? `编辑用户 #${userForm.id}` : "新建用户"), 1),
						createBaseVNode("label", _hoisted_18$1, [_cache[24] || (_cache[24] = createTextVNode("用户名", -1)), withDirectives(createBaseVNode("input", {
							"onUpdate:modelValue": _cache[5] || (_cache[5] = ($event) => userForm.username = $event),
							autocomplete: "off"
						}, null, 512), [[
							vModelText,
							userForm.username,
							void 0,
							{ trim: true }
						]])]),
						createBaseVNode("label", _hoisted_19$1, [_cache[25] || (_cache[25] = createTextVNode("显示名", -1)), withDirectives(createBaseVNode("input", { "onUpdate:modelValue": _cache[6] || (_cache[6] = ($event) => userForm.display_name = $event) }, null, 512), [[
							vModelText,
							userForm.display_name,
							void 0,
							{ trim: true }
						]])]),
						createBaseVNode("label", _hoisted_20$1, [_cache[26] || (_cache[26] = createTextVNode("手机", -1)), withDirectives(createBaseVNode("input", { "onUpdate:modelValue": _cache[7] || (_cache[7] = ($event) => userForm.phone = $event) }, null, 512), [[
							vModelText,
							userForm.phone,
							void 0,
							{ trim: true }
						]])]),
						createBaseVNode("label", _hoisted_21$1, [_cache[28] || (_cache[28] = createTextVNode("角色 ", -1)), withDirectives(createBaseVNode("select", { "onUpdate:modelValue": _cache[8] || (_cache[8] = ($event) => userForm.role = $event) }, [..._cache[27] || (_cache[27] = [
							createBaseVNode("option", { value: "customer" }, "customer 客户", -1),
							createBaseVNode("option", { value: "dispatcher" }, "dispatcher 调度员", -1),
							createBaseVNode("option", { value: "admin" }, "admin 管理员", -1)
						])], 512), [[vModelSelect, userForm.role]])]),
						createBaseVNode("label", _hoisted_22$1, [createTextVNode(toDisplayString(userForm.id ? "新密码（留空不改）" : "初始密码"), 1), withDirectives(createBaseVNode("input", {
							"onUpdate:modelValue": _cache[9] || (_cache[9] = ($event) => userForm.password = $event),
							type: "password",
							autocomplete: "new-password"
						}, null, 512), [[vModelText, userForm.password]])]),
						createBaseVNode("label", _hoisted_23$1, [withDirectives(createBaseVNode("input", {
							"onUpdate:modelValue": _cache[10] || (_cache[10] = ($event) => userForm.active = $event),
							type: "checkbox"
						}, null, 512), [[vModelCheckbox, userForm.active]]), _cache[29] || (_cache[29] = createTextVNode(" 启用该账号", -1))]),
						createBaseVNode("div", _hoisted_24$1, [createBaseVNode("button", {
							class: "btn-primary",
							type: "submit",
							disabled: busy.value
						}, toDisplayString(userForm.id ? "保存用户" : "创建用户"), 9, _hoisted_25$1), createBaseVNode("button", {
							type: "button",
							onClick: resetUserForm
						}, "重置")])
					], 32), createBaseVNode("div", _hoisted_26$1, [createBaseVNode("table", _hoisted_27$1, [_cache[30] || (_cache[30] = createBaseVNode("thead", null, [createBaseVNode("tr", null, [
						createBaseVNode("th", null, "ID"),
						createBaseVNode("th", null, "用户名"),
						createBaseVNode("th", null, "显示名"),
						createBaseVNode("th", null, "角色"),
						createBaseVNode("th", null, "手机"),
						createBaseVNode("th", null, "状态"),
						createBaseVNode("th", null, "订单数"),
						createBaseVNode("th", null, "操作")
					])], -1)), createBaseVNode("tbody", null, [(openBlock(true), createElementBlock(Fragment, null, renderList(users.value, (u) => {
						return openBlock(), createElementBlock("tr", { key: u.id }, [
							createBaseVNode("td", null, toDisplayString(u.id), 1),
							createBaseVNode("td", null, toDisplayString(u.username), 1),
							createBaseVNode("td", null, toDisplayString(u.display_name), 1),
							createBaseVNode("td", null, toDisplayString(roleLabel(u.role)), 1),
							createBaseVNode("td", null, toDisplayString(u.phone || "—"), 1),
							createBaseVNode("td", null, [createBaseVNode("span", { class: normalizeClass(["state-pill", u.active ? "on" : "off"]) }, toDisplayString(u.active ? "启用" : "停用"), 3)]),
							createBaseVNode("td", null, toDisplayString(u.order_count ?? 0), 1),
							createBaseVNode("td", _hoisted_28$1, [createBaseVNode("button", {
								class: "btn-small",
								onClick: ($event) => editUser(u)
							}, "编辑", 8, _hoisted_29$1), createBaseVNode("button", {
								class: "btn-small danger",
								onClick: ($event) => deleteUser(u)
							}, "删除", 8, _hoisted_30$1)])
						]);
					}), 128))])])])])) : tab.value === "orders" ? (openBlock(), createElementBlock("div", _hoisted_31$1, [createBaseVNode("form", {
						class: "admin-form",
						onSubmit: withModifiers(saveOrder, ["prevent"])
					}, [
						createBaseVNode("h3", null, toDisplayString(orderForm.id ? `编辑订单 #${orderForm.id}` : "新建订单"), 1),
						createBaseVNode("label", _hoisted_32$1, [_cache[32] || (_cache[32] = createTextVNode("客户 ", -1)), withDirectives(createBaseVNode("select", { "onUpdate:modelValue": _cache[11] || (_cache[11] = ($event) => orderForm.customer_id = $event) }, [_cache[31] || (_cache[31] = createBaseVNode("option", {
							value: null,
							disabled: ""
						}, "请选择 customer 用户", -1)), (openBlock(true), createElementBlock(Fragment, null, renderList(customers.value, (c) => {
							return openBlock(), createElementBlock("option", {
								key: c.id,
								value: c.id
							}, toDisplayString(c.display_name) + " · " + toDisplayString(c.username) + " #" + toDisplayString(c.id), 9, _hoisted_33$1);
						}), 128))], 512), [[
							vModelSelect,
							orderForm.customer_id,
							void 0,
							{ number: true }
						]])]),
						createBaseVNode("div", _hoisted_34$1, [createBaseVNode("label", _hoisted_35$1, [_cache[33] || (_cache[33] = createTextVNode("取货节点", -1)), withDirectives(createBaseVNode("input", {
							"onUpdate:modelValue": _cache[12] || (_cache[12] = ($event) => orderForm.pickup_node = $event),
							type: "number",
							min: "0"
						}, null, 512), [[
							vModelText,
							orderForm.pickup_node,
							void 0,
							{ number: true }
						]])]), createBaseVNode("label", _hoisted_36$1, [_cache[34] || (_cache[34] = createTextVNode("送达节点", -1)), withDirectives(createBaseVNode("input", {
							"onUpdate:modelValue": _cache[13] || (_cache[13] = ($event) => orderForm.dropoff_node = $event),
							type: "number",
							min: "0"
						}, null, 512), [[
							vModelText,
							orderForm.dropoff_node,
							void 0,
							{ number: true }
						]])])]),
						createBaseVNode("div", _hoisted_37$1, [createBaseVNode("label", _hoisted_38$1, [_cache[35] || (_cache[35] = createTextVNode("下单时间(s)", -1)), withDirectives(createBaseVNode("input", {
							"onUpdate:modelValue": _cache[14] || (_cache[14] = ($event) => orderForm.created_s = $event),
							type: "number",
							min: "0",
							step: "1"
						}, null, 512), [[
							vModelText,
							orderForm.created_s,
							void 0,
							{ number: true }
						]])]), createBaseVNode("label", _hoisted_39$1, [_cache[36] || (_cache[36] = createTextVNode("承诺时间(s)", -1)), withDirectives(createBaseVNode("input", {
							"onUpdate:modelValue": _cache[15] || (_cache[15] = ($event) => orderForm.promised_s = $event),
							type: "number",
							min: "0",
							step: "1"
						}, null, 512), [[
							vModelText,
							orderForm.promised_s,
							void 0,
							{ number: true }
						]])])]),
						createBaseVNode("label", _hoisted_40$1, [_cache[37] || (_cache[37] = createTextVNode("状态 ", -1)), withDirectives(createBaseVNode("select", { "onUpdate:modelValue": _cache[16] || (_cache[16] = ($event) => orderForm.status = $event) }, [(openBlock(), createElementBlock(Fragment, null, renderList(statuses, (s) => {
							return createBaseVNode("option", {
								key: s,
								value: s
							}, toDisplayString(statusLabel(s)) + "（" + toDisplayString(s) + "）", 9, _hoisted_41$1);
						}), 64))], 512), [[vModelSelect, orderForm.status]])]),
						createBaseVNode("label", _hoisted_42$1, [_cache[38] || (_cache[38] = createTextVNode("备注", -1)), withDirectives(createBaseVNode("input", {
							"onUpdate:modelValue": _cache[17] || (_cache[17] = ($event) => orderForm.note = $event),
							maxlength: "500",
							placeholder: "如：少冰、放门口"
						}, null, 512), [[
							vModelText,
							orderForm.note,
							void 0,
							{ trim: true }
						]])]),
						createBaseVNode("div", _hoisted_43$1, [createBaseVNode("button", {
							class: "btn-primary",
							type: "submit",
							disabled: busy.value || !customers.value.length
						}, toDisplayString(orderForm.id ? "保存订单" : "创建订单"), 9, _hoisted_44$1), createBaseVNode("button", {
							type: "button",
							onClick: resetOrderForm
						}, "重置")]),
						!customers.value.length ? (openBlock(), createElementBlock("p", _hoisted_45$1, "还没有 customer 用户，请先在“用户管理”中创建一个 customer。")) : createCommentVNode("", true)
					], 32), createBaseVNode("div", _hoisted_46$1, [createBaseVNode("table", _hoisted_47$1, [_cache[39] || (_cache[39] = createBaseVNode("thead", null, [createBaseVNode("tr", null, [
						createBaseVNode("th", null, "ID"),
						createBaseVNode("th", null, "客户"),
						createBaseVNode("th", null, "取货/送达"),
						createBaseVNode("th", null, "时间窗"),
						createBaseVNode("th", null, "状态"),
						createBaseVNode("th", null, "备注"),
						createBaseVNode("th", null, "操作")
					])], -1)), createBaseVNode("tbody", null, [(openBlock(true), createElementBlock(Fragment, null, renderList(orders.value, (o) => {
						return openBlock(), createElementBlock("tr", { key: o.id }, [
							createBaseVNode("td", null, toDisplayString(o.id), 1),
							createBaseVNode("td", null, [createTextVNode(toDisplayString(o.customer_name) + " ", 1), createBaseVNode("span", _hoisted_48$1, "#" + toDisplayString(o.customer_id), 1)]),
							createBaseVNode("td", null, toDisplayString(o.pickup_node) + " → " + toDisplayString(o.dropoff_node), 1),
							createBaseVNode("td", null, toDisplayString(fmtSec(o.created_s)) + " → " + toDisplayString(fmtSec(o.promised_s)), 1),
							createBaseVNode("td", null, [createBaseVNode("span", { class: normalizeClass(["state-pill", o.status]) }, toDisplayString(statusLabel(o.status)), 3)]),
							createBaseVNode("td", null, toDisplayString(o.note || "—"), 1),
							createBaseVNode("td", _hoisted_49$1, [createBaseVNode("button", {
								class: "btn-small",
								onClick: ($event) => editOrder(o)
							}, "编辑", 8, _hoisted_50$1), createBaseVNode("button", {
								class: "btn-small danger",
								onClick: ($event) => deleteOrder(o)
							}, "删除", 8, _hoisted_51$1)])
						]);
					}), 128))])])])])) : createCommentVNode("", true)
				], 64))]))
			]);
		};
	}
}, [["__scopeId", "data-v-d60e096e"]]);
// node_modules/leaflet/dist/leaflet.css
var import_leaflet_src = /* @__PURE__ */ __toESM((/* @__PURE__ */ __commonJSMin(((exports, module, this$1) => {
	var define;
	/* @preserve
	* Leaflet 1.9.4, a JS library for interactive maps. https://leafletjs.com
	* (c) 2010-2023 Vladimir Agafonkin, (c) 2010-2011 CloudMade
	*/
	(function(global, factory) {
		typeof exports === "object" && typeof module !== "undefined" ? factory(exports) : typeof define === "function" && define.amd ? define(["exports"], factory) : (global = typeof globalThis !== "undefined" ? globalThis : global || self, factory(global.leaflet = {}));
	})(this$1, (function(exports) {
		"use strict";
		var version = "1.9.4";
		function extend(dest) {
			var i, j = 1, len = arguments.length, src;
			for (; j < len; j++) {
				src = arguments[j];
				for (i in src) dest[i] = src[i];
			}
			return dest;
		}
		var create$2 = Object.create || (function() {
			function F() {}
			return function(proto) {
				F.prototype = proto;
				return new F();
			};
		})();
		function bind(fn, obj) {
			var slice = Array.prototype.slice;
			if (fn.bind) return fn.bind.apply(fn, slice.call(arguments, 1));
			var args = slice.call(arguments, 2);
			return function() {
				return fn.apply(obj, args.length ? args.concat(slice.call(arguments)) : arguments);
			};
		}
		var lastId = 0;
		function stamp(obj) {
			if (!("_leaflet_id" in obj)) obj["_leaflet_id"] = ++lastId;
			return obj._leaflet_id;
		}
		function throttle(fn, time, context) {
			var lock, args, wrapperFn, later = function() {
				lock = false;
				if (args) {
					wrapperFn.apply(context, args);
					args = false;
				}
			};
			wrapperFn = function() {
				if (lock) args = arguments;
				else {
					fn.apply(context, arguments);
					setTimeout(later, time);
					lock = true;
				}
			};
			return wrapperFn;
		}
		function wrapNum(x, range, includeMax) {
			var max = range[1], min = range[0], d = max - min;
			return x === max && includeMax ? x : ((x - min) % d + d) % d + min;
		}
		function falseFn() {
			return false;
		}
		function formatNum(num, precision) {
			if (precision === false) return num;
			var pow = Math.pow(10, precision === void 0 ? 6 : precision);
			return Math.round(num * pow) / pow;
		}
		function trim(str) {
			return str.trim ? str.trim() : str.replace(/^\s+|\s+$/g, "");
		}
		function splitWords(str) {
			return trim(str).split(/\s+/);
		}
		function setOptions(obj, options) {
			if (!Object.prototype.hasOwnProperty.call(obj, "options")) obj.options = obj.options ? create$2(obj.options) : {};
			for (var i in options) obj.options[i] = options[i];
			return obj.options;
		}
		function getParamString(obj, existingUrl, uppercase) {
			var params = [];
			for (var i in obj) params.push(encodeURIComponent(uppercase ? i.toUpperCase() : i) + "=" + encodeURIComponent(obj[i]));
			return (!existingUrl || existingUrl.indexOf("?") === -1 ? "?" : "&") + params.join("&");
		}
		var templateRe = /\{ *([\w_ -]+) *\}/g;
		function template(str, data) {
			return str.replace(templateRe, function(str, key) {
				var value = data[key];
				if (value === void 0) throw new Error("No value provided for variable " + str);
				else if (typeof value === "function") value = value(data);
				return value;
			});
		}
		var isArray = Array.isArray || function(obj) {
			return Object.prototype.toString.call(obj) === "[object Array]";
		};
		function indexOf(array, el) {
			for (var i = 0; i < array.length; i++) if (array[i] === el) return i;
			return -1;
		}
		var emptyImageUrl = "data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs=";
		function getPrefixed(name) {
			return window["webkit" + name] || window["moz" + name] || window["ms" + name];
		}
		var lastTime = 0;
		function timeoutDefer(fn) {
			var time = +/* @__PURE__ */ new Date(), timeToCall = Math.max(0, 16 - (time - lastTime));
			lastTime = time + timeToCall;
			return window.setTimeout(fn, timeToCall);
		}
		var requestFn = window.requestAnimationFrame || getPrefixed("RequestAnimationFrame") || timeoutDefer;
		var cancelFn = window.cancelAnimationFrame || getPrefixed("CancelAnimationFrame") || getPrefixed("CancelRequestAnimationFrame") || function(id) {
			window.clearTimeout(id);
		};
		function requestAnimFrame(fn, context, immediate) {
			if (immediate && requestFn === timeoutDefer) fn.call(context);
			else return requestFn.call(window, bind(fn, context));
		}
		function cancelAnimFrame(id) {
			if (id) cancelFn.call(window, id);
		}
		var Util = {
			__proto__: null,
			extend,
			create: create$2,
			bind,
			get lastId() {
				return lastId;
			},
			stamp,
			throttle,
			wrapNum,
			falseFn,
			formatNum,
			trim,
			splitWords,
			setOptions,
			getParamString,
			template,
			isArray,
			indexOf,
			emptyImageUrl,
			requestFn,
			cancelFn,
			requestAnimFrame,
			cancelAnimFrame
		};
		function Class() {}
		Class.extend = function(props) {
			var NewClass = function() {
				setOptions(this);
				if (this.initialize) this.initialize.apply(this, arguments);
				this.callInitHooks();
			};
			var parentProto = NewClass.__super__ = this.prototype;
			var proto = create$2(parentProto);
			proto.constructor = NewClass;
			NewClass.prototype = proto;
			for (var i in this) if (Object.prototype.hasOwnProperty.call(this, i) && i !== "prototype" && i !== "__super__") NewClass[i] = this[i];
			if (props.statics) extend(NewClass, props.statics);
			if (props.includes) {
				checkDeprecatedMixinEvents(props.includes);
				extend.apply(null, [proto].concat(props.includes));
			}
			extend(proto, props);
			delete proto.statics;
			delete proto.includes;
			if (proto.options) {
				proto.options = parentProto.options ? create$2(parentProto.options) : {};
				extend(proto.options, props.options);
			}
			proto._initHooks = [];
			proto.callInitHooks = function() {
				if (this._initHooksCalled) return;
				if (parentProto.callInitHooks) parentProto.callInitHooks.call(this);
				this._initHooksCalled = true;
				for (var i = 0, len = proto._initHooks.length; i < len; i++) proto._initHooks[i].call(this);
			};
			return NewClass;
		};
		Class.include = function(props) {
			var parentOptions = this.prototype.options;
			extend(this.prototype, props);
			if (props.options) {
				this.prototype.options = parentOptions;
				this.mergeOptions(props.options);
			}
			return this;
		};
		Class.mergeOptions = function(options) {
			extend(this.prototype.options, options);
			return this;
		};
		Class.addInitHook = function(fn) {
			var args = Array.prototype.slice.call(arguments, 1);
			var init = typeof fn === "function" ? fn : function() {
				this[fn].apply(this, args);
			};
			this.prototype._initHooks = this.prototype._initHooks || [];
			this.prototype._initHooks.push(init);
			return this;
		};
		function checkDeprecatedMixinEvents(includes) {
			if (typeof L === "undefined" || !L || !L.Mixin) return;
			includes = isArray(includes) ? includes : [includes];
			for (var i = 0; i < includes.length; i++) if (includes[i] === L.Mixin.Events) console.warn("Deprecated include of L.Mixin.Events: this property will be removed in future releases, please inherit from L.Evented instead.", (/* @__PURE__ */ new Error()).stack);
		}
		var Events = {
			on: function(types, fn, context) {
				if (typeof types === "object") for (var type in types) this._on(type, types[type], fn);
				else {
					types = splitWords(types);
					for (var i = 0, len = types.length; i < len; i++) this._on(types[i], fn, context);
				}
				return this;
			},
			off: function(types, fn, context) {
				if (!arguments.length) delete this._events;
				else if (typeof types === "object") for (var type in types) this._off(type, types[type], fn);
				else {
					types = splitWords(types);
					var removeAll = arguments.length === 1;
					for (var i = 0, len = types.length; i < len; i++) if (removeAll) this._off(types[i]);
					else this._off(types[i], fn, context);
				}
				return this;
			},
			_on: function(type, fn, context, _once) {
				if (typeof fn !== "function") {
					console.warn("wrong listener type: " + typeof fn);
					return;
				}
				if (this._listens(type, fn, context) !== false) return;
				if (context === this) context = void 0;
				var newListener = {
					fn,
					ctx: context
				};
				if (_once) newListener.once = true;
				this._events = this._events || {};
				this._events[type] = this._events[type] || [];
				this._events[type].push(newListener);
			},
			_off: function(type, fn, context) {
				var listeners, i, len;
				if (!this._events) return;
				listeners = this._events[type];
				if (!listeners) return;
				if (arguments.length === 1) {
					if (this._firingCount) for (i = 0, len = listeners.length; i < len; i++) listeners[i].fn = falseFn;
					delete this._events[type];
					return;
				}
				if (typeof fn !== "function") {
					console.warn("wrong listener type: " + typeof fn);
					return;
				}
				var index = this._listens(type, fn, context);
				if (index !== false) {
					var listener = listeners[index];
					if (this._firingCount) {
						listener.fn = falseFn;
						this._events[type] = listeners = listeners.slice();
					}
					listeners.splice(index, 1);
				}
			},
			fire: function(type, data, propagate) {
				if (!this.listens(type, propagate)) return this;
				var event = extend({}, data, {
					type,
					target: this,
					sourceTarget: data && data.sourceTarget || this
				});
				if (this._events) {
					var listeners = this._events[type];
					if (listeners) {
						this._firingCount = this._firingCount + 1 || 1;
						for (var i = 0, len = listeners.length; i < len; i++) {
							var l = listeners[i];
							var fn = l.fn;
							if (l.once) this.off(type, fn, l.ctx);
							fn.call(l.ctx || this, event);
						}
						this._firingCount--;
					}
				}
				if (propagate) this._propagateEvent(event);
				return this;
			},
			listens: function(type, fn, context, propagate) {
				if (typeof type !== "string") console.warn("\"string\" type argument expected");
				var _fn = fn;
				if (typeof fn !== "function") {
					propagate = !!fn;
					_fn = void 0;
					context = void 0;
				}
				var listeners = this._events && this._events[type];
				if (listeners && listeners.length) {
					if (this._listens(type, _fn, context) !== false) return true;
				}
				if (propagate) {
					for (var id in this._eventParents) if (this._eventParents[id].listens(type, fn, context, propagate)) return true;
				}
				return false;
			},
			_listens: function(type, fn, context) {
				if (!this._events) return false;
				var listeners = this._events[type] || [];
				if (!fn) return !!listeners.length;
				if (context === this) context = void 0;
				for (var i = 0, len = listeners.length; i < len; i++) if (listeners[i].fn === fn && listeners[i].ctx === context) return i;
				return false;
			},
			once: function(types, fn, context) {
				if (typeof types === "object") for (var type in types) this._on(type, types[type], fn, true);
				else {
					types = splitWords(types);
					for (var i = 0, len = types.length; i < len; i++) this._on(types[i], fn, context, true);
				}
				return this;
			},
			addEventParent: function(obj) {
				this._eventParents = this._eventParents || {};
				this._eventParents[stamp(obj)] = obj;
				return this;
			},
			removeEventParent: function(obj) {
				if (this._eventParents) delete this._eventParents[stamp(obj)];
				return this;
			},
			_propagateEvent: function(e) {
				for (var id in this._eventParents) this._eventParents[id].fire(e.type, extend({
					layer: e.target,
					propagatedFrom: e.target
				}, e), true);
			}
		};
		Events.addEventListener = Events.on;
		Events.removeEventListener = Events.clearAllEventListeners = Events.off;
		Events.addOneTimeEventListener = Events.once;
		Events.fireEvent = Events.fire;
		Events.hasEventListeners = Events.listens;
		var Evented = Class.extend(Events);
		function Point(x, y, round) {
			this.x = round ? Math.round(x) : x;
			this.y = round ? Math.round(y) : y;
		}
		var trunc = Math.trunc || function(v) {
			return v > 0 ? Math.floor(v) : Math.ceil(v);
		};
		Point.prototype = {
			clone: function() {
				return new Point(this.x, this.y);
			},
			add: function(point) {
				return this.clone()._add(toPoint(point));
			},
			_add: function(point) {
				this.x += point.x;
				this.y += point.y;
				return this;
			},
			subtract: function(point) {
				return this.clone()._subtract(toPoint(point));
			},
			_subtract: function(point) {
				this.x -= point.x;
				this.y -= point.y;
				return this;
			},
			divideBy: function(num) {
				return this.clone()._divideBy(num);
			},
			_divideBy: function(num) {
				this.x /= num;
				this.y /= num;
				return this;
			},
			multiplyBy: function(num) {
				return this.clone()._multiplyBy(num);
			},
			_multiplyBy: function(num) {
				this.x *= num;
				this.y *= num;
				return this;
			},
			scaleBy: function(point) {
				return new Point(this.x * point.x, this.y * point.y);
			},
			unscaleBy: function(point) {
				return new Point(this.x / point.x, this.y / point.y);
			},
			round: function() {
				return this.clone()._round();
			},
			_round: function() {
				this.x = Math.round(this.x);
				this.y = Math.round(this.y);
				return this;
			},
			floor: function() {
				return this.clone()._floor();
			},
			_floor: function() {
				this.x = Math.floor(this.x);
				this.y = Math.floor(this.y);
				return this;
			},
			ceil: function() {
				return this.clone()._ceil();
			},
			_ceil: function() {
				this.x = Math.ceil(this.x);
				this.y = Math.ceil(this.y);
				return this;
			},
			trunc: function() {
				return this.clone()._trunc();
			},
			_trunc: function() {
				this.x = trunc(this.x);
				this.y = trunc(this.y);
				return this;
			},
			distanceTo: function(point) {
				point = toPoint(point);
				var x = point.x - this.x, y = point.y - this.y;
				return Math.sqrt(x * x + y * y);
			},
			equals: function(point) {
				point = toPoint(point);
				return point.x === this.x && point.y === this.y;
			},
			contains: function(point) {
				point = toPoint(point);
				return Math.abs(point.x) <= Math.abs(this.x) && Math.abs(point.y) <= Math.abs(this.y);
			},
			toString: function() {
				return "Point(" + formatNum(this.x) + ", " + formatNum(this.y) + ")";
			}
		};
		function toPoint(x, y, round) {
			if (x instanceof Point) return x;
			if (isArray(x)) return new Point(x[0], x[1]);
			if (x === void 0 || x === null) return x;
			if (typeof x === "object" && "x" in x && "y" in x) return new Point(x.x, x.y);
			return new Point(x, y, round);
		}
		function Bounds(a, b) {
			if (!a) return;
			var points = b ? [a, b] : a;
			for (var i = 0, len = points.length; i < len; i++) this.extend(points[i]);
		}
		Bounds.prototype = {
			extend: function(obj) {
				var min2, max2;
				if (!obj) return this;
				if (obj instanceof Point || typeof obj[0] === "number" || "x" in obj) min2 = max2 = toPoint(obj);
				else {
					obj = toBounds(obj);
					min2 = obj.min;
					max2 = obj.max;
					if (!min2 || !max2) return this;
				}
				if (!this.min && !this.max) {
					this.min = min2.clone();
					this.max = max2.clone();
				} else {
					this.min.x = Math.min(min2.x, this.min.x);
					this.max.x = Math.max(max2.x, this.max.x);
					this.min.y = Math.min(min2.y, this.min.y);
					this.max.y = Math.max(max2.y, this.max.y);
				}
				return this;
			},
			getCenter: function(round) {
				return toPoint((this.min.x + this.max.x) / 2, (this.min.y + this.max.y) / 2, round);
			},
			getBottomLeft: function() {
				return toPoint(this.min.x, this.max.y);
			},
			getTopRight: function() {
				return toPoint(this.max.x, this.min.y);
			},
			getTopLeft: function() {
				return this.min;
			},
			getBottomRight: function() {
				return this.max;
			},
			getSize: function() {
				return this.max.subtract(this.min);
			},
			contains: function(obj) {
				var min, max;
				if (typeof obj[0] === "number" || obj instanceof Point) obj = toPoint(obj);
				else obj = toBounds(obj);
				if (obj instanceof Bounds) {
					min = obj.min;
					max = obj.max;
				} else min = max = obj;
				return min.x >= this.min.x && max.x <= this.max.x && min.y >= this.min.y && max.y <= this.max.y;
			},
			intersects: function(bounds) {
				bounds = toBounds(bounds);
				var min = this.min, max = this.max, min2 = bounds.min, max2 = bounds.max, xIntersects = max2.x >= min.x && min2.x <= max.x, yIntersects = max2.y >= min.y && min2.y <= max.y;
				return xIntersects && yIntersects;
			},
			overlaps: function(bounds) {
				bounds = toBounds(bounds);
				var min = this.min, max = this.max, min2 = bounds.min, max2 = bounds.max, xOverlaps = max2.x > min.x && min2.x < max.x, yOverlaps = max2.y > min.y && min2.y < max.y;
				return xOverlaps && yOverlaps;
			},
			isValid: function() {
				return !!(this.min && this.max);
			},
			pad: function(bufferRatio) {
				var min = this.min, max = this.max, heightBuffer = Math.abs(min.x - max.x) * bufferRatio, widthBuffer = Math.abs(min.y - max.y) * bufferRatio;
				return toBounds(toPoint(min.x - heightBuffer, min.y - widthBuffer), toPoint(max.x + heightBuffer, max.y + widthBuffer));
			},
			equals: function(bounds) {
				if (!bounds) return false;
				bounds = toBounds(bounds);
				return this.min.equals(bounds.getTopLeft()) && this.max.equals(bounds.getBottomRight());
			}
		};
		function toBounds(a, b) {
			if (!a || a instanceof Bounds) return a;
			return new Bounds(a, b);
		}
		function LatLngBounds(corner1, corner2) {
			if (!corner1) return;
			var latlngs = corner2 ? [corner1, corner2] : corner1;
			for (var i = 0, len = latlngs.length; i < len; i++) this.extend(latlngs[i]);
		}
		LatLngBounds.prototype = {
			extend: function(obj) {
				var sw = this._southWest, ne = this._northEast, sw2, ne2;
				if (obj instanceof LatLng) {
					sw2 = obj;
					ne2 = obj;
				} else if (obj instanceof LatLngBounds) {
					sw2 = obj._southWest;
					ne2 = obj._northEast;
					if (!sw2 || !ne2) return this;
				} else return obj ? this.extend(toLatLng(obj) || toLatLngBounds(obj)) : this;
				if (!sw && !ne) {
					this._southWest = new LatLng(sw2.lat, sw2.lng);
					this._northEast = new LatLng(ne2.lat, ne2.lng);
				} else {
					sw.lat = Math.min(sw2.lat, sw.lat);
					sw.lng = Math.min(sw2.lng, sw.lng);
					ne.lat = Math.max(ne2.lat, ne.lat);
					ne.lng = Math.max(ne2.lng, ne.lng);
				}
				return this;
			},
			pad: function(bufferRatio) {
				var sw = this._southWest, ne = this._northEast, heightBuffer = Math.abs(sw.lat - ne.lat) * bufferRatio, widthBuffer = Math.abs(sw.lng - ne.lng) * bufferRatio;
				return new LatLngBounds(new LatLng(sw.lat - heightBuffer, sw.lng - widthBuffer), new LatLng(ne.lat + heightBuffer, ne.lng + widthBuffer));
			},
			getCenter: function() {
				return new LatLng((this._southWest.lat + this._northEast.lat) / 2, (this._southWest.lng + this._northEast.lng) / 2);
			},
			getSouthWest: function() {
				return this._southWest;
			},
			getNorthEast: function() {
				return this._northEast;
			},
			getNorthWest: function() {
				return new LatLng(this.getNorth(), this.getWest());
			},
			getSouthEast: function() {
				return new LatLng(this.getSouth(), this.getEast());
			},
			getWest: function() {
				return this._southWest.lng;
			},
			getSouth: function() {
				return this._southWest.lat;
			},
			getEast: function() {
				return this._northEast.lng;
			},
			getNorth: function() {
				return this._northEast.lat;
			},
			contains: function(obj) {
				if (typeof obj[0] === "number" || obj instanceof LatLng || "lat" in obj) obj = toLatLng(obj);
				else obj = toLatLngBounds(obj);
				var sw = this._southWest, ne = this._northEast, sw2, ne2;
				if (obj instanceof LatLngBounds) {
					sw2 = obj.getSouthWest();
					ne2 = obj.getNorthEast();
				} else sw2 = ne2 = obj;
				return sw2.lat >= sw.lat && ne2.lat <= ne.lat && sw2.lng >= sw.lng && ne2.lng <= ne.lng;
			},
			intersects: function(bounds) {
				bounds = toLatLngBounds(bounds);
				var sw = this._southWest, ne = this._northEast, sw2 = bounds.getSouthWest(), ne2 = bounds.getNorthEast(), latIntersects = ne2.lat >= sw.lat && sw2.lat <= ne.lat, lngIntersects = ne2.lng >= sw.lng && sw2.lng <= ne.lng;
				return latIntersects && lngIntersects;
			},
			overlaps: function(bounds) {
				bounds = toLatLngBounds(bounds);
				var sw = this._southWest, ne = this._northEast, sw2 = bounds.getSouthWest(), ne2 = bounds.getNorthEast(), latOverlaps = ne2.lat > sw.lat && sw2.lat < ne.lat, lngOverlaps = ne2.lng > sw.lng && sw2.lng < ne.lng;
				return latOverlaps && lngOverlaps;
			},
			toBBoxString: function() {
				return [
					this.getWest(),
					this.getSouth(),
					this.getEast(),
					this.getNorth()
				].join(",");
			},
			equals: function(bounds, maxMargin) {
				if (!bounds) return false;
				bounds = toLatLngBounds(bounds);
				return this._southWest.equals(bounds.getSouthWest(), maxMargin) && this._northEast.equals(bounds.getNorthEast(), maxMargin);
			},
			isValid: function() {
				return !!(this._southWest && this._northEast);
			}
		};
		function toLatLngBounds(a, b) {
			if (a instanceof LatLngBounds) return a;
			return new LatLngBounds(a, b);
		}
		function LatLng(lat, lng, alt) {
			if (isNaN(lat) || isNaN(lng)) throw new Error("Invalid LatLng object: (" + lat + ", " + lng + ")");
			this.lat = +lat;
			this.lng = +lng;
			if (alt !== void 0) this.alt = +alt;
		}
		LatLng.prototype = {
			equals: function(obj, maxMargin) {
				if (!obj) return false;
				obj = toLatLng(obj);
				return Math.max(Math.abs(this.lat - obj.lat), Math.abs(this.lng - obj.lng)) <= (maxMargin === void 0 ? 1e-9 : maxMargin);
			},
			toString: function(precision) {
				return "LatLng(" + formatNum(this.lat, precision) + ", " + formatNum(this.lng, precision) + ")";
			},
			distanceTo: function(other) {
				return Earth.distance(this, toLatLng(other));
			},
			wrap: function() {
				return Earth.wrapLatLng(this);
			},
			toBounds: function(sizeInMeters) {
				var latAccuracy = 180 * sizeInMeters / 40075017, lngAccuracy = latAccuracy / Math.cos(Math.PI / 180 * this.lat);
				return toLatLngBounds([this.lat - latAccuracy, this.lng - lngAccuracy], [this.lat + latAccuracy, this.lng + lngAccuracy]);
			},
			clone: function() {
				return new LatLng(this.lat, this.lng, this.alt);
			}
		};
		function toLatLng(a, b, c) {
			if (a instanceof LatLng) return a;
			if (isArray(a) && typeof a[0] !== "object") {
				if (a.length === 3) return new LatLng(a[0], a[1], a[2]);
				if (a.length === 2) return new LatLng(a[0], a[1]);
				return null;
			}
			if (a === void 0 || a === null) return a;
			if (typeof a === "object" && "lat" in a) return new LatLng(a.lat, "lng" in a ? a.lng : a.lon, a.alt);
			if (b === void 0) return null;
			return new LatLng(a, b, c);
		}
		var CRS = {
			latLngToPoint: function(latlng, zoom) {
				var projectedPoint = this.projection.project(latlng), scale = this.scale(zoom);
				return this.transformation._transform(projectedPoint, scale);
			},
			pointToLatLng: function(point, zoom) {
				var scale = this.scale(zoom), untransformedPoint = this.transformation.untransform(point, scale);
				return this.projection.unproject(untransformedPoint);
			},
			project: function(latlng) {
				return this.projection.project(latlng);
			},
			unproject: function(point) {
				return this.projection.unproject(point);
			},
			scale: function(zoom) {
				return 256 * Math.pow(2, zoom);
			},
			zoom: function(scale) {
				return Math.log(scale / 256) / Math.LN2;
			},
			getProjectedBounds: function(zoom) {
				if (this.infinite) return null;
				var b = this.projection.bounds, s = this.scale(zoom);
				return new Bounds(this.transformation.transform(b.min, s), this.transformation.transform(b.max, s));
			},
			infinite: false,
			wrapLatLng: function(latlng) {
				var lng = this.wrapLng ? wrapNum(latlng.lng, this.wrapLng, true) : latlng.lng;
				return new LatLng(this.wrapLat ? wrapNum(latlng.lat, this.wrapLat, true) : latlng.lat, lng, latlng.alt);
			},
			wrapLatLngBounds: function(bounds) {
				var center = bounds.getCenter(), newCenter = this.wrapLatLng(center), latShift = center.lat - newCenter.lat, lngShift = center.lng - newCenter.lng;
				if (latShift === 0 && lngShift === 0) return bounds;
				var sw = bounds.getSouthWest(), ne = bounds.getNorthEast();
				return new LatLngBounds(new LatLng(sw.lat - latShift, sw.lng - lngShift), new LatLng(ne.lat - latShift, ne.lng - lngShift));
			}
		};
		var Earth = extend({}, CRS, {
			wrapLng: [-180, 180],
			R: 6371e3,
			distance: function(latlng1, latlng2) {
				var rad = Math.PI / 180, lat1 = latlng1.lat * rad, lat2 = latlng2.lat * rad, sinDLat = Math.sin((latlng2.lat - latlng1.lat) * rad / 2), sinDLon = Math.sin((latlng2.lng - latlng1.lng) * rad / 2), a = sinDLat * sinDLat + Math.cos(lat1) * Math.cos(lat2) * sinDLon * sinDLon, c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
				return this.R * c;
			}
		});
		var earthRadius = 6378137;
		var SphericalMercator = {
			R: earthRadius,
			MAX_LATITUDE: 85.0511287798,
			project: function(latlng) {
				var d = Math.PI / 180, max = this.MAX_LATITUDE, lat = Math.max(Math.min(max, latlng.lat), -max), sin = Math.sin(lat * d);
				return new Point(this.R * latlng.lng * d, this.R * Math.log((1 + sin) / (1 - sin)) / 2);
			},
			unproject: function(point) {
				var d = 180 / Math.PI;
				return new LatLng((2 * Math.atan(Math.exp(point.y / this.R)) - Math.PI / 2) * d, point.x * d / this.R);
			},
			bounds: (function() {
				var d = earthRadius * Math.PI;
				return new Bounds([-d, -d], [d, d]);
			})()
		};
		function Transformation(a, b, c, d) {
			if (isArray(a)) {
				this._a = a[0];
				this._b = a[1];
				this._c = a[2];
				this._d = a[3];
				return;
			}
			this._a = a;
			this._b = b;
			this._c = c;
			this._d = d;
		}
		Transformation.prototype = {
			transform: function(point, scale) {
				return this._transform(point.clone(), scale);
			},
			_transform: function(point, scale) {
				scale = scale || 1;
				point.x = scale * (this._a * point.x + this._b);
				point.y = scale * (this._c * point.y + this._d);
				return point;
			},
			untransform: function(point, scale) {
				scale = scale || 1;
				return new Point((point.x / scale - this._b) / this._a, (point.y / scale - this._d) / this._c);
			}
		};
		function toTransformation(a, b, c, d) {
			return new Transformation(a, b, c, d);
		}
		var EPSG3857 = extend({}, Earth, {
			code: "EPSG:3857",
			projection: SphericalMercator,
			transformation: function() {
				var scale = .5 / (Math.PI * SphericalMercator.R);
				return toTransformation(scale, .5, -scale, .5);
			}()
		});
		var EPSG900913 = extend({}, EPSG3857, { code: "EPSG:900913" });
		function svgCreate(name) {
			return document.createElementNS("http://www.w3.org/2000/svg", name);
		}
		function pointsToPath(rings, closed) {
			var str = "", i = 0, j, len = rings.length, len2, points, p;
			for (; i < len; i++) {
				points = rings[i];
				for (j = 0, len2 = points.length; j < len2; j++) {
					p = points[j];
					str += (j ? "L" : "M") + p.x + " " + p.y;
				}
				str += closed ? Browser.svg ? "z" : "x" : "";
			}
			return str || "M0 0";
		}
		var style = document.documentElement.style;
		var ie = "ActiveXObject" in window;
		var ielt9 = ie && !document.addEventListener;
		var edge = "msLaunchUri" in navigator && !("documentMode" in document);
		var webkit = userAgentContains("webkit");
		var android = userAgentContains("android");
		var android23 = userAgentContains("android 2") || userAgentContains("android 3");
		var webkitVer = parseInt(/WebKit\/([0-9]+)|$/.exec(navigator.userAgent)[1], 10);
		var androidStock = android && userAgentContains("Google") && webkitVer < 537 && !("AudioNode" in window);
		var opera = !!window.opera;
		var chrome = !edge && userAgentContains("chrome");
		var gecko = userAgentContains("gecko") && !webkit && !opera && !ie;
		var safari = !chrome && userAgentContains("safari");
		var phantom = userAgentContains("phantom");
		var opera12 = "OTransition" in style;
		var win = navigator.platform.indexOf("Win") === 0;
		var ie3d = ie && "transition" in style;
		var webkit3d = "WebKitCSSMatrix" in window && "m11" in new window.WebKitCSSMatrix() && !android23;
		var gecko3d = "MozPerspective" in style;
		var any3d = !window.L_DISABLE_3D && (ie3d || webkit3d || gecko3d) && !opera12 && !phantom;
		var mobile = typeof orientation !== "undefined" || userAgentContains("mobile");
		var mobileWebkit = mobile && webkit;
		var mobileWebkit3d = mobile && webkit3d;
		var msPointer = !window.PointerEvent && window.MSPointerEvent;
		var pointer = !!(window.PointerEvent || msPointer);
		var touchNative = "ontouchstart" in window || !!window.TouchEvent;
		var touch = !window.L_NO_TOUCH && (touchNative || pointer);
		var mobileOpera = mobile && opera;
		var mobileGecko = mobile && gecko;
		var retina = (window.devicePixelRatio || window.screen.deviceXDPI / window.screen.logicalXDPI) > 1;
		var passiveEvents = function() {
			var supportsPassiveOption = false;
			try {
				var opts = Object.defineProperty({}, "passive", { get: function() {
					supportsPassiveOption = true;
				} });
				window.addEventListener("testPassiveEventSupport", falseFn, opts);
				window.removeEventListener("testPassiveEventSupport", falseFn, opts);
			} catch (e) {}
			return supportsPassiveOption;
		}();
		var canvas$1 = function() {
			return !!document.createElement("canvas").getContext;
		}();
		var svg$1 = !!(document.createElementNS && svgCreate("svg").createSVGRect);
		var inlineSvg = !!svg$1 && (function() {
			var div = document.createElement("div");
			div.innerHTML = "<svg/>";
			return (div.firstChild && div.firstChild.namespaceURI) === "http://www.w3.org/2000/svg";
		})();
		function userAgentContains(str) {
			return navigator.userAgent.toLowerCase().indexOf(str) >= 0;
		}
		var Browser = {
			ie,
			ielt9,
			edge,
			webkit,
			android,
			android23,
			androidStock,
			opera,
			chrome,
			gecko,
			safari,
			phantom,
			opera12,
			win,
			ie3d,
			webkit3d,
			gecko3d,
			any3d,
			mobile,
			mobileWebkit,
			mobileWebkit3d,
			msPointer,
			pointer,
			touch,
			touchNative,
			mobileOpera,
			mobileGecko,
			retina,
			passiveEvents,
			canvas: canvas$1,
			svg: svg$1,
			vml: !svg$1 && function() {
				try {
					var div = document.createElement("div");
					div.innerHTML = "<v:shape adj=\"1\"/>";
					var shape = div.firstChild;
					shape.style.behavior = "url(#default#VML)";
					return shape && typeof shape.adj === "object";
				} catch (e) {
					return false;
				}
			}(),
			inlineSvg,
			mac: navigator.platform.indexOf("Mac") === 0,
			linux: navigator.platform.indexOf("Linux") === 0
		};
		var POINTER_DOWN = Browser.msPointer ? "MSPointerDown" : "pointerdown";
		var POINTER_MOVE = Browser.msPointer ? "MSPointerMove" : "pointermove";
		var POINTER_UP = Browser.msPointer ? "MSPointerUp" : "pointerup";
		var POINTER_CANCEL = Browser.msPointer ? "MSPointerCancel" : "pointercancel";
		var pEvent = {
			touchstart: POINTER_DOWN,
			touchmove: POINTER_MOVE,
			touchend: POINTER_UP,
			touchcancel: POINTER_CANCEL
		};
		var handle = {
			touchstart: _onPointerStart,
			touchmove: _handlePointer,
			touchend: _handlePointer,
			touchcancel: _handlePointer
		};
		var _pointers = {};
		var _pointerDocListener = false;
		function addPointerListener(obj, type, handler) {
			if (type === "touchstart") _addPointerDocListener();
			if (!handle[type]) {
				console.warn("wrong event specified:", type);
				return falseFn;
			}
			handler = handle[type].bind(this, handler);
			obj.addEventListener(pEvent[type], handler, false);
			return handler;
		}
		function removePointerListener(obj, type, handler) {
			if (!pEvent[type]) {
				console.warn("wrong event specified:", type);
				return;
			}
			obj.removeEventListener(pEvent[type], handler, false);
		}
		function _globalPointerDown(e) {
			_pointers[e.pointerId] = e;
		}
		function _globalPointerMove(e) {
			if (_pointers[e.pointerId]) _pointers[e.pointerId] = e;
		}
		function _globalPointerUp(e) {
			delete _pointers[e.pointerId];
		}
		function _addPointerDocListener() {
			if (!_pointerDocListener) {
				document.addEventListener(POINTER_DOWN, _globalPointerDown, true);
				document.addEventListener(POINTER_MOVE, _globalPointerMove, true);
				document.addEventListener(POINTER_UP, _globalPointerUp, true);
				document.addEventListener(POINTER_CANCEL, _globalPointerUp, true);
				_pointerDocListener = true;
			}
		}
		function _handlePointer(handler, e) {
			if (e.pointerType === (e.MSPOINTER_TYPE_MOUSE || "mouse")) return;
			e.touches = [];
			for (var i in _pointers) e.touches.push(_pointers[i]);
			e.changedTouches = [e];
			handler(e);
		}
		function _onPointerStart(handler, e) {
			if (e.MSPOINTER_TYPE_TOUCH && e.pointerType === e.MSPOINTER_TYPE_TOUCH) preventDefault(e);
			_handlePointer(handler, e);
		}
		function makeDblclick(event) {
			var newEvent = {}, prop, i;
			for (i in event) {
				prop = event[i];
				newEvent[i] = prop && prop.bind ? prop.bind(event) : prop;
			}
			event = newEvent;
			newEvent.type = "dblclick";
			newEvent.detail = 2;
			newEvent.isTrusted = false;
			newEvent._simulated = true;
			return newEvent;
		}
		var delay = 200;
		function addDoubleTapListener(obj, handler) {
			obj.addEventListener("dblclick", handler);
			var last = 0, detail;
			function simDblclick(e) {
				if (e.detail !== 1) {
					detail = e.detail;
					return;
				}
				if (e.pointerType === "mouse" || e.sourceCapabilities && !e.sourceCapabilities.firesTouchEvents) return;
				var path = getPropagationPath(e);
				if (path.some(function(el) {
					return el instanceof HTMLLabelElement && el.attributes.for;
				}) && !path.some(function(el) {
					return el instanceof HTMLInputElement || el instanceof HTMLSelectElement;
				})) return;
				var now = Date.now();
				if (now - last <= delay) {
					detail++;
					if (detail === 2) handler(makeDblclick(e));
				} else detail = 1;
				last = now;
			}
			obj.addEventListener("click", simDblclick);
			return {
				dblclick: handler,
				simDblclick
			};
		}
		function removeDoubleTapListener(obj, handlers) {
			obj.removeEventListener("dblclick", handlers.dblclick);
			obj.removeEventListener("click", handlers.simDblclick);
		}
		var TRANSFORM = testProp([
			"transform",
			"webkitTransform",
			"OTransform",
			"MozTransform",
			"msTransform"
		]);
		var TRANSITION = testProp([
			"webkitTransition",
			"transition",
			"OTransition",
			"MozTransition",
			"msTransition"
		]);
		var TRANSITION_END = TRANSITION === "webkitTransition" || TRANSITION === "OTransition" ? TRANSITION + "End" : "transitionend";
		function get(id) {
			return typeof id === "string" ? document.getElementById(id) : id;
		}
		function getStyle(el, style) {
			var value = el.style[style] || el.currentStyle && el.currentStyle[style];
			if ((!value || value === "auto") && document.defaultView) {
				var css = document.defaultView.getComputedStyle(el, null);
				value = css ? css[style] : null;
			}
			return value === "auto" ? null : value;
		}
		function create$1(tagName, className, container) {
			var el = document.createElement(tagName);
			el.className = className || "";
			if (container) container.appendChild(el);
			return el;
		}
		function remove(el) {
			var parent = el.parentNode;
			if (parent) parent.removeChild(el);
		}
		function empty(el) {
			while (el.firstChild) el.removeChild(el.firstChild);
		}
		function toFront(el) {
			var parent = el.parentNode;
			if (parent && parent.lastChild !== el) parent.appendChild(el);
		}
		function toBack(el) {
			var parent = el.parentNode;
			if (parent && parent.firstChild !== el) parent.insertBefore(el, parent.firstChild);
		}
		function hasClass(el, name) {
			if (el.classList !== void 0) return el.classList.contains(name);
			var className = getClass(el);
			return className.length > 0 && new RegExp("(^|\\s)" + name + "(\\s|$)").test(className);
		}
		function addClass(el, name) {
			if (el.classList !== void 0) {
				var classes = splitWords(name);
				for (var i = 0, len = classes.length; i < len; i++) el.classList.add(classes[i]);
			} else if (!hasClass(el, name)) {
				var className = getClass(el);
				setClass(el, (className ? className + " " : "") + name);
			}
		}
		function removeClass(el, name) {
			if (el.classList !== void 0) el.classList.remove(name);
			else setClass(el, trim((" " + getClass(el) + " ").replace(" " + name + " ", " ")));
		}
		function setClass(el, name) {
			if (el.className.baseVal === void 0) el.className = name;
			else el.className.baseVal = name;
		}
		function getClass(el) {
			if (el.correspondingElement) el = el.correspondingElement;
			return el.className.baseVal === void 0 ? el.className : el.className.baseVal;
		}
		function setOpacity(el, value) {
			if ("opacity" in el.style) el.style.opacity = value;
			else if ("filter" in el.style) _setOpacityIE(el, value);
		}
		function _setOpacityIE(el, value) {
			var filter = false, filterName = "DXImageTransform.Microsoft.Alpha";
			try {
				filter = el.filters.item(filterName);
			} catch (e) {
				if (value === 1) return;
			}
			value = Math.round(value * 100);
			if (filter) {
				filter.Enabled = value !== 100;
				filter.Opacity = value;
			} else el.style.filter += " progid:" + filterName + "(opacity=" + value + ")";
		}
		function testProp(props) {
			var style = document.documentElement.style;
			for (var i = 0; i < props.length; i++) if (props[i] in style) return props[i];
			return false;
		}
		function setTransform(el, offset, scale) {
			var pos = offset || new Point(0, 0);
			el.style[TRANSFORM] = (Browser.ie3d ? "translate(" + pos.x + "px," + pos.y + "px)" : "translate3d(" + pos.x + "px," + pos.y + "px,0)") + (scale ? " scale(" + scale + ")" : "");
		}
		function setPosition(el, point) {
			el._leaflet_pos = point;
			if (Browser.any3d) setTransform(el, point);
			else {
				el.style.left = point.x + "px";
				el.style.top = point.y + "px";
			}
		}
		function getPosition(el) {
			return el._leaflet_pos || new Point(0, 0);
		}
		var disableTextSelection;
		var enableTextSelection;
		var _userSelect;
		if ("onselectstart" in document) {
			disableTextSelection = function() {
				on(window, "selectstart", preventDefault);
			};
			enableTextSelection = function() {
				off(window, "selectstart", preventDefault);
			};
		} else {
			var userSelectProperty = testProp([
				"userSelect",
				"WebkitUserSelect",
				"OUserSelect",
				"MozUserSelect",
				"msUserSelect"
			]);
			disableTextSelection = function() {
				if (userSelectProperty) {
					var style = document.documentElement.style;
					_userSelect = style[userSelectProperty];
					style[userSelectProperty] = "none";
				}
			};
			enableTextSelection = function() {
				if (userSelectProperty) {
					document.documentElement.style[userSelectProperty] = _userSelect;
					_userSelect = void 0;
				}
			};
		}
		function disableImageDrag() {
			on(window, "dragstart", preventDefault);
		}
		function enableImageDrag() {
			off(window, "dragstart", preventDefault);
		}
		var _outlineElement, _outlineStyle;
		function preventOutline(element) {
			while (element.tabIndex === -1) element = element.parentNode;
			if (!element.style) return;
			restoreOutline();
			_outlineElement = element;
			_outlineStyle = element.style.outlineStyle;
			element.style.outlineStyle = "none";
			on(window, "keydown", restoreOutline);
		}
		function restoreOutline() {
			if (!_outlineElement) return;
			_outlineElement.style.outlineStyle = _outlineStyle;
			_outlineElement = void 0;
			_outlineStyle = void 0;
			off(window, "keydown", restoreOutline);
		}
		function getSizedParentNode(element) {
			do
				element = element.parentNode;
			while ((!element.offsetWidth || !element.offsetHeight) && element !== document.body);
			return element;
		}
		function getScale(element) {
			var rect = element.getBoundingClientRect();
			return {
				x: rect.width / element.offsetWidth || 1,
				y: rect.height / element.offsetHeight || 1,
				boundingClientRect: rect
			};
		}
		var DomUtil = {
			__proto__: null,
			TRANSFORM,
			TRANSITION,
			TRANSITION_END,
			get,
			getStyle,
			create: create$1,
			remove,
			empty,
			toFront,
			toBack,
			hasClass,
			addClass,
			removeClass,
			setClass,
			getClass,
			setOpacity,
			testProp,
			setTransform,
			setPosition,
			getPosition,
			get disableTextSelection() {
				return disableTextSelection;
			},
			get enableTextSelection() {
				return enableTextSelection;
			},
			disableImageDrag,
			enableImageDrag,
			preventOutline,
			restoreOutline,
			getSizedParentNode,
			getScale
		};
		function on(obj, types, fn, context) {
			if (types && typeof types === "object") for (var type in types) addOne(obj, type, types[type], fn);
			else {
				types = splitWords(types);
				for (var i = 0, len = types.length; i < len; i++) addOne(obj, types[i], fn, context);
			}
			return this;
		}
		var eventsKey = "_leaflet_events";
		function off(obj, types, fn, context) {
			if (arguments.length === 1) {
				batchRemove(obj);
				delete obj[eventsKey];
			} else if (types && typeof types === "object") for (var type in types) removeOne(obj, type, types[type], fn);
			else {
				types = splitWords(types);
				if (arguments.length === 2) batchRemove(obj, function(type) {
					return indexOf(types, type) !== -1;
				});
				else for (var i = 0, len = types.length; i < len; i++) removeOne(obj, types[i], fn, context);
			}
			return this;
		}
		function batchRemove(obj, filterFn) {
			for (var id in obj[eventsKey]) {
				var type = id.split(/\d/)[0];
				if (!filterFn || filterFn(type)) removeOne(obj, type, null, null, id);
			}
		}
		var mouseSubst = {
			mouseenter: "mouseover",
			mouseleave: "mouseout",
			wheel: !("onwheel" in window) && "mousewheel"
		};
		function addOne(obj, type, fn, context) {
			var id = type + stamp(fn) + (context ? "_" + stamp(context) : "");
			if (obj[eventsKey] && obj[eventsKey][id]) return this;
			var handler = function(e) {
				return fn.call(context || obj, e || window.event);
			};
			var originalHandler = handler;
			if (!Browser.touchNative && Browser.pointer && type.indexOf("touch") === 0) handler = addPointerListener(obj, type, handler);
			else if (Browser.touch && type === "dblclick") handler = addDoubleTapListener(obj, handler);
			else if ("addEventListener" in obj) {
				if (type === "touchstart" || type === "touchmove" || type === "wheel" || type === "mousewheel") obj.addEventListener(mouseSubst[type] || type, handler, Browser.passiveEvents ? { passive: false } : false);
				else if (type === "mouseenter" || type === "mouseleave") {
					handler = function(e) {
						e = e || window.event;
						if (isExternalTarget(obj, e)) originalHandler(e);
					};
					obj.addEventListener(mouseSubst[type], handler, false);
				} else obj.addEventListener(type, originalHandler, false);
			} else obj.attachEvent("on" + type, handler);
			obj[eventsKey] = obj[eventsKey] || {};
			obj[eventsKey][id] = handler;
		}
		function removeOne(obj, type, fn, context, id) {
			id = id || type + stamp(fn) + (context ? "_" + stamp(context) : "");
			var handler = obj[eventsKey] && obj[eventsKey][id];
			if (!handler) return this;
			if (!Browser.touchNative && Browser.pointer && type.indexOf("touch") === 0) removePointerListener(obj, type, handler);
			else if (Browser.touch && type === "dblclick") removeDoubleTapListener(obj, handler);
			else if ("removeEventListener" in obj) obj.removeEventListener(mouseSubst[type] || type, handler, false);
			else obj.detachEvent("on" + type, handler);
			obj[eventsKey][id] = null;
		}
		function stopPropagation(e) {
			if (e.stopPropagation) e.stopPropagation();
			else if (e.originalEvent) e.originalEvent._stopped = true;
			else e.cancelBubble = true;
			return this;
		}
		function disableScrollPropagation(el) {
			addOne(el, "wheel", stopPropagation);
			return this;
		}
		function disableClickPropagation(el) {
			on(el, "mousedown touchstart dblclick contextmenu", stopPropagation);
			el["_leaflet_disable_click"] = true;
			return this;
		}
		function preventDefault(e) {
			if (e.preventDefault) e.preventDefault();
			else e.returnValue = false;
			return this;
		}
		function stop(e) {
			preventDefault(e);
			stopPropagation(e);
			return this;
		}
		function getPropagationPath(ev) {
			if (ev.composedPath) return ev.composedPath();
			var path = [];
			var el = ev.target;
			while (el) {
				path.push(el);
				el = el.parentNode;
			}
			return path;
		}
		function getMousePosition(e, container) {
			if (!container) return new Point(e.clientX, e.clientY);
			var scale = getScale(container), offset = scale.boundingClientRect;
			return new Point((e.clientX - offset.left) / scale.x - container.clientLeft, (e.clientY - offset.top) / scale.y - container.clientTop);
		}
		var wheelPxFactor = Browser.linux && Browser.chrome ? window.devicePixelRatio : Browser.mac ? window.devicePixelRatio * 3 : window.devicePixelRatio > 0 ? 2 * window.devicePixelRatio : 1;
		function getWheelDelta(e) {
			return Browser.edge ? e.wheelDeltaY / 2 : e.deltaY && e.deltaMode === 0 ? -e.deltaY / wheelPxFactor : e.deltaY && e.deltaMode === 1 ? -e.deltaY * 20 : e.deltaY && e.deltaMode === 2 ? -e.deltaY * 60 : e.deltaX || e.deltaZ ? 0 : e.wheelDelta ? (e.wheelDeltaY || e.wheelDelta) / 2 : e.detail && Math.abs(e.detail) < 32765 ? -e.detail * 20 : e.detail ? e.detail / -32765 * 60 : 0;
		}
		function isExternalTarget(el, e) {
			var related = e.relatedTarget;
			if (!related) return true;
			try {
				while (related && related !== el) related = related.parentNode;
			} catch (err) {
				return false;
			}
			return related !== el;
		}
		var DomEvent = {
			__proto__: null,
			on,
			off,
			stopPropagation,
			disableScrollPropagation,
			disableClickPropagation,
			preventDefault,
			stop,
			getPropagationPath,
			getMousePosition,
			getWheelDelta,
			isExternalTarget,
			addListener: on,
			removeListener: off
		};
		var PosAnimation = Evented.extend({
			run: function(el, newPos, duration, easeLinearity) {
				this.stop();
				this._el = el;
				this._inProgress = true;
				this._duration = duration || .25;
				this._easeOutPower = 1 / Math.max(easeLinearity || .5, .2);
				this._startPos = getPosition(el);
				this._offset = newPos.subtract(this._startPos);
				this._startTime = +/* @__PURE__ */ new Date();
				this.fire("start");
				this._animate();
			},
			stop: function() {
				if (!this._inProgress) return;
				this._step(true);
				this._complete();
			},
			_animate: function() {
				this._animId = requestAnimFrame(this._animate, this);
				this._step();
			},
			_step: function(round) {
				var elapsed = +/* @__PURE__ */ new Date() - this._startTime, duration = this._duration * 1e3;
				if (elapsed < duration) this._runFrame(this._easeOut(elapsed / duration), round);
				else {
					this._runFrame(1);
					this._complete();
				}
			},
			_runFrame: function(progress, round) {
				var pos = this._startPos.add(this._offset.multiplyBy(progress));
				if (round) pos._round();
				setPosition(this._el, pos);
				this.fire("step");
			},
			_complete: function() {
				cancelAnimFrame(this._animId);
				this._inProgress = false;
				this.fire("end");
			},
			_easeOut: function(t) {
				return 1 - Math.pow(1 - t, this._easeOutPower);
			}
		});
		var Map = Evented.extend({
			options: {
				crs: EPSG3857,
				center: void 0,
				zoom: void 0,
				minZoom: void 0,
				maxZoom: void 0,
				layers: [],
				maxBounds: void 0,
				renderer: void 0,
				zoomAnimation: true,
				zoomAnimationThreshold: 4,
				fadeAnimation: true,
				markerZoomAnimation: true,
				transform3DLimit: 8388608,
				zoomSnap: 1,
				zoomDelta: 1,
				trackResize: true
			},
			initialize: function(id, options) {
				options = setOptions(this, options);
				this._handlers = [];
				this._layers = {};
				this._zoomBoundLayers = {};
				this._sizeChanged = true;
				this._initContainer(id);
				this._initLayout();
				this._onResize = bind(this._onResize, this);
				this._initEvents();
				if (options.maxBounds) this.setMaxBounds(options.maxBounds);
				if (options.zoom !== void 0) this._zoom = this._limitZoom(options.zoom);
				if (options.center && options.zoom !== void 0) this.setView(toLatLng(options.center), options.zoom, { reset: true });
				this.callInitHooks();
				this._zoomAnimated = TRANSITION && Browser.any3d && !Browser.mobileOpera && this.options.zoomAnimation;
				if (this._zoomAnimated) {
					this._createAnimProxy();
					on(this._proxy, TRANSITION_END, this._catchTransitionEnd, this);
				}
				this._addLayers(this.options.layers);
			},
			setView: function(center, zoom, options) {
				zoom = zoom === void 0 ? this._zoom : this._limitZoom(zoom);
				center = this._limitCenter(toLatLng(center), zoom, this.options.maxBounds);
				options = options || {};
				this._stop();
				if (this._loaded && !options.reset && options !== true) {
					if (options.animate !== void 0) {
						options.zoom = extend({ animate: options.animate }, options.zoom);
						options.pan = extend({
							animate: options.animate,
							duration: options.duration
						}, options.pan);
					}
					if (this._zoom !== zoom ? this._tryAnimatedZoom && this._tryAnimatedZoom(center, zoom, options.zoom) : this._tryAnimatedPan(center, options.pan)) {
						clearTimeout(this._sizeTimer);
						return this;
					}
				}
				this._resetView(center, zoom, options.pan && options.pan.noMoveStart);
				return this;
			},
			setZoom: function(zoom, options) {
				if (!this._loaded) {
					this._zoom = zoom;
					return this;
				}
				return this.setView(this.getCenter(), zoom, { zoom: options });
			},
			zoomIn: function(delta, options) {
				delta = delta || (Browser.any3d ? this.options.zoomDelta : 1);
				return this.setZoom(this._zoom + delta, options);
			},
			zoomOut: function(delta, options) {
				delta = delta || (Browser.any3d ? this.options.zoomDelta : 1);
				return this.setZoom(this._zoom - delta, options);
			},
			setZoomAround: function(latlng, zoom, options) {
				var scale = this.getZoomScale(zoom), viewHalf = this.getSize().divideBy(2), centerOffset = (latlng instanceof Point ? latlng : this.latLngToContainerPoint(latlng)).subtract(viewHalf).multiplyBy(1 - 1 / scale), newCenter = this.containerPointToLatLng(viewHalf.add(centerOffset));
				return this.setView(newCenter, zoom, { zoom: options });
			},
			_getBoundsCenterZoom: function(bounds, options) {
				options = options || {};
				bounds = bounds.getBounds ? bounds.getBounds() : toLatLngBounds(bounds);
				var paddingTL = toPoint(options.paddingTopLeft || options.padding || [0, 0]), paddingBR = toPoint(options.paddingBottomRight || options.padding || [0, 0]), zoom = this.getBoundsZoom(bounds, false, paddingTL.add(paddingBR));
				zoom = typeof options.maxZoom === "number" ? Math.min(options.maxZoom, zoom) : zoom;
				if (zoom === 1e400) return {
					center: bounds.getCenter(),
					zoom
				};
				var paddingOffset = paddingBR.subtract(paddingTL).divideBy(2), swPoint = this.project(bounds.getSouthWest(), zoom), nePoint = this.project(bounds.getNorthEast(), zoom);
				return {
					center: this.unproject(swPoint.add(nePoint).divideBy(2).add(paddingOffset), zoom),
					zoom
				};
			},
			fitBounds: function(bounds, options) {
				bounds = toLatLngBounds(bounds);
				if (!bounds.isValid()) throw new Error("Bounds are not valid.");
				var target = this._getBoundsCenterZoom(bounds, options);
				return this.setView(target.center, target.zoom, options);
			},
			fitWorld: function(options) {
				return this.fitBounds([[-90, -180], [90, 180]], options);
			},
			panTo: function(center, options) {
				return this.setView(center, this._zoom, { pan: options });
			},
			panBy: function(offset, options) {
				offset = toPoint(offset).round();
				options = options || {};
				if (!offset.x && !offset.y) return this.fire("moveend");
				if (options.animate !== true && !this.getSize().contains(offset)) {
					this._resetView(this.unproject(this.project(this.getCenter()).add(offset)), this.getZoom());
					return this;
				}
				if (!this._panAnim) {
					this._panAnim = new PosAnimation();
					this._panAnim.on({
						"step": this._onPanTransitionStep,
						"end": this._onPanTransitionEnd
					}, this);
				}
				if (!options.noMoveStart) this.fire("movestart");
				if (options.animate !== false) {
					addClass(this._mapPane, "leaflet-pan-anim");
					var newPos = this._getMapPanePos().subtract(offset).round();
					this._panAnim.run(this._mapPane, newPos, options.duration || .25, options.easeLinearity);
				} else {
					this._rawPanBy(offset);
					this.fire("move").fire("moveend");
				}
				return this;
			},
			flyTo: function(targetCenter, targetZoom, options) {
				options = options || {};
				if (options.animate === false || !Browser.any3d) return this.setView(targetCenter, targetZoom, options);
				this._stop();
				var from = this.project(this.getCenter()), to = this.project(targetCenter), size = this.getSize(), startZoom = this._zoom;
				targetCenter = toLatLng(targetCenter);
				targetZoom = targetZoom === void 0 ? startZoom : targetZoom;
				var w0 = Math.max(size.x, size.y), w1 = w0 * this.getZoomScale(startZoom, targetZoom), u1 = to.distanceTo(from) || 1, rho = 1.42, rho2 = rho * rho;
				function r(i) {
					var s1 = i ? -1 : 1, s2 = i ? w1 : w0, b = (w1 * w1 - w0 * w0 + s1 * rho2 * rho2 * u1 * u1) / (2 * s2 * rho2 * u1), sq = Math.sqrt(b * b + 1) - b;
					return sq < 1e-9 ? -18 : Math.log(sq);
				}
				function sinh(n) {
					return (Math.exp(n) - Math.exp(-n)) / 2;
				}
				function cosh(n) {
					return (Math.exp(n) + Math.exp(-n)) / 2;
				}
				function tanh(n) {
					return sinh(n) / cosh(n);
				}
				var r0 = r(0);
				function w(s) {
					return w0 * (cosh(r0) / cosh(r0 + rho * s));
				}
				function u(s) {
					return w0 * (cosh(r0) * tanh(r0 + rho * s) - sinh(r0)) / rho2;
				}
				function easeOut(t) {
					return 1 - Math.pow(1 - t, 1.5);
				}
				var start = Date.now(), S = (r(1) - r0) / rho, duration = options.duration ? 1e3 * options.duration : 1e3 * S * .8;
				function frame() {
					var t = (Date.now() - start) / duration, s = easeOut(t) * S;
					if (t <= 1) {
						this._flyToFrame = requestAnimFrame(frame, this);
						this._move(this.unproject(from.add(to.subtract(from).multiplyBy(u(s) / u1)), startZoom), this.getScaleZoom(w0 / w(s), startZoom), { flyTo: true });
					} else this._move(targetCenter, targetZoom)._moveEnd(true);
				}
				this._moveStart(true, options.noMoveStart);
				frame.call(this);
				return this;
			},
			flyToBounds: function(bounds, options) {
				var target = this._getBoundsCenterZoom(bounds, options);
				return this.flyTo(target.center, target.zoom, options);
			},
			setMaxBounds: function(bounds) {
				bounds = toLatLngBounds(bounds);
				if (this.listens("moveend", this._panInsideMaxBounds)) this.off("moveend", this._panInsideMaxBounds);
				if (!bounds.isValid()) {
					this.options.maxBounds = null;
					return this;
				}
				this.options.maxBounds = bounds;
				if (this._loaded) this._panInsideMaxBounds();
				return this.on("moveend", this._panInsideMaxBounds);
			},
			setMinZoom: function(zoom) {
				var oldZoom = this.options.minZoom;
				this.options.minZoom = zoom;
				if (this._loaded && oldZoom !== zoom) {
					this.fire("zoomlevelschange");
					if (this.getZoom() < this.options.minZoom) return this.setZoom(zoom);
				}
				return this;
			},
			setMaxZoom: function(zoom) {
				var oldZoom = this.options.maxZoom;
				this.options.maxZoom = zoom;
				if (this._loaded && oldZoom !== zoom) {
					this.fire("zoomlevelschange");
					if (this.getZoom() > this.options.maxZoom) return this.setZoom(zoom);
				}
				return this;
			},
			panInsideBounds: function(bounds, options) {
				this._enforcingBounds = true;
				var center = this.getCenter(), newCenter = this._limitCenter(center, this._zoom, toLatLngBounds(bounds));
				if (!center.equals(newCenter)) this.panTo(newCenter, options);
				this._enforcingBounds = false;
				return this;
			},
			panInside: function(latlng, options) {
				options = options || {};
				var paddingTL = toPoint(options.paddingTopLeft || options.padding || [0, 0]), paddingBR = toPoint(options.paddingBottomRight || options.padding || [0, 0]), pixelCenter = this.project(this.getCenter()), pixelPoint = this.project(latlng), pixelBounds = this.getPixelBounds(), paddedBounds = toBounds([pixelBounds.min.add(paddingTL), pixelBounds.max.subtract(paddingBR)]), paddedSize = paddedBounds.getSize();
				if (!paddedBounds.contains(pixelPoint)) {
					this._enforcingBounds = true;
					var centerOffset = pixelPoint.subtract(paddedBounds.getCenter());
					var offset = paddedBounds.extend(pixelPoint).getSize().subtract(paddedSize);
					pixelCenter.x += centerOffset.x < 0 ? -offset.x : offset.x;
					pixelCenter.y += centerOffset.y < 0 ? -offset.y : offset.y;
					this.panTo(this.unproject(pixelCenter), options);
					this._enforcingBounds = false;
				}
				return this;
			},
			invalidateSize: function(options) {
				if (!this._loaded) return this;
				options = extend({
					animate: false,
					pan: true
				}, options === true ? { animate: true } : options);
				var oldSize = this.getSize();
				this._sizeChanged = true;
				this._lastCenter = null;
				var newSize = this.getSize(), oldCenter = oldSize.divideBy(2).round(), newCenter = newSize.divideBy(2).round(), offset = oldCenter.subtract(newCenter);
				if (!offset.x && !offset.y) return this;
				if (options.animate && options.pan) this.panBy(offset);
				else {
					if (options.pan) this._rawPanBy(offset);
					this.fire("move");
					if (options.debounceMoveend) {
						clearTimeout(this._sizeTimer);
						this._sizeTimer = setTimeout(bind(this.fire, this, "moveend"), 200);
					} else this.fire("moveend");
				}
				return this.fire("resize", {
					oldSize,
					newSize
				});
			},
			stop: function() {
				this.setZoom(this._limitZoom(this._zoom));
				if (!this.options.zoomSnap) this.fire("viewreset");
				return this._stop();
			},
			locate: function(options) {
				options = this._locateOptions = extend({
					timeout: 1e4,
					watch: false
				}, options);
				if (!("geolocation" in navigator)) {
					this._handleGeolocationError({
						code: 0,
						message: "Geolocation not supported."
					});
					return this;
				}
				var onResponse = bind(this._handleGeolocationResponse, this), onError = bind(this._handleGeolocationError, this);
				if (options.watch) this._locationWatchId = navigator.geolocation.watchPosition(onResponse, onError, options);
				else navigator.geolocation.getCurrentPosition(onResponse, onError, options);
				return this;
			},
			stopLocate: function() {
				if (navigator.geolocation && navigator.geolocation.clearWatch) navigator.geolocation.clearWatch(this._locationWatchId);
				if (this._locateOptions) this._locateOptions.setView = false;
				return this;
			},
			_handleGeolocationError: function(error) {
				if (!this._container._leaflet_id) return;
				var c = error.code, message = error.message || (c === 1 ? "permission denied" : c === 2 ? "position unavailable" : "timeout");
				if (this._locateOptions.setView && !this._loaded) this.fitWorld();
				this.fire("locationerror", {
					code: c,
					message: "Geolocation error: " + message + "."
				});
			},
			_handleGeolocationResponse: function(pos) {
				if (!this._container._leaflet_id) return;
				var latlng = new LatLng(pos.coords.latitude, pos.coords.longitude), bounds = latlng.toBounds(pos.coords.accuracy * 2), options = this._locateOptions;
				if (options.setView) {
					var zoom = this.getBoundsZoom(bounds);
					this.setView(latlng, options.maxZoom ? Math.min(zoom, options.maxZoom) : zoom);
				}
				var data = {
					latlng,
					bounds,
					timestamp: pos.timestamp
				};
				for (var i in pos.coords) if (typeof pos.coords[i] === "number") data[i] = pos.coords[i];
				this.fire("locationfound", data);
			},
			addHandler: function(name, HandlerClass) {
				if (!HandlerClass) return this;
				var handler = this[name] = new HandlerClass(this);
				this._handlers.push(handler);
				if (this.options[name]) handler.enable();
				return this;
			},
			remove: function() {
				this._initEvents(true);
				if (this.options.maxBounds) this.off("moveend", this._panInsideMaxBounds);
				if (this._containerId !== this._container._leaflet_id) throw new Error("Map container is being reused by another instance");
				try {
					delete this._container._leaflet_id;
					delete this._containerId;
				} catch (e) {
					this._container._leaflet_id = void 0;
					this._containerId = void 0;
				}
				if (this._locationWatchId !== void 0) this.stopLocate();
				this._stop();
				remove(this._mapPane);
				if (this._clearControlPos) this._clearControlPos();
				if (this._resizeRequest) {
					cancelAnimFrame(this._resizeRequest);
					this._resizeRequest = null;
				}
				this._clearHandlers();
				if (this._loaded) this.fire("unload");
				var i;
				for (i in this._layers) this._layers[i].remove();
				for (i in this._panes) remove(this._panes[i]);
				this._layers = [];
				this._panes = [];
				delete this._mapPane;
				delete this._renderer;
				return this;
			},
			createPane: function(name, container) {
				var pane = create$1("div", "leaflet-pane" + (name ? " leaflet-" + name.replace("Pane", "") + "-pane" : ""), container || this._mapPane);
				if (name) this._panes[name] = pane;
				return pane;
			},
			getCenter: function() {
				this._checkIfLoaded();
				if (this._lastCenter && !this._moved()) return this._lastCenter.clone();
				return this.layerPointToLatLng(this._getCenterLayerPoint());
			},
			getZoom: function() {
				return this._zoom;
			},
			getBounds: function() {
				var bounds = this.getPixelBounds();
				return new LatLngBounds(this.unproject(bounds.getBottomLeft()), this.unproject(bounds.getTopRight()));
			},
			getMinZoom: function() {
				return this.options.minZoom === void 0 ? this._layersMinZoom || 0 : this.options.minZoom;
			},
			getMaxZoom: function() {
				return this.options.maxZoom === void 0 ? this._layersMaxZoom === void 0 ? 1e400 : this._layersMaxZoom : this.options.maxZoom;
			},
			getBoundsZoom: function(bounds, inside, padding) {
				bounds = toLatLngBounds(bounds);
				padding = toPoint(padding || [0, 0]);
				var zoom = this.getZoom() || 0, min = this.getMinZoom(), max = this.getMaxZoom(), nw = bounds.getNorthWest(), se = bounds.getSouthEast(), size = this.getSize().subtract(padding), boundsSize = toBounds(this.project(se, zoom), this.project(nw, zoom)).getSize(), snap = Browser.any3d ? this.options.zoomSnap : 1, scalex = size.x / boundsSize.x, scaley = size.y / boundsSize.y, scale = inside ? Math.max(scalex, scaley) : Math.min(scalex, scaley);
				zoom = this.getScaleZoom(scale, zoom);
				if (snap) {
					zoom = Math.round(zoom / (snap / 100)) * (snap / 100);
					zoom = inside ? Math.ceil(zoom / snap) * snap : Math.floor(zoom / snap) * snap;
				}
				return Math.max(min, Math.min(max, zoom));
			},
			getSize: function() {
				if (!this._size || this._sizeChanged) {
					this._size = new Point(this._container.clientWidth || 0, this._container.clientHeight || 0);
					this._sizeChanged = false;
				}
				return this._size.clone();
			},
			getPixelBounds: function(center, zoom) {
				var topLeftPoint = this._getTopLeftPoint(center, zoom);
				return new Bounds(topLeftPoint, topLeftPoint.add(this.getSize()));
			},
			getPixelOrigin: function() {
				this._checkIfLoaded();
				return this._pixelOrigin;
			},
			getPixelWorldBounds: function(zoom) {
				return this.options.crs.getProjectedBounds(zoom === void 0 ? this.getZoom() : zoom);
			},
			getPane: function(pane) {
				return typeof pane === "string" ? this._panes[pane] : pane;
			},
			getPanes: function() {
				return this._panes;
			},
			getContainer: function() {
				return this._container;
			},
			getZoomScale: function(toZoom, fromZoom) {
				var crs = this.options.crs;
				fromZoom = fromZoom === void 0 ? this._zoom : fromZoom;
				return crs.scale(toZoom) / crs.scale(fromZoom);
			},
			getScaleZoom: function(scale, fromZoom) {
				var crs = this.options.crs;
				fromZoom = fromZoom === void 0 ? this._zoom : fromZoom;
				var zoom = crs.zoom(scale * crs.scale(fromZoom));
				return isNaN(zoom) ? 1e400 : zoom;
			},
			project: function(latlng, zoom) {
				zoom = zoom === void 0 ? this._zoom : zoom;
				return this.options.crs.latLngToPoint(toLatLng(latlng), zoom);
			},
			unproject: function(point, zoom) {
				zoom = zoom === void 0 ? this._zoom : zoom;
				return this.options.crs.pointToLatLng(toPoint(point), zoom);
			},
			layerPointToLatLng: function(point) {
				var projectedPoint = toPoint(point).add(this.getPixelOrigin());
				return this.unproject(projectedPoint);
			},
			latLngToLayerPoint: function(latlng) {
				return this.project(toLatLng(latlng))._round()._subtract(this.getPixelOrigin());
			},
			wrapLatLng: function(latlng) {
				return this.options.crs.wrapLatLng(toLatLng(latlng));
			},
			wrapLatLngBounds: function(latlng) {
				return this.options.crs.wrapLatLngBounds(toLatLngBounds(latlng));
			},
			distance: function(latlng1, latlng2) {
				return this.options.crs.distance(toLatLng(latlng1), toLatLng(latlng2));
			},
			containerPointToLayerPoint: function(point) {
				return toPoint(point).subtract(this._getMapPanePos());
			},
			layerPointToContainerPoint: function(point) {
				return toPoint(point).add(this._getMapPanePos());
			},
			containerPointToLatLng: function(point) {
				var layerPoint = this.containerPointToLayerPoint(toPoint(point));
				return this.layerPointToLatLng(layerPoint);
			},
			latLngToContainerPoint: function(latlng) {
				return this.layerPointToContainerPoint(this.latLngToLayerPoint(toLatLng(latlng)));
			},
			mouseEventToContainerPoint: function(e) {
				return getMousePosition(e, this._container);
			},
			mouseEventToLayerPoint: function(e) {
				return this.containerPointToLayerPoint(this.mouseEventToContainerPoint(e));
			},
			mouseEventToLatLng: function(e) {
				return this.layerPointToLatLng(this.mouseEventToLayerPoint(e));
			},
			_initContainer: function(id) {
				var container = this._container = get(id);
				if (!container) throw new Error("Map container not found.");
				else if (container._leaflet_id) throw new Error("Map container is already initialized.");
				on(container, "scroll", this._onScroll, this);
				this._containerId = stamp(container);
			},
			_initLayout: function() {
				var container = this._container;
				this._fadeAnimated = this.options.fadeAnimation && Browser.any3d;
				addClass(container, "leaflet-container" + (Browser.touch ? " leaflet-touch" : "") + (Browser.retina ? " leaflet-retina" : "") + (Browser.ielt9 ? " leaflet-oldie" : "") + (Browser.safari ? " leaflet-safari" : "") + (this._fadeAnimated ? " leaflet-fade-anim" : ""));
				var position = getStyle(container, "position");
				if (position !== "absolute" && position !== "relative" && position !== "fixed" && position !== "sticky") container.style.position = "relative";
				this._initPanes();
				if (this._initControlPos) this._initControlPos();
			},
			_initPanes: function() {
				var panes = this._panes = {};
				this._paneRenderers = {};
				this._mapPane = this.createPane("mapPane", this._container);
				setPosition(this._mapPane, new Point(0, 0));
				this.createPane("tilePane");
				this.createPane("overlayPane");
				this.createPane("shadowPane");
				this.createPane("markerPane");
				this.createPane("tooltipPane");
				this.createPane("popupPane");
				if (!this.options.markerZoomAnimation) {
					addClass(panes.markerPane, "leaflet-zoom-hide");
					addClass(panes.shadowPane, "leaflet-zoom-hide");
				}
			},
			_resetView: function(center, zoom, noMoveStart) {
				setPosition(this._mapPane, new Point(0, 0));
				var loading = !this._loaded;
				this._loaded = true;
				zoom = this._limitZoom(zoom);
				this.fire("viewprereset");
				var zoomChanged = this._zoom !== zoom;
				this._moveStart(zoomChanged, noMoveStart)._move(center, zoom)._moveEnd(zoomChanged);
				this.fire("viewreset");
				if (loading) this.fire("load");
			},
			_moveStart: function(zoomChanged, noMoveStart) {
				if (zoomChanged) this.fire("zoomstart");
				if (!noMoveStart) this.fire("movestart");
				return this;
			},
			_move: function(center, zoom, data, supressEvent) {
				if (zoom === void 0) zoom = this._zoom;
				var zoomChanged = this._zoom !== zoom;
				this._zoom = zoom;
				this._lastCenter = center;
				this._pixelOrigin = this._getNewPixelOrigin(center);
				if (!supressEvent) {
					if (zoomChanged || data && data.pinch) this.fire("zoom", data);
					this.fire("move", data);
				} else if (data && data.pinch) this.fire("zoom", data);
				return this;
			},
			_moveEnd: function(zoomChanged) {
				if (zoomChanged) this.fire("zoomend");
				return this.fire("moveend");
			},
			_stop: function() {
				cancelAnimFrame(this._flyToFrame);
				if (this._panAnim) this._panAnim.stop();
				return this;
			},
			_rawPanBy: function(offset) {
				setPosition(this._mapPane, this._getMapPanePos().subtract(offset));
			},
			_getZoomSpan: function() {
				return this.getMaxZoom() - this.getMinZoom();
			},
			_panInsideMaxBounds: function() {
				if (!this._enforcingBounds) this.panInsideBounds(this.options.maxBounds);
			},
			_checkIfLoaded: function() {
				if (!this._loaded) throw new Error("Set map center and zoom first.");
			},
			_initEvents: function(remove) {
				this._targets = {};
				this._targets[stamp(this._container)] = this;
				var onOff = remove ? off : on;
				onOff(this._container, "click dblclick mousedown mouseup mouseover mouseout mousemove contextmenu keypress keydown keyup", this._handleDOMEvent, this);
				if (this.options.trackResize) onOff(window, "resize", this._onResize, this);
				if (Browser.any3d && this.options.transform3DLimit) (remove ? this.off : this.on).call(this, "moveend", this._onMoveEnd);
			},
			_onResize: function() {
				cancelAnimFrame(this._resizeRequest);
				this._resizeRequest = requestAnimFrame(function() {
					this.invalidateSize({ debounceMoveend: true });
				}, this);
			},
			_onScroll: function() {
				this._container.scrollTop = 0;
				this._container.scrollLeft = 0;
			},
			_onMoveEnd: function() {
				var pos = this._getMapPanePos();
				if (Math.max(Math.abs(pos.x), Math.abs(pos.y)) >= this.options.transform3DLimit) this._resetView(this.getCenter(), this.getZoom());
			},
			_findEventTargets: function(e, type) {
				var targets = [], target, isHover = type === "mouseout" || type === "mouseover", src = e.target || e.srcElement, dragging = false;
				while (src) {
					target = this._targets[stamp(src)];
					if (target && (type === "click" || type === "preclick") && this._draggableMoved(target)) {
						dragging = true;
						break;
					}
					if (target && target.listens(type, true)) {
						if (isHover && !isExternalTarget(src, e)) break;
						targets.push(target);
						if (isHover) break;
					}
					if (src === this._container) break;
					src = src.parentNode;
				}
				if (!targets.length && !dragging && !isHover && this.listens(type, true)) targets = [this];
				return targets;
			},
			_isClickDisabled: function(el) {
				while (el && el !== this._container) {
					if (el["_leaflet_disable_click"]) return true;
					el = el.parentNode;
				}
			},
			_handleDOMEvent: function(e) {
				var el = e.target || e.srcElement;
				if (!this._loaded || el["_leaflet_disable_events"] || e.type === "click" && this._isClickDisabled(el)) return;
				var type = e.type;
				if (type === "mousedown") preventOutline(el);
				this._fireDOMEvent(e, type);
			},
			_mouseEvents: [
				"click",
				"dblclick",
				"mouseover",
				"mouseout",
				"contextmenu"
			],
			_fireDOMEvent: function(e, type, canvasTargets) {
				if (e.type === "click") {
					var synth = extend({}, e);
					synth.type = "preclick";
					this._fireDOMEvent(synth, synth.type, canvasTargets);
				}
				var targets = this._findEventTargets(e, type);
				if (canvasTargets) {
					var filtered = [];
					for (var i = 0; i < canvasTargets.length; i++) if (canvasTargets[i].listens(type, true)) filtered.push(canvasTargets[i]);
					targets = filtered.concat(targets);
				}
				if (!targets.length) return;
				if (type === "contextmenu") preventDefault(e);
				var target = targets[0];
				var data = { originalEvent: e };
				if (e.type !== "keypress" && e.type !== "keydown" && e.type !== "keyup") {
					var isMarker = target.getLatLng && (!target._radius || target._radius <= 10);
					data.containerPoint = isMarker ? this.latLngToContainerPoint(target.getLatLng()) : this.mouseEventToContainerPoint(e);
					data.layerPoint = this.containerPointToLayerPoint(data.containerPoint);
					data.latlng = isMarker ? target.getLatLng() : this.layerPointToLatLng(data.layerPoint);
				}
				for (i = 0; i < targets.length; i++) {
					targets[i].fire(type, data, true);
					if (data.originalEvent._stopped || targets[i].options.bubblingMouseEvents === false && indexOf(this._mouseEvents, type) !== -1) return;
				}
			},
			_draggableMoved: function(obj) {
				obj = obj.dragging && obj.dragging.enabled() ? obj : this;
				return obj.dragging && obj.dragging.moved() || this.boxZoom && this.boxZoom.moved();
			},
			_clearHandlers: function() {
				for (var i = 0, len = this._handlers.length; i < len; i++) this._handlers[i].disable();
			},
			whenReady: function(callback, context) {
				if (this._loaded) callback.call(context || this, { target: this });
				else this.on("load", callback, context);
				return this;
			},
			_getMapPanePos: function() {
				return getPosition(this._mapPane) || new Point(0, 0);
			},
			_moved: function() {
				var pos = this._getMapPanePos();
				return pos && !pos.equals([0, 0]);
			},
			_getTopLeftPoint: function(center, zoom) {
				return (center && zoom !== void 0 ? this._getNewPixelOrigin(center, zoom) : this.getPixelOrigin()).subtract(this._getMapPanePos());
			},
			_getNewPixelOrigin: function(center, zoom) {
				var viewHalf = this.getSize()._divideBy(2);
				return this.project(center, zoom)._subtract(viewHalf)._add(this._getMapPanePos())._round();
			},
			_latLngToNewLayerPoint: function(latlng, zoom, center) {
				var topLeft = this._getNewPixelOrigin(center, zoom);
				return this.project(latlng, zoom)._subtract(topLeft);
			},
			_latLngBoundsToNewLayerBounds: function(latLngBounds, zoom, center) {
				var topLeft = this._getNewPixelOrigin(center, zoom);
				return toBounds([
					this.project(latLngBounds.getSouthWest(), zoom)._subtract(topLeft),
					this.project(latLngBounds.getNorthWest(), zoom)._subtract(topLeft),
					this.project(latLngBounds.getSouthEast(), zoom)._subtract(topLeft),
					this.project(latLngBounds.getNorthEast(), zoom)._subtract(topLeft)
				]);
			},
			_getCenterLayerPoint: function() {
				return this.containerPointToLayerPoint(this.getSize()._divideBy(2));
			},
			_getCenterOffset: function(latlng) {
				return this.latLngToLayerPoint(latlng).subtract(this._getCenterLayerPoint());
			},
			_limitCenter: function(center, zoom, bounds) {
				if (!bounds) return center;
				var centerPoint = this.project(center, zoom), viewHalf = this.getSize().divideBy(2), viewBounds = new Bounds(centerPoint.subtract(viewHalf), centerPoint.add(viewHalf)), offset = this._getBoundsOffset(viewBounds, bounds, zoom);
				if (Math.abs(offset.x) <= 1 && Math.abs(offset.y) <= 1) return center;
				return this.unproject(centerPoint.add(offset), zoom);
			},
			_limitOffset: function(offset, bounds) {
				if (!bounds) return offset;
				var viewBounds = this.getPixelBounds(), newBounds = new Bounds(viewBounds.min.add(offset), viewBounds.max.add(offset));
				return offset.add(this._getBoundsOffset(newBounds, bounds));
			},
			_getBoundsOffset: function(pxBounds, maxBounds, zoom) {
				var projectedMaxBounds = toBounds(this.project(maxBounds.getNorthEast(), zoom), this.project(maxBounds.getSouthWest(), zoom)), minOffset = projectedMaxBounds.min.subtract(pxBounds.min), maxOffset = projectedMaxBounds.max.subtract(pxBounds.max);
				return new Point(this._rebound(minOffset.x, -maxOffset.x), this._rebound(minOffset.y, -maxOffset.y));
			},
			_rebound: function(left, right) {
				return left + right > 0 ? Math.round(left - right) / 2 : Math.max(0, Math.ceil(left)) - Math.max(0, Math.floor(right));
			},
			_limitZoom: function(zoom) {
				var min = this.getMinZoom(), max = this.getMaxZoom(), snap = Browser.any3d ? this.options.zoomSnap : 1;
				if (snap) zoom = Math.round(zoom / snap) * snap;
				return Math.max(min, Math.min(max, zoom));
			},
			_onPanTransitionStep: function() {
				this.fire("move");
			},
			_onPanTransitionEnd: function() {
				removeClass(this._mapPane, "leaflet-pan-anim");
				this.fire("moveend");
			},
			_tryAnimatedPan: function(center, options) {
				var offset = this._getCenterOffset(center)._trunc();
				if ((options && options.animate) !== true && !this.getSize().contains(offset)) return false;
				this.panBy(offset, options);
				return true;
			},
			_createAnimProxy: function() {
				var proxy = this._proxy = create$1("div", "leaflet-proxy leaflet-zoom-animated");
				this._panes.mapPane.appendChild(proxy);
				this.on("zoomanim", function(e) {
					var prop = TRANSFORM, transform = this._proxy.style[prop];
					setTransform(this._proxy, this.project(e.center, e.zoom), this.getZoomScale(e.zoom, 1));
					if (transform === this._proxy.style[prop] && this._animatingZoom) this._onZoomTransitionEnd();
				}, this);
				this.on("load moveend", this._animMoveEnd, this);
				this._on("unload", this._destroyAnimProxy, this);
			},
			_destroyAnimProxy: function() {
				remove(this._proxy);
				this.off("load moveend", this._animMoveEnd, this);
				delete this._proxy;
			},
			_animMoveEnd: function() {
				var c = this.getCenter(), z = this.getZoom();
				setTransform(this._proxy, this.project(c, z), this.getZoomScale(z, 1));
			},
			_catchTransitionEnd: function(e) {
				if (this._animatingZoom && e.propertyName.indexOf("transform") >= 0) this._onZoomTransitionEnd();
			},
			_nothingToAnimate: function() {
				return !this._container.getElementsByClassName("leaflet-zoom-animated").length;
			},
			_tryAnimatedZoom: function(center, zoom, options) {
				if (this._animatingZoom) return true;
				options = options || {};
				if (!this._zoomAnimated || options.animate === false || this._nothingToAnimate() || Math.abs(zoom - this._zoom) > this.options.zoomAnimationThreshold) return false;
				var scale = this.getZoomScale(zoom), offset = this._getCenterOffset(center)._divideBy(1 - 1 / scale);
				if (options.animate !== true && !this.getSize().contains(offset)) return false;
				requestAnimFrame(function() {
					this._moveStart(true, options.noMoveStart || false)._animateZoom(center, zoom, true);
				}, this);
				return true;
			},
			_animateZoom: function(center, zoom, startAnim, noUpdate) {
				if (!this._mapPane) return;
				if (startAnim) {
					this._animatingZoom = true;
					this._animateToCenter = center;
					this._animateToZoom = zoom;
					addClass(this._mapPane, "leaflet-zoom-anim");
				}
				this.fire("zoomanim", {
					center,
					zoom,
					noUpdate
				});
				if (!this._tempFireZoomEvent) this._tempFireZoomEvent = this._zoom !== this._animateToZoom;
				this._move(this._animateToCenter, this._animateToZoom, void 0, true);
				setTimeout(bind(this._onZoomTransitionEnd, this), 250);
			},
			_onZoomTransitionEnd: function() {
				if (!this._animatingZoom) return;
				if (this._mapPane) removeClass(this._mapPane, "leaflet-zoom-anim");
				this._animatingZoom = false;
				this._move(this._animateToCenter, this._animateToZoom, void 0, true);
				if (this._tempFireZoomEvent) this.fire("zoom");
				delete this._tempFireZoomEvent;
				this.fire("move");
				this._moveEnd(true);
			}
		});
		function createMap(id, options) {
			return new Map(id, options);
		}
		var Control = Class.extend({
			options: { position: "topright" },
			initialize: function(options) {
				setOptions(this, options);
			},
			getPosition: function() {
				return this.options.position;
			},
			setPosition: function(position) {
				var map = this._map;
				if (map) map.removeControl(this);
				this.options.position = position;
				if (map) map.addControl(this);
				return this;
			},
			getContainer: function() {
				return this._container;
			},
			addTo: function(map) {
				this.remove();
				this._map = map;
				var container = this._container = this.onAdd(map), pos = this.getPosition(), corner = map._controlCorners[pos];
				addClass(container, "leaflet-control");
				if (pos.indexOf("bottom") !== -1) corner.insertBefore(container, corner.firstChild);
				else corner.appendChild(container);
				this._map.on("unload", this.remove, this);
				return this;
			},
			remove: function() {
				if (!this._map) return this;
				remove(this._container);
				if (this.onRemove) this.onRemove(this._map);
				this._map.off("unload", this.remove, this);
				this._map = null;
				return this;
			},
			_refocusOnMap: function(e) {
				if (this._map && e && e.screenX > 0 && e.screenY > 0) this._map.getContainer().focus();
			}
		});
		var control = function(options) {
			return new Control(options);
		};
		Map.include({
			addControl: function(control) {
				control.addTo(this);
				return this;
			},
			removeControl: function(control) {
				control.remove();
				return this;
			},
			_initControlPos: function() {
				var corners = this._controlCorners = {}, l = "leaflet-", container = this._controlContainer = create$1("div", l + "control-container", this._container);
				function createCorner(vSide, hSide) {
					var className = l + vSide + " " + l + hSide;
					corners[vSide + hSide] = create$1("div", className, container);
				}
				createCorner("top", "left");
				createCorner("top", "right");
				createCorner("bottom", "left");
				createCorner("bottom", "right");
			},
			_clearControlPos: function() {
				for (var i in this._controlCorners) remove(this._controlCorners[i]);
				remove(this._controlContainer);
				delete this._controlCorners;
				delete this._controlContainer;
			}
		});
		var Layers = Control.extend({
			options: {
				collapsed: true,
				position: "topright",
				autoZIndex: true,
				hideSingleBase: false,
				sortLayers: false,
				sortFunction: function(layerA, layerB, nameA, nameB) {
					return nameA < nameB ? -1 : nameB < nameA ? 1 : 0;
				}
			},
			initialize: function(baseLayers, overlays, options) {
				setOptions(this, options);
				this._layerControlInputs = [];
				this._layers = [];
				this._lastZIndex = 0;
				this._handlingClick = false;
				this._preventClick = false;
				for (var i in baseLayers) this._addLayer(baseLayers[i], i);
				for (i in overlays) this._addLayer(overlays[i], i, true);
			},
			onAdd: function(map) {
				this._initLayout();
				this._update();
				this._map = map;
				map.on("zoomend", this._checkDisabledLayers, this);
				for (var i = 0; i < this._layers.length; i++) this._layers[i].layer.on("add remove", this._onLayerChange, this);
				return this._container;
			},
			addTo: function(map) {
				Control.prototype.addTo.call(this, map);
				return this._expandIfNotCollapsed();
			},
			onRemove: function() {
				this._map.off("zoomend", this._checkDisabledLayers, this);
				for (var i = 0; i < this._layers.length; i++) this._layers[i].layer.off("add remove", this._onLayerChange, this);
			},
			addBaseLayer: function(layer, name) {
				this._addLayer(layer, name);
				return this._map ? this._update() : this;
			},
			addOverlay: function(layer, name) {
				this._addLayer(layer, name, true);
				return this._map ? this._update() : this;
			},
			removeLayer: function(layer) {
				layer.off("add remove", this._onLayerChange, this);
				var obj = this._getLayer(stamp(layer));
				if (obj) this._layers.splice(this._layers.indexOf(obj), 1);
				return this._map ? this._update() : this;
			},
			expand: function() {
				addClass(this._container, "leaflet-control-layers-expanded");
				this._section.style.height = null;
				var acceptableHeight = this._map.getSize().y - (this._container.offsetTop + 50);
				if (acceptableHeight < this._section.clientHeight) {
					addClass(this._section, "leaflet-control-layers-scrollbar");
					this._section.style.height = acceptableHeight + "px";
				} else removeClass(this._section, "leaflet-control-layers-scrollbar");
				this._checkDisabledLayers();
				return this;
			},
			collapse: function() {
				removeClass(this._container, "leaflet-control-layers-expanded");
				return this;
			},
			_initLayout: function() {
				var className = "leaflet-control-layers", container = this._container = create$1("div", className), collapsed = this.options.collapsed;
				container.setAttribute("aria-haspopup", true);
				disableClickPropagation(container);
				disableScrollPropagation(container);
				var section = this._section = create$1("section", className + "-list");
				if (collapsed) {
					this._map.on("click", this.collapse, this);
					on(container, {
						mouseenter: this._expandSafely,
						mouseleave: this.collapse
					}, this);
				}
				var link = this._layersLink = create$1("a", className + "-toggle", container);
				link.href = "#";
				link.title = "Layers";
				link.setAttribute("role", "button");
				on(link, {
					keydown: function(e) {
						if (e.keyCode === 13) this._expandSafely();
					},
					click: function(e) {
						preventDefault(e);
						this._expandSafely();
					}
				}, this);
				if (!collapsed) this.expand();
				this._baseLayersList = create$1("div", className + "-base", section);
				this._separator = create$1("div", className + "-separator", section);
				this._overlaysList = create$1("div", className + "-overlays", section);
				container.appendChild(section);
			},
			_getLayer: function(id) {
				for (var i = 0; i < this._layers.length; i++) if (this._layers[i] && stamp(this._layers[i].layer) === id) return this._layers[i];
			},
			_addLayer: function(layer, name, overlay) {
				if (this._map) layer.on("add remove", this._onLayerChange, this);
				this._layers.push({
					layer,
					name,
					overlay
				});
				if (this.options.sortLayers) this._layers.sort(bind(function(a, b) {
					return this.options.sortFunction(a.layer, b.layer, a.name, b.name);
				}, this));
				if (this.options.autoZIndex && layer.setZIndex) {
					this._lastZIndex++;
					layer.setZIndex(this._lastZIndex);
				}
				this._expandIfNotCollapsed();
			},
			_update: function() {
				if (!this._container) return this;
				empty(this._baseLayersList);
				empty(this._overlaysList);
				this._layerControlInputs = [];
				var baseLayersPresent, overlaysPresent, i, obj, baseLayersCount = 0;
				for (i = 0; i < this._layers.length; i++) {
					obj = this._layers[i];
					this._addItem(obj);
					overlaysPresent = overlaysPresent || obj.overlay;
					baseLayersPresent = baseLayersPresent || !obj.overlay;
					baseLayersCount += !obj.overlay ? 1 : 0;
				}
				if (this.options.hideSingleBase) {
					baseLayersPresent = baseLayersPresent && baseLayersCount > 1;
					this._baseLayersList.style.display = baseLayersPresent ? "" : "none";
				}
				this._separator.style.display = overlaysPresent && baseLayersPresent ? "" : "none";
				return this;
			},
			_onLayerChange: function(e) {
				if (!this._handlingClick) this._update();
				var obj = this._getLayer(stamp(e.target));
				var type = obj.overlay ? e.type === "add" ? "overlayadd" : "overlayremove" : e.type === "add" ? "baselayerchange" : null;
				if (type) this._map.fire(type, obj);
			},
			_createRadioElement: function(name, checked) {
				var radioHtml = "<input type=\"radio\" class=\"leaflet-control-layers-selector\" name=\"" + name + "\"" + (checked ? " checked=\"checked\"" : "") + "/>";
				var radioFragment = document.createElement("div");
				radioFragment.innerHTML = radioHtml;
				return radioFragment.firstChild;
			},
			_addItem: function(obj) {
				var label = document.createElement("label"), checked = this._map.hasLayer(obj.layer), input;
				if (obj.overlay) {
					input = document.createElement("input");
					input.type = "checkbox";
					input.className = "leaflet-control-layers-selector";
					input.defaultChecked = checked;
				} else input = this._createRadioElement("leaflet-base-layers_" + stamp(this), checked);
				this._layerControlInputs.push(input);
				input.layerId = stamp(obj.layer);
				on(input, "click", this._onInputClick, this);
				var name = document.createElement("span");
				name.innerHTML = " " + obj.name;
				var holder = document.createElement("span");
				label.appendChild(holder);
				holder.appendChild(input);
				holder.appendChild(name);
				(obj.overlay ? this._overlaysList : this._baseLayersList).appendChild(label);
				this._checkDisabledLayers();
				return label;
			},
			_onInputClick: function() {
				if (this._preventClick) return;
				var inputs = this._layerControlInputs, input, layer;
				var addedLayers = [], removedLayers = [];
				this._handlingClick = true;
				for (var i = inputs.length - 1; i >= 0; i--) {
					input = inputs[i];
					layer = this._getLayer(input.layerId).layer;
					if (input.checked) addedLayers.push(layer);
					else if (!input.checked) removedLayers.push(layer);
				}
				for (i = 0; i < removedLayers.length; i++) if (this._map.hasLayer(removedLayers[i])) this._map.removeLayer(removedLayers[i]);
				for (i = 0; i < addedLayers.length; i++) if (!this._map.hasLayer(addedLayers[i])) this._map.addLayer(addedLayers[i]);
				this._handlingClick = false;
				this._refocusOnMap();
			},
			_checkDisabledLayers: function() {
				var inputs = this._layerControlInputs, input, layer, zoom = this._map.getZoom();
				for (var i = inputs.length - 1; i >= 0; i--) {
					input = inputs[i];
					layer = this._getLayer(input.layerId).layer;
					input.disabled = layer.options.minZoom !== void 0 && zoom < layer.options.minZoom || layer.options.maxZoom !== void 0 && zoom > layer.options.maxZoom;
				}
			},
			_expandIfNotCollapsed: function() {
				if (this._map && !this.options.collapsed) this.expand();
				return this;
			},
			_expandSafely: function() {
				var section = this._section;
				this._preventClick = true;
				on(section, "click", preventDefault);
				this.expand();
				var that = this;
				setTimeout(function() {
					off(section, "click", preventDefault);
					that._preventClick = false;
				});
			}
		});
		var layers = function(baseLayers, overlays, options) {
			return new Layers(baseLayers, overlays, options);
		};
		var Zoom = Control.extend({
			options: {
				position: "topleft",
				zoomInText: "<span aria-hidden=\"true\">+</span>",
				zoomInTitle: "Zoom in",
				zoomOutText: "<span aria-hidden=\"true\">&#x2212;</span>",
				zoomOutTitle: "Zoom out"
			},
			onAdd: function(map) {
				var zoomName = "leaflet-control-zoom", container = create$1("div", zoomName + " leaflet-bar"), options = this.options;
				this._zoomInButton = this._createButton(options.zoomInText, options.zoomInTitle, zoomName + "-in", container, this._zoomIn);
				this._zoomOutButton = this._createButton(options.zoomOutText, options.zoomOutTitle, zoomName + "-out", container, this._zoomOut);
				this._updateDisabled();
				map.on("zoomend zoomlevelschange", this._updateDisabled, this);
				return container;
			},
			onRemove: function(map) {
				map.off("zoomend zoomlevelschange", this._updateDisabled, this);
			},
			disable: function() {
				this._disabled = true;
				this._updateDisabled();
				return this;
			},
			enable: function() {
				this._disabled = false;
				this._updateDisabled();
				return this;
			},
			_zoomIn: function(e) {
				if (!this._disabled && this._map._zoom < this._map.getMaxZoom()) this._map.zoomIn(this._map.options.zoomDelta * (e.shiftKey ? 3 : 1));
			},
			_zoomOut: function(e) {
				if (!this._disabled && this._map._zoom > this._map.getMinZoom()) this._map.zoomOut(this._map.options.zoomDelta * (e.shiftKey ? 3 : 1));
			},
			_createButton: function(html, title, className, container, fn) {
				var link = create$1("a", className, container);
				link.innerHTML = html;
				link.href = "#";
				link.title = title;
				link.setAttribute("role", "button");
				link.setAttribute("aria-label", title);
				disableClickPropagation(link);
				on(link, "click", stop);
				on(link, "click", fn, this);
				on(link, "click", this._refocusOnMap, this);
				return link;
			},
			_updateDisabled: function() {
				var map = this._map, className = "leaflet-disabled";
				removeClass(this._zoomInButton, className);
				removeClass(this._zoomOutButton, className);
				this._zoomInButton.setAttribute("aria-disabled", "false");
				this._zoomOutButton.setAttribute("aria-disabled", "false");
				if (this._disabled || map._zoom === map.getMinZoom()) {
					addClass(this._zoomOutButton, className);
					this._zoomOutButton.setAttribute("aria-disabled", "true");
				}
				if (this._disabled || map._zoom === map.getMaxZoom()) {
					addClass(this._zoomInButton, className);
					this._zoomInButton.setAttribute("aria-disabled", "true");
				}
			}
		});
		Map.mergeOptions({ zoomControl: true });
		Map.addInitHook(function() {
			if (this.options.zoomControl) {
				this.zoomControl = new Zoom();
				this.addControl(this.zoomControl);
			}
		});
		var zoom = function(options) {
			return new Zoom(options);
		};
		var Scale = Control.extend({
			options: {
				position: "bottomleft",
				maxWidth: 100,
				metric: true,
				imperial: true
			},
			onAdd: function(map) {
				var className = "leaflet-control-scale", container = create$1("div", className), options = this.options;
				this._addScales(options, className + "-line", container);
				map.on(options.updateWhenIdle ? "moveend" : "move", this._update, this);
				map.whenReady(this._update, this);
				return container;
			},
			onRemove: function(map) {
				map.off(this.options.updateWhenIdle ? "moveend" : "move", this._update, this);
			},
			_addScales: function(options, className, container) {
				if (options.metric) this._mScale = create$1("div", className, container);
				if (options.imperial) this._iScale = create$1("div", className, container);
			},
			_update: function() {
				var map = this._map, y = map.getSize().y / 2;
				var maxMeters = map.distance(map.containerPointToLatLng([0, y]), map.containerPointToLatLng([this.options.maxWidth, y]));
				this._updateScales(maxMeters);
			},
			_updateScales: function(maxMeters) {
				if (this.options.metric && maxMeters) this._updateMetric(maxMeters);
				if (this.options.imperial && maxMeters) this._updateImperial(maxMeters);
			},
			_updateMetric: function(maxMeters) {
				var meters = this._getRoundNum(maxMeters), label = meters < 1e3 ? meters + " m" : meters / 1e3 + " km";
				this._updateScale(this._mScale, label, meters / maxMeters);
			},
			_updateImperial: function(maxMeters) {
				var maxFeet = maxMeters * 3.2808399, maxMiles, miles, feet;
				if (maxFeet > 5280) {
					maxMiles = maxFeet / 5280;
					miles = this._getRoundNum(maxMiles);
					this._updateScale(this._iScale, miles + " mi", miles / maxMiles);
				} else {
					feet = this._getRoundNum(maxFeet);
					this._updateScale(this._iScale, feet + " ft", feet / maxFeet);
				}
			},
			_updateScale: function(scale, text, ratio) {
				scale.style.width = Math.round(this.options.maxWidth * ratio) + "px";
				scale.innerHTML = text;
			},
			_getRoundNum: function(num) {
				var pow10 = Math.pow(10, (Math.floor(num) + "").length - 1), d = num / pow10;
				d = d >= 10 ? 10 : d >= 5 ? 5 : d >= 3 ? 3 : d >= 2 ? 2 : 1;
				return pow10 * d;
			}
		});
		var scale = function(options) {
			return new Scale(options);
		};
		var Attribution = Control.extend({
			options: {
				position: "bottomright",
				prefix: "<a href=\"https://leafletjs.com\" title=\"A JavaScript library for interactive maps\">" + (Browser.inlineSvg ? "<svg aria-hidden=\"true\" xmlns=\"http://www.w3.org/2000/svg\" width=\"12\" height=\"8\" viewBox=\"0 0 12 8\" class=\"leaflet-attribution-flag\"><path fill=\"#4C7BE1\" d=\"M0 0h12v4H0z\"/><path fill=\"#FFD500\" d=\"M0 4h12v3H0z\"/><path fill=\"#E0BC00\" d=\"M0 7h12v1H0z\"/></svg> " : "") + "Leaflet</a>"
			},
			initialize: function(options) {
				setOptions(this, options);
				this._attributions = {};
			},
			onAdd: function(map) {
				map.attributionControl = this;
				this._container = create$1("div", "leaflet-control-attribution");
				disableClickPropagation(this._container);
				for (var i in map._layers) if (map._layers[i].getAttribution) this.addAttribution(map._layers[i].getAttribution());
				this._update();
				map.on("layeradd", this._addAttribution, this);
				return this._container;
			},
			onRemove: function(map) {
				map.off("layeradd", this._addAttribution, this);
			},
			_addAttribution: function(ev) {
				if (ev.layer.getAttribution) {
					this.addAttribution(ev.layer.getAttribution());
					ev.layer.once("remove", function() {
						this.removeAttribution(ev.layer.getAttribution());
					}, this);
				}
			},
			setPrefix: function(prefix) {
				this.options.prefix = prefix;
				this._update();
				return this;
			},
			addAttribution: function(text) {
				if (!text) return this;
				if (!this._attributions[text]) this._attributions[text] = 0;
				this._attributions[text]++;
				this._update();
				return this;
			},
			removeAttribution: function(text) {
				if (!text) return this;
				if (this._attributions[text]) {
					this._attributions[text]--;
					this._update();
				}
				return this;
			},
			_update: function() {
				if (!this._map) return;
				var attribs = [];
				for (var i in this._attributions) if (this._attributions[i]) attribs.push(i);
				var prefixAndAttribs = [];
				if (this.options.prefix) prefixAndAttribs.push(this.options.prefix);
				if (attribs.length) prefixAndAttribs.push(attribs.join(", "));
				this._container.innerHTML = prefixAndAttribs.join(" <span aria-hidden=\"true\">|</span> ");
			}
		});
		Map.mergeOptions({ attributionControl: true });
		Map.addInitHook(function() {
			if (this.options.attributionControl) new Attribution().addTo(this);
		});
		var attribution = function(options) {
			return new Attribution(options);
		};
		Control.Layers = Layers;
		Control.Zoom = Zoom;
		Control.Scale = Scale;
		Control.Attribution = Attribution;
		control.layers = layers;
		control.zoom = zoom;
		control.scale = scale;
		control.attribution = attribution;
		var Handler = Class.extend({
			initialize: function(map) {
				this._map = map;
			},
			enable: function() {
				if (this._enabled) return this;
				this._enabled = true;
				this.addHooks();
				return this;
			},
			disable: function() {
				if (!this._enabled) return this;
				this._enabled = false;
				this.removeHooks();
				return this;
			},
			enabled: function() {
				return !!this._enabled;
			}
		});
		Handler.addTo = function(map, name) {
			map.addHandler(name, this);
			return this;
		};
		var Mixin = { Events };
		var START = Browser.touch ? "touchstart mousedown" : "mousedown";
		var Draggable = Evented.extend({
			options: { clickTolerance: 3 },
			initialize: function(element, dragStartTarget, preventOutline, options) {
				setOptions(this, options);
				this._element = element;
				this._dragStartTarget = dragStartTarget || element;
				this._preventOutline = preventOutline;
			},
			enable: function() {
				if (this._enabled) return;
				on(this._dragStartTarget, START, this._onDown, this);
				this._enabled = true;
			},
			disable: function() {
				if (!this._enabled) return;
				if (Draggable._dragging === this) this.finishDrag(true);
				off(this._dragStartTarget, START, this._onDown, this);
				this._enabled = false;
				this._moved = false;
			},
			_onDown: function(e) {
				if (!this._enabled) return;
				this._moved = false;
				if (hasClass(this._element, "leaflet-zoom-anim")) return;
				if (e.touches && e.touches.length !== 1) {
					if (Draggable._dragging === this) this.finishDrag();
					return;
				}
				if (Draggable._dragging || e.shiftKey || e.which !== 1 && e.button !== 1 && !e.touches) return;
				Draggable._dragging = this;
				if (this._preventOutline) preventOutline(this._element);
				disableImageDrag();
				disableTextSelection();
				if (this._moving) return;
				this.fire("down");
				var first = e.touches ? e.touches[0] : e, sizedParent = getSizedParentNode(this._element);
				this._startPoint = new Point(first.clientX, first.clientY);
				this._startPos = getPosition(this._element);
				this._parentScale = getScale(sizedParent);
				var mouseevent = e.type === "mousedown";
				on(document, mouseevent ? "mousemove" : "touchmove", this._onMove, this);
				on(document, mouseevent ? "mouseup" : "touchend touchcancel", this._onUp, this);
			},
			_onMove: function(e) {
				if (!this._enabled) return;
				if (e.touches && e.touches.length > 1) {
					this._moved = true;
					return;
				}
				var first = e.touches && e.touches.length === 1 ? e.touches[0] : e, offset = new Point(first.clientX, first.clientY)._subtract(this._startPoint);
				if (!offset.x && !offset.y) return;
				if (Math.abs(offset.x) + Math.abs(offset.y) < this.options.clickTolerance) return;
				offset.x /= this._parentScale.x;
				offset.y /= this._parentScale.y;
				preventDefault(e);
				if (!this._moved) {
					this.fire("dragstart");
					this._moved = true;
					addClass(document.body, "leaflet-dragging");
					this._lastTarget = e.target || e.srcElement;
					if (window.SVGElementInstance && this._lastTarget instanceof window.SVGElementInstance) this._lastTarget = this._lastTarget.correspondingUseElement;
					addClass(this._lastTarget, "leaflet-drag-target");
				}
				this._newPos = this._startPos.add(offset);
				this._moving = true;
				this._lastEvent = e;
				this._updatePosition();
			},
			_updatePosition: function() {
				var e = { originalEvent: this._lastEvent };
				this.fire("predrag", e);
				setPosition(this._element, this._newPos);
				this.fire("drag", e);
			},
			_onUp: function() {
				if (!this._enabled) return;
				this.finishDrag();
			},
			finishDrag: function(noInertia) {
				removeClass(document.body, "leaflet-dragging");
				if (this._lastTarget) {
					removeClass(this._lastTarget, "leaflet-drag-target");
					this._lastTarget = null;
				}
				off(document, "mousemove touchmove", this._onMove, this);
				off(document, "mouseup touchend touchcancel", this._onUp, this);
				enableImageDrag();
				enableTextSelection();
				var fireDragend = this._moved && this._moving;
				this._moving = false;
				Draggable._dragging = false;
				if (fireDragend) this.fire("dragend", {
					noInertia,
					distance: this._newPos.distanceTo(this._startPos)
				});
			}
		});
		function clipPolygon(points, bounds, round) {
			var clippedPoints, edges = [
				1,
				4,
				2,
				8
			], i = 0, j, k, a, b, len = points.length, edge, p;
			for (; i < len; i++) points[i]._code = _getBitCode(points[i], bounds);
			for (k = 0; k < 4; k++) {
				edge = edges[k];
				clippedPoints = [];
				for (i = 0, len = points.length, j = len - 1; i < len; j = i++) {
					a = points[i];
					b = points[j];
					if (!(a._code & edge)) {
						if (b._code & edge) {
							p = _getEdgeIntersection(b, a, edge, bounds, round);
							p._code = _getBitCode(p, bounds);
							clippedPoints.push(p);
						}
						clippedPoints.push(a);
					} else if (!(b._code & edge)) {
						p = _getEdgeIntersection(b, a, edge, bounds, round);
						p._code = _getBitCode(p, bounds);
						clippedPoints.push(p);
					}
				}
				points = clippedPoints;
			}
			return points;
		}
		function polygonCenter(latlngs, crs) {
			var i, j, p1, p2, f, area, x, y, center;
			if (!latlngs || latlngs.length === 0) throw new Error("latlngs not passed");
			if (!isFlat(latlngs)) {
				console.warn("latlngs are not flat! Only the first ring will be used");
				latlngs = latlngs[0];
			}
			var centroidLatLng = toLatLng([0, 0]);
			var bounds = toLatLngBounds(latlngs);
			if (bounds.getNorthWest().distanceTo(bounds.getSouthWest()) * bounds.getNorthEast().distanceTo(bounds.getNorthWest()) < 1700) centroidLatLng = centroid(latlngs);
			var len = latlngs.length;
			var points = [];
			for (i = 0; i < len; i++) {
				var latlng = toLatLng(latlngs[i]);
				points.push(crs.project(toLatLng([latlng.lat - centroidLatLng.lat, latlng.lng - centroidLatLng.lng])));
			}
			area = x = y = 0;
			for (i = 0, j = len - 1; i < len; j = i++) {
				p1 = points[i];
				p2 = points[j];
				f = p1.y * p2.x - p2.y * p1.x;
				x += (p1.x + p2.x) * f;
				y += (p1.y + p2.y) * f;
				area += f * 3;
			}
			if (area === 0) center = points[0];
			else center = [x / area, y / area];
			var latlngCenter = crs.unproject(toPoint(center));
			return toLatLng([latlngCenter.lat + centroidLatLng.lat, latlngCenter.lng + centroidLatLng.lng]);
		}
		function centroid(coords) {
			var latSum = 0;
			var lngSum = 0;
			var len = 0;
			for (var i = 0; i < coords.length; i++) {
				var latlng = toLatLng(coords[i]);
				latSum += latlng.lat;
				lngSum += latlng.lng;
				len++;
			}
			return toLatLng([latSum / len, lngSum / len]);
		}
		var PolyUtil = {
			__proto__: null,
			clipPolygon,
			polygonCenter,
			centroid
		};
		function simplify(points, tolerance) {
			if (!tolerance || !points.length) return points.slice();
			var sqTolerance = tolerance * tolerance;
			points = _reducePoints(points, sqTolerance);
			points = _simplifyDP(points, sqTolerance);
			return points;
		}
		function pointToSegmentDistance(p, p1, p2) {
			return Math.sqrt(_sqClosestPointOnSegment(p, p1, p2, true));
		}
		function closestPointOnSegment(p, p1, p2) {
			return _sqClosestPointOnSegment(p, p1, p2);
		}
		function _simplifyDP(points, sqTolerance) {
			var len = points.length, markers = new (typeof Uint8Array !== "undefined" ? Uint8Array : Array)(len);
			markers[0] = markers[len - 1] = 1;
			_simplifyDPStep(points, markers, sqTolerance, 0, len - 1);
			var i, newPoints = [];
			for (i = 0; i < len; i++) if (markers[i]) newPoints.push(points[i]);
			return newPoints;
		}
		function _simplifyDPStep(points, markers, sqTolerance, first, last) {
			var maxSqDist = 0, index, i = first + 1, sqDist;
			for (; i <= last - 1; i++) {
				sqDist = _sqClosestPointOnSegment(points[i], points[first], points[last], true);
				if (sqDist > maxSqDist) {
					index = i;
					maxSqDist = sqDist;
				}
			}
			if (maxSqDist > sqTolerance) {
				markers[index] = 1;
				_simplifyDPStep(points, markers, sqTolerance, first, index);
				_simplifyDPStep(points, markers, sqTolerance, index, last);
			}
		}
		function _reducePoints(points, sqTolerance) {
			var reducedPoints = [points[0]];
			for (var i = 1, prev = 0, len = points.length; i < len; i++) if (_sqDist(points[i], points[prev]) > sqTolerance) {
				reducedPoints.push(points[i]);
				prev = i;
			}
			if (prev < len - 1) reducedPoints.push(points[len - 1]);
			return reducedPoints;
		}
		var _lastCode;
		function clipSegment(a, b, bounds, useLastCode, round) {
			var codeA = useLastCode ? _lastCode : _getBitCode(a, bounds), codeB = _getBitCode(b, bounds), codeOut, p, newCode;
			_lastCode = codeB;
			while (true) {
				if (!(codeA | codeB)) return [a, b];
				if (codeA & codeB) return false;
				codeOut = codeA || codeB;
				p = _getEdgeIntersection(a, b, codeOut, bounds, round);
				newCode = _getBitCode(p, bounds);
				if (codeOut === codeA) {
					a = p;
					codeA = newCode;
				} else {
					b = p;
					codeB = newCode;
				}
			}
		}
		function _getEdgeIntersection(a, b, code, bounds, round) {
			var dx = b.x - a.x, dy = b.y - a.y, min = bounds.min, max = bounds.max, x, y;
			if (code & 8) {
				x = a.x + dx * (max.y - a.y) / dy;
				y = max.y;
			} else if (code & 4) {
				x = a.x + dx * (min.y - a.y) / dy;
				y = min.y;
			} else if (code & 2) {
				x = max.x;
				y = a.y + dy * (max.x - a.x) / dx;
			} else if (code & 1) {
				x = min.x;
				y = a.y + dy * (min.x - a.x) / dx;
			}
			return new Point(x, y, round);
		}
		function _getBitCode(p, bounds) {
			var code = 0;
			if (p.x < bounds.min.x) code |= 1;
			else if (p.x > bounds.max.x) code |= 2;
			if (p.y < bounds.min.y) code |= 4;
			else if (p.y > bounds.max.y) code |= 8;
			return code;
		}
		function _sqDist(p1, p2) {
			var dx = p2.x - p1.x, dy = p2.y - p1.y;
			return dx * dx + dy * dy;
		}
		function _sqClosestPointOnSegment(p, p1, p2, sqDist) {
			var x = p1.x, y = p1.y, dx = p2.x - x, dy = p2.y - y, dot = dx * dx + dy * dy, t;
			if (dot > 0) {
				t = ((p.x - x) * dx + (p.y - y) * dy) / dot;
				if (t > 1) {
					x = p2.x;
					y = p2.y;
				} else if (t > 0) {
					x += dx * t;
					y += dy * t;
				}
			}
			dx = p.x - x;
			dy = p.y - y;
			return sqDist ? dx * dx + dy * dy : new Point(x, y);
		}
		function isFlat(latlngs) {
			return !isArray(latlngs[0]) || typeof latlngs[0][0] !== "object" && typeof latlngs[0][0] !== "undefined";
		}
		function _flat(latlngs) {
			console.warn("Deprecated use of _flat, please use L.LineUtil.isFlat instead.");
			return isFlat(latlngs);
		}
		function polylineCenter(latlngs, crs) {
			var i, halfDist, segDist, dist, p1, p2, ratio, center;
			if (!latlngs || latlngs.length === 0) throw new Error("latlngs not passed");
			if (!isFlat(latlngs)) {
				console.warn("latlngs are not flat! Only the first ring will be used");
				latlngs = latlngs[0];
			}
			var centroidLatLng = toLatLng([0, 0]);
			var bounds = toLatLngBounds(latlngs);
			if (bounds.getNorthWest().distanceTo(bounds.getSouthWest()) * bounds.getNorthEast().distanceTo(bounds.getNorthWest()) < 1700) centroidLatLng = centroid(latlngs);
			var len = latlngs.length;
			var points = [];
			for (i = 0; i < len; i++) {
				var latlng = toLatLng(latlngs[i]);
				points.push(crs.project(toLatLng([latlng.lat - centroidLatLng.lat, latlng.lng - centroidLatLng.lng])));
			}
			for (i = 0, halfDist = 0; i < len - 1; i++) halfDist += points[i].distanceTo(points[i + 1]) / 2;
			if (halfDist === 0) center = points[0];
			else for (i = 0, dist = 0; i < len - 1; i++) {
				p1 = points[i];
				p2 = points[i + 1];
				segDist = p1.distanceTo(p2);
				dist += segDist;
				if (dist > halfDist) {
					ratio = (dist - halfDist) / segDist;
					center = [p2.x - ratio * (p2.x - p1.x), p2.y - ratio * (p2.y - p1.y)];
					break;
				}
			}
			var latlngCenter = crs.unproject(toPoint(center));
			return toLatLng([latlngCenter.lat + centroidLatLng.lat, latlngCenter.lng + centroidLatLng.lng]);
		}
		var LineUtil = {
			__proto__: null,
			simplify,
			pointToSegmentDistance,
			closestPointOnSegment,
			clipSegment,
			_getEdgeIntersection,
			_getBitCode,
			_sqClosestPointOnSegment,
			isFlat,
			_flat,
			polylineCenter
		};
		var LonLat = {
			project: function(latlng) {
				return new Point(latlng.lng, latlng.lat);
			},
			unproject: function(point) {
				return new LatLng(point.y, point.x);
			},
			bounds: new Bounds([-180, -90], [180, 90])
		};
		var Mercator = {
			R: 6378137,
			R_MINOR: 6356752.314245179,
			bounds: new Bounds([-20037508.34279, -15496570.73972], [20037508.34279, 18764656.23138]),
			project: function(latlng) {
				var d = Math.PI / 180, r = this.R, y = latlng.lat * d, tmp = this.R_MINOR / r, e = Math.sqrt(1 - tmp * tmp), con = e * Math.sin(y);
				var ts = Math.tan(Math.PI / 4 - y / 2) / Math.pow((1 - con) / (1 + con), e / 2);
				y = -r * Math.log(Math.max(ts, 1e-10));
				return new Point(latlng.lng * d * r, y);
			},
			unproject: function(point) {
				var d = 180 / Math.PI, r = this.R, tmp = this.R_MINOR / r, e = Math.sqrt(1 - tmp * tmp), ts = Math.exp(-point.y / r), phi = Math.PI / 2 - 2 * Math.atan(ts);
				for (var i = 0, dphi = .1, con; i < 15 && Math.abs(dphi) > 1e-7; i++) {
					con = e * Math.sin(phi);
					con = Math.pow((1 - con) / (1 + con), e / 2);
					dphi = Math.PI / 2 - 2 * Math.atan(ts * con) - phi;
					phi += dphi;
				}
				return new LatLng(phi * d, point.x * d / r);
			}
		};
		var index = {
			__proto__: null,
			LonLat,
			Mercator,
			SphericalMercator
		};
		var EPSG3395 = extend({}, Earth, {
			code: "EPSG:3395",
			projection: Mercator,
			transformation: function() {
				var scale = .5 / (Math.PI * Mercator.R);
				return toTransformation(scale, .5, -scale, .5);
			}()
		});
		var EPSG4326 = extend({}, Earth, {
			code: "EPSG:4326",
			projection: LonLat,
			transformation: toTransformation(1 / 180, 1, -1 / 180, .5)
		});
		var Simple = extend({}, CRS, {
			projection: LonLat,
			transformation: toTransformation(1, 0, -1, 0),
			scale: function(zoom) {
				return Math.pow(2, zoom);
			},
			zoom: function(scale) {
				return Math.log(scale) / Math.LN2;
			},
			distance: function(latlng1, latlng2) {
				var dx = latlng2.lng - latlng1.lng, dy = latlng2.lat - latlng1.lat;
				return Math.sqrt(dx * dx + dy * dy);
			},
			infinite: true
		});
		CRS.Earth = Earth;
		CRS.EPSG3395 = EPSG3395;
		CRS.EPSG3857 = EPSG3857;
		CRS.EPSG900913 = EPSG900913;
		CRS.EPSG4326 = EPSG4326;
		CRS.Simple = Simple;
		var Layer = Evented.extend({
			options: {
				pane: "overlayPane",
				attribution: null,
				bubblingMouseEvents: true
			},
			addTo: function(map) {
				map.addLayer(this);
				return this;
			},
			remove: function() {
				return this.removeFrom(this._map || this._mapToAdd);
			},
			removeFrom: function(obj) {
				if (obj) obj.removeLayer(this);
				return this;
			},
			getPane: function(name) {
				return this._map.getPane(name ? this.options[name] || name : this.options.pane);
			},
			addInteractiveTarget: function(targetEl) {
				this._map._targets[stamp(targetEl)] = this;
				return this;
			},
			removeInteractiveTarget: function(targetEl) {
				delete this._map._targets[stamp(targetEl)];
				return this;
			},
			getAttribution: function() {
				return this.options.attribution;
			},
			_layerAdd: function(e) {
				var map = e.target;
				if (!map.hasLayer(this)) return;
				this._map = map;
				this._zoomAnimated = map._zoomAnimated;
				if (this.getEvents) {
					var events = this.getEvents();
					map.on(events, this);
					this.once("remove", function() {
						map.off(events, this);
					}, this);
				}
				this.onAdd(map);
				this.fire("add");
				map.fire("layeradd", { layer: this });
			}
		});
		Map.include({
			addLayer: function(layer) {
				if (!layer._layerAdd) throw new Error("The provided object is not a Layer.");
				var id = stamp(layer);
				if (this._layers[id]) return this;
				this._layers[id] = layer;
				layer._mapToAdd = this;
				if (layer.beforeAdd) layer.beforeAdd(this);
				this.whenReady(layer._layerAdd, layer);
				return this;
			},
			removeLayer: function(layer) {
				var id = stamp(layer);
				if (!this._layers[id]) return this;
				if (this._loaded) layer.onRemove(this);
				delete this._layers[id];
				if (this._loaded) {
					this.fire("layerremove", { layer });
					layer.fire("remove");
				}
				layer._map = layer._mapToAdd = null;
				return this;
			},
			hasLayer: function(layer) {
				return stamp(layer) in this._layers;
			},
			eachLayer: function(method, context) {
				for (var i in this._layers) method.call(context, this._layers[i]);
				return this;
			},
			_addLayers: function(layers) {
				layers = layers ? isArray(layers) ? layers : [layers] : [];
				for (var i = 0, len = layers.length; i < len; i++) this.addLayer(layers[i]);
			},
			_addZoomLimit: function(layer) {
				if (!isNaN(layer.options.maxZoom) || !isNaN(layer.options.minZoom)) {
					this._zoomBoundLayers[stamp(layer)] = layer;
					this._updateZoomLevels();
				}
			},
			_removeZoomLimit: function(layer) {
				var id = stamp(layer);
				if (this._zoomBoundLayers[id]) {
					delete this._zoomBoundLayers[id];
					this._updateZoomLevels();
				}
			},
			_updateZoomLevels: function() {
				var minZoom = 1e400, maxZoom = -1e400, oldZoomSpan = this._getZoomSpan();
				for (var i in this._zoomBoundLayers) {
					var options = this._zoomBoundLayers[i].options;
					minZoom = options.minZoom === void 0 ? minZoom : Math.min(minZoom, options.minZoom);
					maxZoom = options.maxZoom === void 0 ? maxZoom : Math.max(maxZoom, options.maxZoom);
				}
				this._layersMaxZoom = maxZoom === -1e400 ? void 0 : maxZoom;
				this._layersMinZoom = minZoom === 1e400 ? void 0 : minZoom;
				if (oldZoomSpan !== this._getZoomSpan()) this.fire("zoomlevelschange");
				if (this.options.maxZoom === void 0 && this._layersMaxZoom && this.getZoom() > this._layersMaxZoom) this.setZoom(this._layersMaxZoom);
				if (this.options.minZoom === void 0 && this._layersMinZoom && this.getZoom() < this._layersMinZoom) this.setZoom(this._layersMinZoom);
			}
		});
		var LayerGroup = Layer.extend({
			initialize: function(layers, options) {
				setOptions(this, options);
				this._layers = {};
				var i, len;
				if (layers) for (i = 0, len = layers.length; i < len; i++) this.addLayer(layers[i]);
			},
			addLayer: function(layer) {
				var id = this.getLayerId(layer);
				this._layers[id] = layer;
				if (this._map) this._map.addLayer(layer);
				return this;
			},
			removeLayer: function(layer) {
				var id = layer in this._layers ? layer : this.getLayerId(layer);
				if (this._map && this._layers[id]) this._map.removeLayer(this._layers[id]);
				delete this._layers[id];
				return this;
			},
			hasLayer: function(layer) {
				return (typeof layer === "number" ? layer : this.getLayerId(layer)) in this._layers;
			},
			clearLayers: function() {
				return this.eachLayer(this.removeLayer, this);
			},
			invoke: function(methodName) {
				var args = Array.prototype.slice.call(arguments, 1), i, layer;
				for (i in this._layers) {
					layer = this._layers[i];
					if (layer[methodName]) layer[methodName].apply(layer, args);
				}
				return this;
			},
			onAdd: function(map) {
				this.eachLayer(map.addLayer, map);
			},
			onRemove: function(map) {
				this.eachLayer(map.removeLayer, map);
			},
			eachLayer: function(method, context) {
				for (var i in this._layers) method.call(context, this._layers[i]);
				return this;
			},
			getLayer: function(id) {
				return this._layers[id];
			},
			getLayers: function() {
				var layers = [];
				this.eachLayer(layers.push, layers);
				return layers;
			},
			setZIndex: function(zIndex) {
				return this.invoke("setZIndex", zIndex);
			},
			getLayerId: function(layer) {
				return stamp(layer);
			}
		});
		var layerGroup = function(layers, options) {
			return new LayerGroup(layers, options);
		};
		var FeatureGroup = LayerGroup.extend({
			addLayer: function(layer) {
				if (this.hasLayer(layer)) return this;
				layer.addEventParent(this);
				LayerGroup.prototype.addLayer.call(this, layer);
				return this.fire("layeradd", { layer });
			},
			removeLayer: function(layer) {
				if (!this.hasLayer(layer)) return this;
				if (layer in this._layers) layer = this._layers[layer];
				layer.removeEventParent(this);
				LayerGroup.prototype.removeLayer.call(this, layer);
				return this.fire("layerremove", { layer });
			},
			setStyle: function(style) {
				return this.invoke("setStyle", style);
			},
			bringToFront: function() {
				return this.invoke("bringToFront");
			},
			bringToBack: function() {
				return this.invoke("bringToBack");
			},
			getBounds: function() {
				var bounds = new LatLngBounds();
				for (var id in this._layers) {
					var layer = this._layers[id];
					bounds.extend(layer.getBounds ? layer.getBounds() : layer.getLatLng());
				}
				return bounds;
			}
		});
		var featureGroup = function(layers, options) {
			return new FeatureGroup(layers, options);
		};
		var Icon = Class.extend({
			options: {
				popupAnchor: [0, 0],
				tooltipAnchor: [0, 0],
				crossOrigin: false
			},
			initialize: function(options) {
				setOptions(this, options);
			},
			createIcon: function(oldIcon) {
				return this._createIcon("icon", oldIcon);
			},
			createShadow: function(oldIcon) {
				return this._createIcon("shadow", oldIcon);
			},
			_createIcon: function(name, oldIcon) {
				var src = this._getIconUrl(name);
				if (!src) {
					if (name === "icon") throw new Error("iconUrl not set in Icon options (see the docs).");
					return null;
				}
				var img = this._createImg(src, oldIcon && oldIcon.tagName === "IMG" ? oldIcon : null);
				this._setIconStyles(img, name);
				if (this.options.crossOrigin || this.options.crossOrigin === "") img.crossOrigin = this.options.crossOrigin === true ? "" : this.options.crossOrigin;
				return img;
			},
			_setIconStyles: function(img, name) {
				var options = this.options;
				var sizeOption = options[name + "Size"];
				if (typeof sizeOption === "number") sizeOption = [sizeOption, sizeOption];
				var size = toPoint(sizeOption), anchor = toPoint(name === "shadow" && options.shadowAnchor || options.iconAnchor || size && size.divideBy(2, true));
				img.className = "leaflet-marker-" + name + " " + (options.className || "");
				if (anchor) {
					img.style.marginLeft = -anchor.x + "px";
					img.style.marginTop = -anchor.y + "px";
				}
				if (size) {
					img.style.width = size.x + "px";
					img.style.height = size.y + "px";
				}
			},
			_createImg: function(src, el) {
				el = el || document.createElement("img");
				el.src = src;
				return el;
			},
			_getIconUrl: function(name) {
				return Browser.retina && this.options[name + "RetinaUrl"] || this.options[name + "Url"];
			}
		});
		function icon(options) {
			return new Icon(options);
		}
		var IconDefault = Icon.extend({
			options: {
				iconUrl: "marker-icon.png",
				iconRetinaUrl: "marker-icon-2x.png",
				shadowUrl: "marker-shadow.png",
				iconSize: [25, 41],
				iconAnchor: [12, 41],
				popupAnchor: [1, -34],
				tooltipAnchor: [16, -28],
				shadowSize: [41, 41]
			},
			_getIconUrl: function(name) {
				if (typeof IconDefault.imagePath !== "string") IconDefault.imagePath = this._detectIconPath();
				return (this.options.imagePath || IconDefault.imagePath) + Icon.prototype._getIconUrl.call(this, name);
			},
			_stripUrl: function(path) {
				var strip = function(str, re, idx) {
					var match = re.exec(str);
					return match && match[idx];
				};
				path = strip(path, /^url\((['"])?(.+)\1\)$/, 2);
				return path && strip(path, /^(.*)marker-icon\.png$/, 1);
			},
			_detectIconPath: function() {
				var el = create$1("div", "leaflet-default-icon-path", document.body);
				var path = getStyle(el, "background-image") || getStyle(el, "backgroundImage");
				document.body.removeChild(el);
				path = this._stripUrl(path);
				if (path) return path;
				var link = document.querySelector("link[href$=\"leaflet.css\"]");
				if (!link) return "";
				return link.href.substring(0, link.href.length - 11 - 1);
			}
		});
		var MarkerDrag = Handler.extend({
			initialize: function(marker) {
				this._marker = marker;
			},
			addHooks: function() {
				var icon = this._marker._icon;
				if (!this._draggable) this._draggable = new Draggable(icon, icon, true);
				this._draggable.on({
					dragstart: this._onDragStart,
					predrag: this._onPreDrag,
					drag: this._onDrag,
					dragend: this._onDragEnd
				}, this).enable();
				addClass(icon, "leaflet-marker-draggable");
			},
			removeHooks: function() {
				this._draggable.off({
					dragstart: this._onDragStart,
					predrag: this._onPreDrag,
					drag: this._onDrag,
					dragend: this._onDragEnd
				}, this).disable();
				if (this._marker._icon) removeClass(this._marker._icon, "leaflet-marker-draggable");
			},
			moved: function() {
				return this._draggable && this._draggable._moved;
			},
			_adjustPan: function(e) {
				var marker = this._marker, map = marker._map, speed = this._marker.options.autoPanSpeed, padding = this._marker.options.autoPanPadding, iconPos = getPosition(marker._icon), bounds = map.getPixelBounds(), origin = map.getPixelOrigin();
				var panBounds = toBounds(bounds.min._subtract(origin).add(padding), bounds.max._subtract(origin).subtract(padding));
				if (!panBounds.contains(iconPos)) {
					var movement = toPoint((Math.max(panBounds.max.x, iconPos.x) - panBounds.max.x) / (bounds.max.x - panBounds.max.x) - (Math.min(panBounds.min.x, iconPos.x) - panBounds.min.x) / (bounds.min.x - panBounds.min.x), (Math.max(panBounds.max.y, iconPos.y) - panBounds.max.y) / (bounds.max.y - panBounds.max.y) - (Math.min(panBounds.min.y, iconPos.y) - panBounds.min.y) / (bounds.min.y - panBounds.min.y)).multiplyBy(speed);
					map.panBy(movement, { animate: false });
					this._draggable._newPos._add(movement);
					this._draggable._startPos._add(movement);
					setPosition(marker._icon, this._draggable._newPos);
					this._onDrag(e);
					this._panRequest = requestAnimFrame(this._adjustPan.bind(this, e));
				}
			},
			_onDragStart: function() {
				this._oldLatLng = this._marker.getLatLng();
				this._marker.closePopup && this._marker.closePopup();
				this._marker.fire("movestart").fire("dragstart");
			},
			_onPreDrag: function(e) {
				if (this._marker.options.autoPan) {
					cancelAnimFrame(this._panRequest);
					this._panRequest = requestAnimFrame(this._adjustPan.bind(this, e));
				}
			},
			_onDrag: function(e) {
				var marker = this._marker, shadow = marker._shadow, iconPos = getPosition(marker._icon), latlng = marker._map.layerPointToLatLng(iconPos);
				if (shadow) setPosition(shadow, iconPos);
				marker._latlng = latlng;
				e.latlng = latlng;
				e.oldLatLng = this._oldLatLng;
				marker.fire("move", e).fire("drag", e);
			},
			_onDragEnd: function(e) {
				cancelAnimFrame(this._panRequest);
				delete this._oldLatLng;
				this._marker.fire("moveend").fire("dragend", e);
			}
		});
		var Marker = Layer.extend({
			options: {
				icon: new IconDefault(),
				interactive: true,
				keyboard: true,
				title: "",
				alt: "Marker",
				zIndexOffset: 0,
				opacity: 1,
				riseOnHover: false,
				riseOffset: 250,
				pane: "markerPane",
				shadowPane: "shadowPane",
				bubblingMouseEvents: false,
				autoPanOnFocus: true,
				draggable: false,
				autoPan: false,
				autoPanPadding: [50, 50],
				autoPanSpeed: 10
			},
			initialize: function(latlng, options) {
				setOptions(this, options);
				this._latlng = toLatLng(latlng);
			},
			onAdd: function(map) {
				this._zoomAnimated = this._zoomAnimated && map.options.markerZoomAnimation;
				if (this._zoomAnimated) map.on("zoomanim", this._animateZoom, this);
				this._initIcon();
				this.update();
			},
			onRemove: function(map) {
				if (this.dragging && this.dragging.enabled()) {
					this.options.draggable = true;
					this.dragging.removeHooks();
				}
				delete this.dragging;
				if (this._zoomAnimated) map.off("zoomanim", this._animateZoom, this);
				this._removeIcon();
				this._removeShadow();
			},
			getEvents: function() {
				return {
					zoom: this.update,
					viewreset: this.update
				};
			},
			getLatLng: function() {
				return this._latlng;
			},
			setLatLng: function(latlng) {
				var oldLatLng = this._latlng;
				this._latlng = toLatLng(latlng);
				this.update();
				return this.fire("move", {
					oldLatLng,
					latlng: this._latlng
				});
			},
			setZIndexOffset: function(offset) {
				this.options.zIndexOffset = offset;
				return this.update();
			},
			getIcon: function() {
				return this.options.icon;
			},
			setIcon: function(icon) {
				this.options.icon = icon;
				if (this._map) {
					this._initIcon();
					this.update();
				}
				if (this._popup) this.bindPopup(this._popup, this._popup.options);
				return this;
			},
			getElement: function() {
				return this._icon;
			},
			update: function() {
				if (this._icon && this._map) {
					var pos = this._map.latLngToLayerPoint(this._latlng).round();
					this._setPos(pos);
				}
				return this;
			},
			_initIcon: function() {
				var options = this.options, classToAdd = "leaflet-zoom-" + (this._zoomAnimated ? "animated" : "hide");
				var icon = options.icon.createIcon(this._icon), addIcon = false;
				if (icon !== this._icon) {
					if (this._icon) this._removeIcon();
					addIcon = true;
					if (options.title) icon.title = options.title;
					if (icon.tagName === "IMG") icon.alt = options.alt || "";
				}
				addClass(icon, classToAdd);
				if (options.keyboard) {
					icon.tabIndex = "0";
					icon.setAttribute("role", "button");
				}
				this._icon = icon;
				if (options.riseOnHover) this.on({
					mouseover: this._bringToFront,
					mouseout: this._resetZIndex
				});
				if (this.options.autoPanOnFocus) on(icon, "focus", this._panOnFocus, this);
				var newShadow = options.icon.createShadow(this._shadow), addShadow = false;
				if (newShadow !== this._shadow) {
					this._removeShadow();
					addShadow = true;
				}
				if (newShadow) {
					addClass(newShadow, classToAdd);
					newShadow.alt = "";
				}
				this._shadow = newShadow;
				if (options.opacity < 1) this._updateOpacity();
				if (addIcon) this.getPane().appendChild(this._icon);
				this._initInteraction();
				if (newShadow && addShadow) this.getPane(options.shadowPane).appendChild(this._shadow);
			},
			_removeIcon: function() {
				if (this.options.riseOnHover) this.off({
					mouseover: this._bringToFront,
					mouseout: this._resetZIndex
				});
				if (this.options.autoPanOnFocus) off(this._icon, "focus", this._panOnFocus, this);
				remove(this._icon);
				this.removeInteractiveTarget(this._icon);
				this._icon = null;
			},
			_removeShadow: function() {
				if (this._shadow) remove(this._shadow);
				this._shadow = null;
			},
			_setPos: function(pos) {
				if (this._icon) setPosition(this._icon, pos);
				if (this._shadow) setPosition(this._shadow, pos);
				this._zIndex = pos.y + this.options.zIndexOffset;
				this._resetZIndex();
			},
			_updateZIndex: function(offset) {
				if (this._icon) this._icon.style.zIndex = this._zIndex + offset;
			},
			_animateZoom: function(opt) {
				var pos = this._map._latLngToNewLayerPoint(this._latlng, opt.zoom, opt.center).round();
				this._setPos(pos);
			},
			_initInteraction: function() {
				if (!this.options.interactive) return;
				addClass(this._icon, "leaflet-interactive");
				this.addInteractiveTarget(this._icon);
				if (MarkerDrag) {
					var draggable = this.options.draggable;
					if (this.dragging) {
						draggable = this.dragging.enabled();
						this.dragging.disable();
					}
					this.dragging = new MarkerDrag(this);
					if (draggable) this.dragging.enable();
				}
			},
			setOpacity: function(opacity) {
				this.options.opacity = opacity;
				if (this._map) this._updateOpacity();
				return this;
			},
			_updateOpacity: function() {
				var opacity = this.options.opacity;
				if (this._icon) setOpacity(this._icon, opacity);
				if (this._shadow) setOpacity(this._shadow, opacity);
			},
			_bringToFront: function() {
				this._updateZIndex(this.options.riseOffset);
			},
			_resetZIndex: function() {
				this._updateZIndex(0);
			},
			_panOnFocus: function() {
				var map = this._map;
				if (!map) return;
				var iconOpts = this.options.icon.options;
				var size = iconOpts.iconSize ? toPoint(iconOpts.iconSize) : toPoint(0, 0);
				var anchor = iconOpts.iconAnchor ? toPoint(iconOpts.iconAnchor) : toPoint(0, 0);
				map.panInside(this._latlng, {
					paddingTopLeft: anchor,
					paddingBottomRight: size.subtract(anchor)
				});
			},
			_getPopupAnchor: function() {
				return this.options.icon.options.popupAnchor;
			},
			_getTooltipAnchor: function() {
				return this.options.icon.options.tooltipAnchor;
			}
		});
		function marker(latlng, options) {
			return new Marker(latlng, options);
		}
		var Path = Layer.extend({
			options: {
				stroke: true,
				color: "#3388ff",
				weight: 3,
				opacity: 1,
				lineCap: "round",
				lineJoin: "round",
				dashArray: null,
				dashOffset: null,
				fill: false,
				fillColor: null,
				fillOpacity: .2,
				fillRule: "evenodd",
				interactive: true,
				bubblingMouseEvents: true
			},
			beforeAdd: function(map) {
				this._renderer = map.getRenderer(this);
			},
			onAdd: function() {
				this._renderer._initPath(this);
				this._reset();
				this._renderer._addPath(this);
			},
			onRemove: function() {
				this._renderer._removePath(this);
			},
			redraw: function() {
				if (this._map) this._renderer._updatePath(this);
				return this;
			},
			setStyle: function(style) {
				setOptions(this, style);
				if (this._renderer) {
					this._renderer._updateStyle(this);
					if (this.options.stroke && style && Object.prototype.hasOwnProperty.call(style, "weight")) this._updateBounds();
				}
				return this;
			},
			bringToFront: function() {
				if (this._renderer) this._renderer._bringToFront(this);
				return this;
			},
			bringToBack: function() {
				if (this._renderer) this._renderer._bringToBack(this);
				return this;
			},
			getElement: function() {
				return this._path;
			},
			_reset: function() {
				this._project();
				this._update();
			},
			_clickTolerance: function() {
				return (this.options.stroke ? this.options.weight / 2 : 0) + (this._renderer.options.tolerance || 0);
			}
		});
		var CircleMarker = Path.extend({
			options: {
				fill: true,
				radius: 10
			},
			initialize: function(latlng, options) {
				setOptions(this, options);
				this._latlng = toLatLng(latlng);
				this._radius = this.options.radius;
			},
			setLatLng: function(latlng) {
				var oldLatLng = this._latlng;
				this._latlng = toLatLng(latlng);
				this.redraw();
				return this.fire("move", {
					oldLatLng,
					latlng: this._latlng
				});
			},
			getLatLng: function() {
				return this._latlng;
			},
			setRadius: function(radius) {
				this.options.radius = this._radius = radius;
				return this.redraw();
			},
			getRadius: function() {
				return this._radius;
			},
			setStyle: function(options) {
				var radius = options && options.radius || this._radius;
				Path.prototype.setStyle.call(this, options);
				this.setRadius(radius);
				return this;
			},
			_project: function() {
				this._point = this._map.latLngToLayerPoint(this._latlng);
				this._updateBounds();
			},
			_updateBounds: function() {
				var r = this._radius, r2 = this._radiusY || r, w = this._clickTolerance(), p = [r + w, r2 + w];
				this._pxBounds = new Bounds(this._point.subtract(p), this._point.add(p));
			},
			_update: function() {
				if (this._map) this._updatePath();
			},
			_updatePath: function() {
				this._renderer._updateCircle(this);
			},
			_empty: function() {
				return this._radius && !this._renderer._bounds.intersects(this._pxBounds);
			},
			_containsPoint: function(p) {
				return p.distanceTo(this._point) <= this._radius + this._clickTolerance();
			}
		});
		function circleMarker(latlng, options) {
			return new CircleMarker(latlng, options);
		}
		var Circle = CircleMarker.extend({
			initialize: function(latlng, options, legacyOptions) {
				if (typeof options === "number") options = extend({}, legacyOptions, { radius: options });
				setOptions(this, options);
				this._latlng = toLatLng(latlng);
				if (isNaN(this.options.radius)) throw new Error("Circle radius cannot be NaN");
				this._mRadius = this.options.radius;
			},
			setRadius: function(radius) {
				this._mRadius = radius;
				return this.redraw();
			},
			getRadius: function() {
				return this._mRadius;
			},
			getBounds: function() {
				var half = [this._radius, this._radiusY || this._radius];
				return new LatLngBounds(this._map.layerPointToLatLng(this._point.subtract(half)), this._map.layerPointToLatLng(this._point.add(half)));
			},
			setStyle: Path.prototype.setStyle,
			_project: function() {
				var lng = this._latlng.lng, lat = this._latlng.lat, map = this._map, crs = map.options.crs;
				if (crs.distance === Earth.distance) {
					var d = Math.PI / 180, latR = this._mRadius / Earth.R / d, top = map.project([lat + latR, lng]), bottom = map.project([lat - latR, lng]), p = top.add(bottom).divideBy(2), lat2 = map.unproject(p).lat, lngR = Math.acos((Math.cos(latR * d) - Math.sin(lat * d) * Math.sin(lat2 * d)) / (Math.cos(lat * d) * Math.cos(lat2 * d))) / d;
					if (isNaN(lngR) || lngR === 0) lngR = latR / Math.cos(Math.PI / 180 * lat);
					this._point = p.subtract(map.getPixelOrigin());
					this._radius = isNaN(lngR) ? 0 : p.x - map.project([lat2, lng - lngR]).x;
					this._radiusY = p.y - top.y;
				} else {
					var latlng2 = crs.unproject(crs.project(this._latlng).subtract([this._mRadius, 0]));
					this._point = map.latLngToLayerPoint(this._latlng);
					this._radius = this._point.x - map.latLngToLayerPoint(latlng2).x;
				}
				this._updateBounds();
			}
		});
		function circle(latlng, options, legacyOptions) {
			return new Circle(latlng, options, legacyOptions);
		}
		var Polyline = Path.extend({
			options: {
				smoothFactor: 1,
				noClip: false
			},
			initialize: function(latlngs, options) {
				setOptions(this, options);
				this._setLatLngs(latlngs);
			},
			getLatLngs: function() {
				return this._latlngs;
			},
			setLatLngs: function(latlngs) {
				this._setLatLngs(latlngs);
				return this.redraw();
			},
			isEmpty: function() {
				return !this._latlngs.length;
			},
			closestLayerPoint: function(p) {
				var minDistance = 1e400, minPoint = null, closest = _sqClosestPointOnSegment, p1, p2;
				for (var j = 0, jLen = this._parts.length; j < jLen; j++) {
					var points = this._parts[j];
					for (var i = 1, len = points.length; i < len; i++) {
						p1 = points[i - 1];
						p2 = points[i];
						var sqDist = closest(p, p1, p2, true);
						if (sqDist < minDistance) {
							minDistance = sqDist;
							minPoint = closest(p, p1, p2);
						}
					}
				}
				if (minPoint) minPoint.distance = Math.sqrt(minDistance);
				return minPoint;
			},
			getCenter: function() {
				if (!this._map) throw new Error("Must add layer to map before using getCenter()");
				return polylineCenter(this._defaultShape(), this._map.options.crs);
			},
			getBounds: function() {
				return this._bounds;
			},
			addLatLng: function(latlng, latlngs) {
				latlngs = latlngs || this._defaultShape();
				latlng = toLatLng(latlng);
				latlngs.push(latlng);
				this._bounds.extend(latlng);
				return this.redraw();
			},
			_setLatLngs: function(latlngs) {
				this._bounds = new LatLngBounds();
				this._latlngs = this._convertLatLngs(latlngs);
			},
			_defaultShape: function() {
				return isFlat(this._latlngs) ? this._latlngs : this._latlngs[0];
			},
			_convertLatLngs: function(latlngs) {
				var result = [], flat = isFlat(latlngs);
				for (var i = 0, len = latlngs.length; i < len; i++) if (flat) {
					result[i] = toLatLng(latlngs[i]);
					this._bounds.extend(result[i]);
				} else result[i] = this._convertLatLngs(latlngs[i]);
				return result;
			},
			_project: function() {
				var pxBounds = new Bounds();
				this._rings = [];
				this._projectLatlngs(this._latlngs, this._rings, pxBounds);
				if (this._bounds.isValid() && pxBounds.isValid()) {
					this._rawPxBounds = pxBounds;
					this._updateBounds();
				}
			},
			_updateBounds: function() {
				var w = this._clickTolerance(), p = new Point(w, w);
				if (!this._rawPxBounds) return;
				this._pxBounds = new Bounds([this._rawPxBounds.min.subtract(p), this._rawPxBounds.max.add(p)]);
			},
			_projectLatlngs: function(latlngs, result, projectedBounds) {
				var flat = latlngs[0] instanceof LatLng, len = latlngs.length, i, ring;
				if (flat) {
					ring = [];
					for (i = 0; i < len; i++) {
						ring[i] = this._map.latLngToLayerPoint(latlngs[i]);
						projectedBounds.extend(ring[i]);
					}
					result.push(ring);
				} else for (i = 0; i < len; i++) this._projectLatlngs(latlngs[i], result, projectedBounds);
			},
			_clipPoints: function() {
				var bounds = this._renderer._bounds;
				this._parts = [];
				if (!this._pxBounds || !this._pxBounds.intersects(bounds)) return;
				if (this.options.noClip) {
					this._parts = this._rings;
					return;
				}
				var parts = this._parts, i = 0, j, k = 0, len = this._rings.length, len2, segment, points;
				for (; i < len; i++) {
					points = this._rings[i];
					for (j = 0, len2 = points.length; j < len2 - 1; j++) {
						segment = clipSegment(points[j], points[j + 1], bounds, j, true);
						if (!segment) continue;
						parts[k] = parts[k] || [];
						parts[k].push(segment[0]);
						if (segment[1] !== points[j + 1] || j === len2 - 2) {
							parts[k].push(segment[1]);
							k++;
						}
					}
				}
			},
			_simplifyPoints: function() {
				var parts = this._parts, tolerance = this.options.smoothFactor;
				for (var i = 0, len = parts.length; i < len; i++) parts[i] = simplify(parts[i], tolerance);
			},
			_update: function() {
				if (!this._map) return;
				this._clipPoints();
				this._simplifyPoints();
				this._updatePath();
			},
			_updatePath: function() {
				this._renderer._updatePoly(this);
			},
			_containsPoint: function(p, closed) {
				var i, j, k, len, len2, part, w = this._clickTolerance();
				if (!this._pxBounds || !this._pxBounds.contains(p)) return false;
				for (i = 0, len = this._parts.length; i < len; i++) {
					part = this._parts[i];
					for (j = 0, len2 = part.length, k = len2 - 1; j < len2; k = j++) {
						if (!closed && j === 0) continue;
						if (pointToSegmentDistance(p, part[k], part[j]) <= w) return true;
					}
				}
				return false;
			}
		});
		function polyline(latlngs, options) {
			return new Polyline(latlngs, options);
		}
		Polyline._flat = _flat;
		var Polygon = Polyline.extend({
			options: { fill: true },
			isEmpty: function() {
				return !this._latlngs.length || !this._latlngs[0].length;
			},
			getCenter: function() {
				if (!this._map) throw new Error("Must add layer to map before using getCenter()");
				return polygonCenter(this._defaultShape(), this._map.options.crs);
			},
			_convertLatLngs: function(latlngs) {
				var result = Polyline.prototype._convertLatLngs.call(this, latlngs), len = result.length;
				if (len >= 2 && result[0] instanceof LatLng && result[0].equals(result[len - 1])) result.pop();
				return result;
			},
			_setLatLngs: function(latlngs) {
				Polyline.prototype._setLatLngs.call(this, latlngs);
				if (isFlat(this._latlngs)) this._latlngs = [this._latlngs];
			},
			_defaultShape: function() {
				return isFlat(this._latlngs[0]) ? this._latlngs[0] : this._latlngs[0][0];
			},
			_clipPoints: function() {
				var bounds = this._renderer._bounds, w = this.options.weight, p = new Point(w, w);
				bounds = new Bounds(bounds.min.subtract(p), bounds.max.add(p));
				this._parts = [];
				if (!this._pxBounds || !this._pxBounds.intersects(bounds)) return;
				if (this.options.noClip) {
					this._parts = this._rings;
					return;
				}
				for (var i = 0, len = this._rings.length, clipped; i < len; i++) {
					clipped = clipPolygon(this._rings[i], bounds, true);
					if (clipped.length) this._parts.push(clipped);
				}
			},
			_updatePath: function() {
				this._renderer._updatePoly(this, true);
			},
			_containsPoint: function(p) {
				var inside = false, part, p1, p2, i, j, k, len, len2;
				if (!this._pxBounds || !this._pxBounds.contains(p)) return false;
				for (i = 0, len = this._parts.length; i < len; i++) {
					part = this._parts[i];
					for (j = 0, len2 = part.length, k = len2 - 1; j < len2; k = j++) {
						p1 = part[j];
						p2 = part[k];
						if (p1.y > p.y !== p2.y > p.y && p.x < (p2.x - p1.x) * (p.y - p1.y) / (p2.y - p1.y) + p1.x) inside = !inside;
					}
				}
				return inside || Polyline.prototype._containsPoint.call(this, p, true);
			}
		});
		function polygon(latlngs, options) {
			return new Polygon(latlngs, options);
		}
		var GeoJSON = FeatureGroup.extend({
			initialize: function(geojson, options) {
				setOptions(this, options);
				this._layers = {};
				if (geojson) this.addData(geojson);
			},
			addData: function(geojson) {
				var features = isArray(geojson) ? geojson : geojson.features, i, len, feature;
				if (features) {
					for (i = 0, len = features.length; i < len; i++) {
						feature = features[i];
						if (feature.geometries || feature.geometry || feature.features || feature.coordinates) this.addData(feature);
					}
					return this;
				}
				var options = this.options;
				if (options.filter && !options.filter(geojson)) return this;
				var layer = geometryToLayer(geojson, options);
				if (!layer) return this;
				layer.feature = asFeature(geojson);
				layer.defaultOptions = layer.options;
				this.resetStyle(layer);
				if (options.onEachFeature) options.onEachFeature(geojson, layer);
				return this.addLayer(layer);
			},
			resetStyle: function(layer) {
				if (layer === void 0) return this.eachLayer(this.resetStyle, this);
				layer.options = extend({}, layer.defaultOptions);
				this._setLayerStyle(layer, this.options.style);
				return this;
			},
			setStyle: function(style) {
				return this.eachLayer(function(layer) {
					this._setLayerStyle(layer, style);
				}, this);
			},
			_setLayerStyle: function(layer, style) {
				if (layer.setStyle) {
					if (typeof style === "function") style = style(layer.feature);
					layer.setStyle(style);
				}
			}
		});
		function geometryToLayer(geojson, options) {
			var geometry = geojson.type === "Feature" ? geojson.geometry : geojson, coords = geometry ? geometry.coordinates : null, layers = [], pointToLayer = options && options.pointToLayer, _coordsToLatLng = options && options.coordsToLatLng || coordsToLatLng, latlng, latlngs, i, len;
			if (!coords && !geometry) return null;
			switch (geometry.type) {
				case "Point":
					latlng = _coordsToLatLng(coords);
					return _pointToLayer(pointToLayer, geojson, latlng, options);
				case "MultiPoint":
					for (i = 0, len = coords.length; i < len; i++) {
						latlng = _coordsToLatLng(coords[i]);
						layers.push(_pointToLayer(pointToLayer, geojson, latlng, options));
					}
					return new FeatureGroup(layers);
				case "LineString":
				case "MultiLineString":
					latlngs = coordsToLatLngs(coords, geometry.type === "LineString" ? 0 : 1, _coordsToLatLng);
					return new Polyline(latlngs, options);
				case "Polygon":
				case "MultiPolygon":
					latlngs = coordsToLatLngs(coords, geometry.type === "Polygon" ? 1 : 2, _coordsToLatLng);
					return new Polygon(latlngs, options);
				case "GeometryCollection":
					for (i = 0, len = geometry.geometries.length; i < len; i++) {
						var geoLayer = geometryToLayer({
							geometry: geometry.geometries[i],
							type: "Feature",
							properties: geojson.properties
						}, options);
						if (geoLayer) layers.push(geoLayer);
					}
					return new FeatureGroup(layers);
				case "FeatureCollection":
					for (i = 0, len = geometry.features.length; i < len; i++) {
						var featureLayer = geometryToLayer(geometry.features[i], options);
						if (featureLayer) layers.push(featureLayer);
					}
					return new FeatureGroup(layers);
				default: throw new Error("Invalid GeoJSON object.");
			}
		}
		function _pointToLayer(pointToLayerFn, geojson, latlng, options) {
			return pointToLayerFn ? pointToLayerFn(geojson, latlng) : new Marker(latlng, options && options.markersInheritOptions && options);
		}
		function coordsToLatLng(coords) {
			return new LatLng(coords[1], coords[0], coords[2]);
		}
		function coordsToLatLngs(coords, levelsDeep, _coordsToLatLng) {
			var latlngs = [];
			for (var i = 0, len = coords.length, latlng; i < len; i++) {
				latlng = levelsDeep ? coordsToLatLngs(coords[i], levelsDeep - 1, _coordsToLatLng) : (_coordsToLatLng || coordsToLatLng)(coords[i]);
				latlngs.push(latlng);
			}
			return latlngs;
		}
		function latLngToCoords(latlng, precision) {
			latlng = toLatLng(latlng);
			return latlng.alt !== void 0 ? [
				formatNum(latlng.lng, precision),
				formatNum(latlng.lat, precision),
				formatNum(latlng.alt, precision)
			] : [formatNum(latlng.lng, precision), formatNum(latlng.lat, precision)];
		}
		function latLngsToCoords(latlngs, levelsDeep, closed, precision) {
			var coords = [];
			for (var i = 0, len = latlngs.length; i < len; i++) coords.push(levelsDeep ? latLngsToCoords(latlngs[i], isFlat(latlngs[i]) ? 0 : levelsDeep - 1, closed, precision) : latLngToCoords(latlngs[i], precision));
			if (!levelsDeep && closed && coords.length > 0) coords.push(coords[0].slice());
			return coords;
		}
		function getFeature(layer, newGeometry) {
			return layer.feature ? extend({}, layer.feature, { geometry: newGeometry }) : asFeature(newGeometry);
		}
		function asFeature(geojson) {
			if (geojson.type === "Feature" || geojson.type === "FeatureCollection") return geojson;
			return {
				type: "Feature",
				properties: {},
				geometry: geojson
			};
		}
		var PointToGeoJSON = { toGeoJSON: function(precision) {
			return getFeature(this, {
				type: "Point",
				coordinates: latLngToCoords(this.getLatLng(), precision)
			});
		} };
		Marker.include(PointToGeoJSON);
		Circle.include(PointToGeoJSON);
		CircleMarker.include(PointToGeoJSON);
		Polyline.include({ toGeoJSON: function(precision) {
			var multi = !isFlat(this._latlngs);
			var coords = latLngsToCoords(this._latlngs, multi ? 1 : 0, false, precision);
			return getFeature(this, {
				type: (multi ? "Multi" : "") + "LineString",
				coordinates: coords
			});
		} });
		Polygon.include({ toGeoJSON: function(precision) {
			var holes = !isFlat(this._latlngs), multi = holes && !isFlat(this._latlngs[0]);
			var coords = latLngsToCoords(this._latlngs, multi ? 2 : holes ? 1 : 0, true, precision);
			if (!holes) coords = [coords];
			return getFeature(this, {
				type: (multi ? "Multi" : "") + "Polygon",
				coordinates: coords
			});
		} });
		LayerGroup.include({
			toMultiPoint: function(precision) {
				var coords = [];
				this.eachLayer(function(layer) {
					coords.push(layer.toGeoJSON(precision).geometry.coordinates);
				});
				return getFeature(this, {
					type: "MultiPoint",
					coordinates: coords
				});
			},
			toGeoJSON: function(precision) {
				var type = this.feature && this.feature.geometry && this.feature.geometry.type;
				if (type === "MultiPoint") return this.toMultiPoint(precision);
				var isGeometryCollection = type === "GeometryCollection", jsons = [];
				this.eachLayer(function(layer) {
					if (layer.toGeoJSON) {
						var json = layer.toGeoJSON(precision);
						if (isGeometryCollection) jsons.push(json.geometry);
						else {
							var feature = asFeature(json);
							if (feature.type === "FeatureCollection") jsons.push.apply(jsons, feature.features);
							else jsons.push(feature);
						}
					}
				});
				if (isGeometryCollection) return getFeature(this, {
					geometries: jsons,
					type: "GeometryCollection"
				});
				return {
					type: "FeatureCollection",
					features: jsons
				};
			}
		});
		function geoJSON(geojson, options) {
			return new GeoJSON(geojson, options);
		}
		var geoJson = geoJSON;
		var ImageOverlay = Layer.extend({
			options: {
				opacity: 1,
				alt: "",
				interactive: false,
				crossOrigin: false,
				errorOverlayUrl: "",
				zIndex: 1,
				className: ""
			},
			initialize: function(url, bounds, options) {
				this._url = url;
				this._bounds = toLatLngBounds(bounds);
				setOptions(this, options);
			},
			onAdd: function() {
				if (!this._image) {
					this._initImage();
					if (this.options.opacity < 1) this._updateOpacity();
				}
				if (this.options.interactive) {
					addClass(this._image, "leaflet-interactive");
					this.addInteractiveTarget(this._image);
				}
				this.getPane().appendChild(this._image);
				this._reset();
			},
			onRemove: function() {
				remove(this._image);
				if (this.options.interactive) this.removeInteractiveTarget(this._image);
			},
			setOpacity: function(opacity) {
				this.options.opacity = opacity;
				if (this._image) this._updateOpacity();
				return this;
			},
			setStyle: function(styleOpts) {
				if (styleOpts.opacity) this.setOpacity(styleOpts.opacity);
				return this;
			},
			bringToFront: function() {
				if (this._map) toFront(this._image);
				return this;
			},
			bringToBack: function() {
				if (this._map) toBack(this._image);
				return this;
			},
			setUrl: function(url) {
				this._url = url;
				if (this._image) this._image.src = url;
				return this;
			},
			setBounds: function(bounds) {
				this._bounds = toLatLngBounds(bounds);
				if (this._map) this._reset();
				return this;
			},
			getEvents: function() {
				var events = {
					zoom: this._reset,
					viewreset: this._reset
				};
				if (this._zoomAnimated) events.zoomanim = this._animateZoom;
				return events;
			},
			setZIndex: function(value) {
				this.options.zIndex = value;
				this._updateZIndex();
				return this;
			},
			getBounds: function() {
				return this._bounds;
			},
			getElement: function() {
				return this._image;
			},
			_initImage: function() {
				var wasElementSupplied = this._url.tagName === "IMG";
				var img = this._image = wasElementSupplied ? this._url : create$1("img");
				addClass(img, "leaflet-image-layer");
				if (this._zoomAnimated) addClass(img, "leaflet-zoom-animated");
				if (this.options.className) addClass(img, this.options.className);
				img.onselectstart = falseFn;
				img.onmousemove = falseFn;
				img.onload = bind(this.fire, this, "load");
				img.onerror = bind(this._overlayOnError, this, "error");
				if (this.options.crossOrigin || this.options.crossOrigin === "") img.crossOrigin = this.options.crossOrigin === true ? "" : this.options.crossOrigin;
				if (this.options.zIndex) this._updateZIndex();
				if (wasElementSupplied) {
					this._url = img.src;
					return;
				}
				img.src = this._url;
				img.alt = this.options.alt;
			},
			_animateZoom: function(e) {
				var scale = this._map.getZoomScale(e.zoom), offset = this._map._latLngBoundsToNewLayerBounds(this._bounds, e.zoom, e.center).min;
				setTransform(this._image, offset, scale);
			},
			_reset: function() {
				var image = this._image, bounds = new Bounds(this._map.latLngToLayerPoint(this._bounds.getNorthWest()), this._map.latLngToLayerPoint(this._bounds.getSouthEast())), size = bounds.getSize();
				setPosition(image, bounds.min);
				image.style.width = size.x + "px";
				image.style.height = size.y + "px";
			},
			_updateOpacity: function() {
				setOpacity(this._image, this.options.opacity);
			},
			_updateZIndex: function() {
				if (this._image && this.options.zIndex !== void 0 && this.options.zIndex !== null) this._image.style.zIndex = this.options.zIndex;
			},
			_overlayOnError: function() {
				this.fire("error");
				var errorUrl = this.options.errorOverlayUrl;
				if (errorUrl && this._url !== errorUrl) {
					this._url = errorUrl;
					this._image.src = errorUrl;
				}
			},
			getCenter: function() {
				return this._bounds.getCenter();
			}
		});
		var imageOverlay = function(url, bounds, options) {
			return new ImageOverlay(url, bounds, options);
		};
		var VideoOverlay = ImageOverlay.extend({
			options: {
				autoplay: true,
				loop: true,
				keepAspectRatio: true,
				muted: false,
				playsInline: true
			},
			_initImage: function() {
				var wasElementSupplied = this._url.tagName === "VIDEO";
				var vid = this._image = wasElementSupplied ? this._url : create$1("video");
				addClass(vid, "leaflet-image-layer");
				if (this._zoomAnimated) addClass(vid, "leaflet-zoom-animated");
				if (this.options.className) addClass(vid, this.options.className);
				vid.onselectstart = falseFn;
				vid.onmousemove = falseFn;
				vid.onloadeddata = bind(this.fire, this, "load");
				if (wasElementSupplied) {
					var sourceElements = vid.getElementsByTagName("source");
					var sources = [];
					for (var j = 0; j < sourceElements.length; j++) sources.push(sourceElements[j].src);
					this._url = sourceElements.length > 0 ? sources : [vid.src];
					return;
				}
				if (!isArray(this._url)) this._url = [this._url];
				if (!this.options.keepAspectRatio && Object.prototype.hasOwnProperty.call(vid.style, "objectFit")) vid.style["objectFit"] = "fill";
				vid.autoplay = !!this.options.autoplay;
				vid.loop = !!this.options.loop;
				vid.muted = !!this.options.muted;
				vid.playsInline = !!this.options.playsInline;
				for (var i = 0; i < this._url.length; i++) {
					var source = create$1("source");
					source.src = this._url[i];
					vid.appendChild(source);
				}
			}
		});
		function videoOverlay(video, bounds, options) {
			return new VideoOverlay(video, bounds, options);
		}
		var SVGOverlay = ImageOverlay.extend({ _initImage: function() {
			var el = this._image = this._url;
			addClass(el, "leaflet-image-layer");
			if (this._zoomAnimated) addClass(el, "leaflet-zoom-animated");
			if (this.options.className) addClass(el, this.options.className);
			el.onselectstart = falseFn;
			el.onmousemove = falseFn;
		} });
		function svgOverlay(el, bounds, options) {
			return new SVGOverlay(el, bounds, options);
		}
		var DivOverlay = Layer.extend({
			options: {
				interactive: false,
				offset: [0, 0],
				className: "",
				pane: void 0,
				content: ""
			},
			initialize: function(options, source) {
				if (options && (options instanceof LatLng || isArray(options))) {
					this._latlng = toLatLng(options);
					setOptions(this, source);
				} else {
					setOptions(this, options);
					this._source = source;
				}
				if (this.options.content) this._content = this.options.content;
			},
			openOn: function(map) {
				map = arguments.length ? map : this._source._map;
				if (!map.hasLayer(this)) map.addLayer(this);
				return this;
			},
			close: function() {
				if (this._map) this._map.removeLayer(this);
				return this;
			},
			toggle: function(layer) {
				if (this._map) this.close();
				else {
					if (arguments.length) this._source = layer;
					else layer = this._source;
					this._prepareOpen();
					this.openOn(layer._map);
				}
				return this;
			},
			onAdd: function(map) {
				this._zoomAnimated = map._zoomAnimated;
				if (!this._container) this._initLayout();
				if (map._fadeAnimated) setOpacity(this._container, 0);
				clearTimeout(this._removeTimeout);
				this.getPane().appendChild(this._container);
				this.update();
				if (map._fadeAnimated) setOpacity(this._container, 1);
				this.bringToFront();
				if (this.options.interactive) {
					addClass(this._container, "leaflet-interactive");
					this.addInteractiveTarget(this._container);
				}
			},
			onRemove: function(map) {
				if (map._fadeAnimated) {
					setOpacity(this._container, 0);
					this._removeTimeout = setTimeout(bind(remove, void 0, this._container), 200);
				} else remove(this._container);
				if (this.options.interactive) {
					removeClass(this._container, "leaflet-interactive");
					this.removeInteractiveTarget(this._container);
				}
			},
			getLatLng: function() {
				return this._latlng;
			},
			setLatLng: function(latlng) {
				this._latlng = toLatLng(latlng);
				if (this._map) {
					this._updatePosition();
					this._adjustPan();
				}
				return this;
			},
			getContent: function() {
				return this._content;
			},
			setContent: function(content) {
				this._content = content;
				this.update();
				return this;
			},
			getElement: function() {
				return this._container;
			},
			update: function() {
				if (!this._map) return;
				this._container.style.visibility = "hidden";
				this._updateContent();
				this._updateLayout();
				this._updatePosition();
				this._container.style.visibility = "";
				this._adjustPan();
			},
			getEvents: function() {
				var events = {
					zoom: this._updatePosition,
					viewreset: this._updatePosition
				};
				if (this._zoomAnimated) events.zoomanim = this._animateZoom;
				return events;
			},
			isOpen: function() {
				return !!this._map && this._map.hasLayer(this);
			},
			bringToFront: function() {
				if (this._map) toFront(this._container);
				return this;
			},
			bringToBack: function() {
				if (this._map) toBack(this._container);
				return this;
			},
			_prepareOpen: function(latlng) {
				var source = this._source;
				if (!source._map) return false;
				if (source instanceof FeatureGroup) {
					source = null;
					var layers = this._source._layers;
					for (var id in layers) if (layers[id]._map) {
						source = layers[id];
						break;
					}
					if (!source) return false;
					this._source = source;
				}
				if (!latlng) {
					if (source.getCenter) latlng = source.getCenter();
					else if (source.getLatLng) latlng = source.getLatLng();
					else if (source.getBounds) latlng = source.getBounds().getCenter();
					else throw new Error("Unable to get source layer LatLng.");
				}
				this.setLatLng(latlng);
				if (this._map) this.update();
				return true;
			},
			_updateContent: function() {
				if (!this._content) return;
				var node = this._contentNode;
				var content = typeof this._content === "function" ? this._content(this._source || this) : this._content;
				if (typeof content === "string") node.innerHTML = content;
				else {
					while (node.hasChildNodes()) node.removeChild(node.firstChild);
					node.appendChild(content);
				}
				this.fire("contentupdate");
			},
			_updatePosition: function() {
				if (!this._map) return;
				var pos = this._map.latLngToLayerPoint(this._latlng), offset = toPoint(this.options.offset), anchor = this._getAnchor();
				if (this._zoomAnimated) setPosition(this._container, pos.add(anchor));
				else offset = offset.add(pos).add(anchor);
				var bottom = this._containerBottom = -offset.y, left = this._containerLeft = -Math.round(this._containerWidth / 2) + offset.x;
				this._container.style.bottom = bottom + "px";
				this._container.style.left = left + "px";
			},
			_getAnchor: function() {
				return [0, 0];
			}
		});
		Map.include({ _initOverlay: function(OverlayClass, content, latlng, options) {
			var overlay = content;
			if (!(overlay instanceof OverlayClass)) overlay = new OverlayClass(options).setContent(content);
			if (latlng) overlay.setLatLng(latlng);
			return overlay;
		} });
		Layer.include({ _initOverlay: function(OverlayClass, old, content, options) {
			var overlay = content;
			if (overlay instanceof OverlayClass) {
				setOptions(overlay, options);
				overlay._source = this;
			} else {
				overlay = old && !options ? old : new OverlayClass(options, this);
				overlay.setContent(content);
			}
			return overlay;
		} });
		var Popup = DivOverlay.extend({
			options: {
				pane: "popupPane",
				offset: [0, 7],
				maxWidth: 300,
				minWidth: 50,
				maxHeight: null,
				autoPan: true,
				autoPanPaddingTopLeft: null,
				autoPanPaddingBottomRight: null,
				autoPanPadding: [5, 5],
				keepInView: false,
				closeButton: true,
				autoClose: true,
				closeOnEscapeKey: true,
				className: ""
			},
			openOn: function(map) {
				map = arguments.length ? map : this._source._map;
				if (!map.hasLayer(this) && map._popup && map._popup.options.autoClose) map.removeLayer(map._popup);
				map._popup = this;
				return DivOverlay.prototype.openOn.call(this, map);
			},
			onAdd: function(map) {
				DivOverlay.prototype.onAdd.call(this, map);
				map.fire("popupopen", { popup: this });
				if (this._source) {
					this._source.fire("popupopen", { popup: this }, true);
					if (!(this._source instanceof Path)) this._source.on("preclick", stopPropagation);
				}
			},
			onRemove: function(map) {
				DivOverlay.prototype.onRemove.call(this, map);
				map.fire("popupclose", { popup: this });
				if (this._source) {
					this._source.fire("popupclose", { popup: this }, true);
					if (!(this._source instanceof Path)) this._source.off("preclick", stopPropagation);
				}
			},
			getEvents: function() {
				var events = DivOverlay.prototype.getEvents.call(this);
				if (this.options.closeOnClick !== void 0 ? this.options.closeOnClick : this._map.options.closePopupOnClick) events.preclick = this.close;
				if (this.options.keepInView) events.moveend = this._adjustPan;
				return events;
			},
			_initLayout: function() {
				var prefix = "leaflet-popup", container = this._container = create$1("div", prefix + " " + (this.options.className || "") + " leaflet-zoom-animated");
				var wrapper = this._wrapper = create$1("div", prefix + "-content-wrapper", container);
				this._contentNode = create$1("div", prefix + "-content", wrapper);
				disableClickPropagation(container);
				disableScrollPropagation(this._contentNode);
				on(container, "contextmenu", stopPropagation);
				this._tipContainer = create$1("div", prefix + "-tip-container", container);
				this._tip = create$1("div", prefix + "-tip", this._tipContainer);
				if (this.options.closeButton) {
					var closeButton = this._closeButton = create$1("a", prefix + "-close-button", container);
					closeButton.setAttribute("role", "button");
					closeButton.setAttribute("aria-label", "Close popup");
					closeButton.href = "#close";
					closeButton.innerHTML = "<span aria-hidden=\"true\">&#215;</span>";
					on(closeButton, "click", function(ev) {
						preventDefault(ev);
						this.close();
					}, this);
				}
			},
			_updateLayout: function() {
				var container = this._contentNode, style = container.style;
				style.width = "";
				style.whiteSpace = "nowrap";
				var width = container.offsetWidth;
				width = Math.min(width, this.options.maxWidth);
				width = Math.max(width, this.options.minWidth);
				style.width = width + 1 + "px";
				style.whiteSpace = "";
				style.height = "";
				var height = container.offsetHeight, maxHeight = this.options.maxHeight, scrolledClass = "leaflet-popup-scrolled";
				if (maxHeight && height > maxHeight) {
					style.height = maxHeight + "px";
					addClass(container, scrolledClass);
				} else removeClass(container, scrolledClass);
				this._containerWidth = this._container.offsetWidth;
			},
			_animateZoom: function(e) {
				var pos = this._map._latLngToNewLayerPoint(this._latlng, e.zoom, e.center), anchor = this._getAnchor();
				setPosition(this._container, pos.add(anchor));
			},
			_adjustPan: function() {
				if (!this.options.autoPan) return;
				if (this._map._panAnim) this._map._panAnim.stop();
				if (this._autopanning) {
					this._autopanning = false;
					return;
				}
				var map = this._map, marginBottom = parseInt(getStyle(this._container, "marginBottom"), 10) || 0, containerHeight = this._container.offsetHeight + marginBottom, containerWidth = this._containerWidth, layerPos = new Point(this._containerLeft, -containerHeight - this._containerBottom);
				layerPos._add(getPosition(this._container));
				var containerPos = map.layerPointToContainerPoint(layerPos), padding = toPoint(this.options.autoPanPadding), paddingTL = toPoint(this.options.autoPanPaddingTopLeft || padding), paddingBR = toPoint(this.options.autoPanPaddingBottomRight || padding), size = map.getSize(), dx = 0, dy = 0;
				if (containerPos.x + containerWidth + paddingBR.x > size.x) dx = containerPos.x + containerWidth - size.x + paddingBR.x;
				if (containerPos.x - dx - paddingTL.x < 0) dx = containerPos.x - paddingTL.x;
				if (containerPos.y + containerHeight + paddingBR.y > size.y) dy = containerPos.y + containerHeight - size.y + paddingBR.y;
				if (containerPos.y - dy - paddingTL.y < 0) dy = containerPos.y - paddingTL.y;
				if (dx || dy) {
					if (this.options.keepInView) this._autopanning = true;
					map.fire("autopanstart").panBy([dx, dy]);
				}
			},
			_getAnchor: function() {
				return toPoint(this._source && this._source._getPopupAnchor ? this._source._getPopupAnchor() : [0, 0]);
			}
		});
		var popup = function(options, source) {
			return new Popup(options, source);
		};
		Map.mergeOptions({ closePopupOnClick: true });
		Map.include({
			openPopup: function(popup, latlng, options) {
				this._initOverlay(Popup, popup, latlng, options).openOn(this);
				return this;
			},
			closePopup: function(popup) {
				popup = arguments.length ? popup : this._popup;
				if (popup) popup.close();
				return this;
			}
		});
		Layer.include({
			bindPopup: function(content, options) {
				this._popup = this._initOverlay(Popup, this._popup, content, options);
				if (!this._popupHandlersAdded) {
					this.on({
						click: this._openPopup,
						keypress: this._onKeyPress,
						remove: this.closePopup,
						move: this._movePopup
					});
					this._popupHandlersAdded = true;
				}
				return this;
			},
			unbindPopup: function() {
				if (this._popup) {
					this.off({
						click: this._openPopup,
						keypress: this._onKeyPress,
						remove: this.closePopup,
						move: this._movePopup
					});
					this._popupHandlersAdded = false;
					this._popup = null;
				}
				return this;
			},
			openPopup: function(latlng) {
				if (this._popup) {
					if (!(this instanceof FeatureGroup)) this._popup._source = this;
					if (this._popup._prepareOpen(latlng || this._latlng)) this._popup.openOn(this._map);
				}
				return this;
			},
			closePopup: function() {
				if (this._popup) this._popup.close();
				return this;
			},
			togglePopup: function() {
				if (this._popup) this._popup.toggle(this);
				return this;
			},
			isPopupOpen: function() {
				return this._popup ? this._popup.isOpen() : false;
			},
			setPopupContent: function(content) {
				if (this._popup) this._popup.setContent(content);
				return this;
			},
			getPopup: function() {
				return this._popup;
			},
			_openPopup: function(e) {
				if (!this._popup || !this._map) return;
				stop(e);
				var target = e.layer || e.target;
				if (this._popup._source === target && !(target instanceof Path)) {
					if (this._map.hasLayer(this._popup)) this.closePopup();
					else this.openPopup(e.latlng);
					return;
				}
				this._popup._source = target;
				this.openPopup(e.latlng);
			},
			_movePopup: function(e) {
				this._popup.setLatLng(e.latlng);
			},
			_onKeyPress: function(e) {
				if (e.originalEvent.keyCode === 13) this._openPopup(e);
			}
		});
		var Tooltip = DivOverlay.extend({
			options: {
				pane: "tooltipPane",
				offset: [0, 0],
				direction: "auto",
				permanent: false,
				sticky: false,
				opacity: .9
			},
			onAdd: function(map) {
				DivOverlay.prototype.onAdd.call(this, map);
				this.setOpacity(this.options.opacity);
				map.fire("tooltipopen", { tooltip: this });
				if (this._source) {
					this.addEventParent(this._source);
					this._source.fire("tooltipopen", { tooltip: this }, true);
				}
			},
			onRemove: function(map) {
				DivOverlay.prototype.onRemove.call(this, map);
				map.fire("tooltipclose", { tooltip: this });
				if (this._source) {
					this.removeEventParent(this._source);
					this._source.fire("tooltipclose", { tooltip: this }, true);
				}
			},
			getEvents: function() {
				var events = DivOverlay.prototype.getEvents.call(this);
				if (!this.options.permanent) events.preclick = this.close;
				return events;
			},
			_initLayout: function() {
				var className = "leaflet-tooltip " + (this.options.className || "") + " leaflet-zoom-" + (this._zoomAnimated ? "animated" : "hide");
				this._contentNode = this._container = create$1("div", className);
				this._container.setAttribute("role", "tooltip");
				this._container.setAttribute("id", "leaflet-tooltip-" + stamp(this));
			},
			_updateLayout: function() {},
			_adjustPan: function() {},
			_setPosition: function(pos) {
				var subX, subY, map = this._map, container = this._container, centerPoint = map.latLngToContainerPoint(map.getCenter()), tooltipPoint = map.layerPointToContainerPoint(pos), direction = this.options.direction, tooltipWidth = container.offsetWidth, tooltipHeight = container.offsetHeight, offset = toPoint(this.options.offset), anchor = this._getAnchor();
				if (direction === "top") {
					subX = tooltipWidth / 2;
					subY = tooltipHeight;
				} else if (direction === "bottom") {
					subX = tooltipWidth / 2;
					subY = 0;
				} else if (direction === "center") {
					subX = tooltipWidth / 2;
					subY = tooltipHeight / 2;
				} else if (direction === "right") {
					subX = 0;
					subY = tooltipHeight / 2;
				} else if (direction === "left") {
					subX = tooltipWidth;
					subY = tooltipHeight / 2;
				} else if (tooltipPoint.x < centerPoint.x) {
					direction = "right";
					subX = 0;
					subY = tooltipHeight / 2;
				} else {
					direction = "left";
					subX = tooltipWidth + (offset.x + anchor.x) * 2;
					subY = tooltipHeight / 2;
				}
				pos = pos.subtract(toPoint(subX, subY, true)).add(offset).add(anchor);
				removeClass(container, "leaflet-tooltip-right");
				removeClass(container, "leaflet-tooltip-left");
				removeClass(container, "leaflet-tooltip-top");
				removeClass(container, "leaflet-tooltip-bottom");
				addClass(container, "leaflet-tooltip-" + direction);
				setPosition(container, pos);
			},
			_updatePosition: function() {
				var pos = this._map.latLngToLayerPoint(this._latlng);
				this._setPosition(pos);
			},
			setOpacity: function(opacity) {
				this.options.opacity = opacity;
				if (this._container) setOpacity(this._container, opacity);
			},
			_animateZoom: function(e) {
				var pos = this._map._latLngToNewLayerPoint(this._latlng, e.zoom, e.center);
				this._setPosition(pos);
			},
			_getAnchor: function() {
				return toPoint(this._source && this._source._getTooltipAnchor && !this.options.sticky ? this._source._getTooltipAnchor() : [0, 0]);
			}
		});
		var tooltip = function(options, source) {
			return new Tooltip(options, source);
		};
		Map.include({
			openTooltip: function(tooltip, latlng, options) {
				this._initOverlay(Tooltip, tooltip, latlng, options).openOn(this);
				return this;
			},
			closeTooltip: function(tooltip) {
				tooltip.close();
				return this;
			}
		});
		Layer.include({
			bindTooltip: function(content, options) {
				if (this._tooltip && this.isTooltipOpen()) this.unbindTooltip();
				this._tooltip = this._initOverlay(Tooltip, this._tooltip, content, options);
				this._initTooltipInteractions();
				if (this._tooltip.options.permanent && this._map && this._map.hasLayer(this)) this.openTooltip();
				return this;
			},
			unbindTooltip: function() {
				if (this._tooltip) {
					this._initTooltipInteractions(true);
					this.closeTooltip();
					this._tooltip = null;
				}
				return this;
			},
			_initTooltipInteractions: function(remove) {
				if (!remove && this._tooltipHandlersAdded) return;
				var onOff = remove ? "off" : "on", events = {
					remove: this.closeTooltip,
					move: this._moveTooltip
				};
				if (!this._tooltip.options.permanent) {
					events.mouseover = this._openTooltip;
					events.mouseout = this.closeTooltip;
					events.click = this._openTooltip;
					if (this._map) this._addFocusListeners();
					else events.add = this._addFocusListeners;
				} else events.add = this._openTooltip;
				if (this._tooltip.options.sticky) events.mousemove = this._moveTooltip;
				this[onOff](events);
				this._tooltipHandlersAdded = !remove;
			},
			openTooltip: function(latlng) {
				if (this._tooltip) {
					if (!(this instanceof FeatureGroup)) this._tooltip._source = this;
					if (this._tooltip._prepareOpen(latlng)) {
						this._tooltip.openOn(this._map);
						if (this.getElement) this._setAriaDescribedByOnLayer(this);
						else if (this.eachLayer) this.eachLayer(this._setAriaDescribedByOnLayer, this);
					}
				}
				return this;
			},
			closeTooltip: function() {
				if (this._tooltip) return this._tooltip.close();
			},
			toggleTooltip: function() {
				if (this._tooltip) this._tooltip.toggle(this);
				return this;
			},
			isTooltipOpen: function() {
				return this._tooltip.isOpen();
			},
			setTooltipContent: function(content) {
				if (this._tooltip) this._tooltip.setContent(content);
				return this;
			},
			getTooltip: function() {
				return this._tooltip;
			},
			_addFocusListeners: function() {
				if (this.getElement) this._addFocusListenersOnLayer(this);
				else if (this.eachLayer) this.eachLayer(this._addFocusListenersOnLayer, this);
			},
			_addFocusListenersOnLayer: function(layer) {
				var el = typeof layer.getElement === "function" && layer.getElement();
				if (el) {
					on(el, "focus", function() {
						this._tooltip._source = layer;
						this.openTooltip();
					}, this);
					on(el, "blur", this.closeTooltip, this);
				}
			},
			_setAriaDescribedByOnLayer: function(layer) {
				var el = typeof layer.getElement === "function" && layer.getElement();
				if (el) el.setAttribute("aria-describedby", this._tooltip._container.id);
			},
			_openTooltip: function(e) {
				if (!this._tooltip || !this._map) return;
				if (this._map.dragging && this._map.dragging.moving() && !this._openOnceFlag) {
					this._openOnceFlag = true;
					var that = this;
					this._map.once("moveend", function() {
						that._openOnceFlag = false;
						that._openTooltip(e);
					});
					return;
				}
				this._tooltip._source = e.layer || e.target;
				this.openTooltip(this._tooltip.options.sticky ? e.latlng : void 0);
			},
			_moveTooltip: function(e) {
				var latlng = e.latlng, containerPoint, layerPoint;
				if (this._tooltip.options.sticky && e.originalEvent) {
					containerPoint = this._map.mouseEventToContainerPoint(e.originalEvent);
					layerPoint = this._map.containerPointToLayerPoint(containerPoint);
					latlng = this._map.layerPointToLatLng(layerPoint);
				}
				this._tooltip.setLatLng(latlng);
			}
		});
		var DivIcon = Icon.extend({
			options: {
				iconSize: [12, 12],
				html: false,
				bgPos: null,
				className: "leaflet-div-icon"
			},
			createIcon: function(oldIcon) {
				var div = oldIcon && oldIcon.tagName === "DIV" ? oldIcon : document.createElement("div"), options = this.options;
				if (options.html instanceof Element) {
					empty(div);
					div.appendChild(options.html);
				} else div.innerHTML = options.html !== false ? options.html : "";
				if (options.bgPos) {
					var bgPos = toPoint(options.bgPos);
					div.style.backgroundPosition = -bgPos.x + "px " + -bgPos.y + "px";
				}
				this._setIconStyles(div, "icon");
				return div;
			},
			createShadow: function() {
				return null;
			}
		});
		function divIcon(options) {
			return new DivIcon(options);
		}
		Icon.Default = IconDefault;
		var GridLayer = Layer.extend({
			options: {
				tileSize: 256,
				opacity: 1,
				updateWhenIdle: Browser.mobile,
				updateWhenZooming: true,
				updateInterval: 200,
				zIndex: 1,
				bounds: null,
				minZoom: 0,
				maxZoom: void 0,
				maxNativeZoom: void 0,
				minNativeZoom: void 0,
				noWrap: false,
				pane: "tilePane",
				className: "",
				keepBuffer: 2
			},
			initialize: function(options) {
				setOptions(this, options);
			},
			onAdd: function() {
				this._initContainer();
				this._levels = {};
				this._tiles = {};
				this._resetView();
			},
			beforeAdd: function(map) {
				map._addZoomLimit(this);
			},
			onRemove: function(map) {
				this._removeAllTiles();
				remove(this._container);
				map._removeZoomLimit(this);
				this._container = null;
				this._tileZoom = void 0;
			},
			bringToFront: function() {
				if (this._map) {
					toFront(this._container);
					this._setAutoZIndex(Math.max);
				}
				return this;
			},
			bringToBack: function() {
				if (this._map) {
					toBack(this._container);
					this._setAutoZIndex(Math.min);
				}
				return this;
			},
			getContainer: function() {
				return this._container;
			},
			setOpacity: function(opacity) {
				this.options.opacity = opacity;
				this._updateOpacity();
				return this;
			},
			setZIndex: function(zIndex) {
				this.options.zIndex = zIndex;
				this._updateZIndex();
				return this;
			},
			isLoading: function() {
				return this._loading;
			},
			redraw: function() {
				if (this._map) {
					this._removeAllTiles();
					var tileZoom = this._clampZoom(this._map.getZoom());
					if (tileZoom !== this._tileZoom) {
						this._tileZoom = tileZoom;
						this._updateLevels();
					}
					this._update();
				}
				return this;
			},
			getEvents: function() {
				var events = {
					viewprereset: this._invalidateAll,
					viewreset: this._resetView,
					zoom: this._resetView,
					moveend: this._onMoveEnd
				};
				if (!this.options.updateWhenIdle) {
					if (!this._onMove) this._onMove = throttle(this._onMoveEnd, this.options.updateInterval, this);
					events.move = this._onMove;
				}
				if (this._zoomAnimated) events.zoomanim = this._animateZoom;
				return events;
			},
			createTile: function() {
				return document.createElement("div");
			},
			getTileSize: function() {
				var s = this.options.tileSize;
				return s instanceof Point ? s : new Point(s, s);
			},
			_updateZIndex: function() {
				if (this._container && this.options.zIndex !== void 0 && this.options.zIndex !== null) this._container.style.zIndex = this.options.zIndex;
			},
			_setAutoZIndex: function(compare) {
				var layers = this.getPane().children, edgeZIndex = -compare(-1e400, 1e400);
				for (var i = 0, len = layers.length, zIndex; i < len; i++) {
					zIndex = layers[i].style.zIndex;
					if (layers[i] !== this._container && zIndex) edgeZIndex = compare(edgeZIndex, +zIndex);
				}
				if (isFinite(edgeZIndex)) {
					this.options.zIndex = edgeZIndex + compare(-1, 1);
					this._updateZIndex();
				}
			},
			_updateOpacity: function() {
				if (!this._map) return;
				if (Browser.ielt9) return;
				setOpacity(this._container, this.options.opacity);
				var now = +/* @__PURE__ */ new Date(), nextFrame = false, willPrune = false;
				for (var key in this._tiles) {
					var tile = this._tiles[key];
					if (!tile.current || !tile.loaded) continue;
					var fade = Math.min(1, (now - tile.loaded) / 200);
					setOpacity(tile.el, fade);
					if (fade < 1) nextFrame = true;
					else {
						if (tile.active) willPrune = true;
						else this._onOpaqueTile(tile);
						tile.active = true;
					}
				}
				if (willPrune && !this._noPrune) this._pruneTiles();
				if (nextFrame) {
					cancelAnimFrame(this._fadeFrame);
					this._fadeFrame = requestAnimFrame(this._updateOpacity, this);
				}
			},
			_onOpaqueTile: falseFn,
			_initContainer: function() {
				if (this._container) return;
				this._container = create$1("div", "leaflet-layer " + (this.options.className || ""));
				this._updateZIndex();
				if (this.options.opacity < 1) this._updateOpacity();
				this.getPane().appendChild(this._container);
			},
			_updateLevels: function() {
				var zoom = this._tileZoom, maxZoom = this.options.maxZoom;
				if (zoom === void 0) return;
				for (var z in this._levels) {
					z = Number(z);
					if (this._levels[z].el.children.length || z === zoom) {
						this._levels[z].el.style.zIndex = maxZoom - Math.abs(zoom - z);
						this._onUpdateLevel(z);
					} else {
						remove(this._levels[z].el);
						this._removeTilesAtZoom(z);
						this._onRemoveLevel(z);
						delete this._levels[z];
					}
				}
				var level = this._levels[zoom], map = this._map;
				if (!level) {
					level = this._levels[zoom] = {};
					level.el = create$1("div", "leaflet-tile-container leaflet-zoom-animated", this._container);
					level.el.style.zIndex = maxZoom;
					level.origin = map.project(map.unproject(map.getPixelOrigin()), zoom).round();
					level.zoom = zoom;
					this._setZoomTransform(level, map.getCenter(), map.getZoom());
					level.el.offsetWidth;
					this._onCreateLevel(level);
				}
				this._level = level;
				return level;
			},
			_onUpdateLevel: falseFn,
			_onRemoveLevel: falseFn,
			_onCreateLevel: falseFn,
			_pruneTiles: function() {
				if (!this._map) return;
				var key, tile;
				var zoom = this._map.getZoom();
				if (zoom > this.options.maxZoom || zoom < this.options.minZoom) {
					this._removeAllTiles();
					return;
				}
				for (key in this._tiles) {
					tile = this._tiles[key];
					tile.retain = tile.current;
				}
				for (key in this._tiles) {
					tile = this._tiles[key];
					if (tile.current && !tile.active) {
						var coords = tile.coords;
						if (!this._retainParent(coords.x, coords.y, coords.z, coords.z - 5)) this._retainChildren(coords.x, coords.y, coords.z, coords.z + 2);
					}
				}
				for (key in this._tiles) if (!this._tiles[key].retain) this._removeTile(key);
			},
			_removeTilesAtZoom: function(zoom) {
				for (var key in this._tiles) {
					if (this._tiles[key].coords.z !== zoom) continue;
					this._removeTile(key);
				}
			},
			_removeAllTiles: function() {
				for (var key in this._tiles) this._removeTile(key);
			},
			_invalidateAll: function() {
				for (var z in this._levels) {
					remove(this._levels[z].el);
					this._onRemoveLevel(Number(z));
					delete this._levels[z];
				}
				this._removeAllTiles();
				this._tileZoom = void 0;
			},
			_retainParent: function(x, y, z, minZoom) {
				var x2 = Math.floor(x / 2), y2 = Math.floor(y / 2), z2 = z - 1, coords2 = new Point(+x2, +y2);
				coords2.z = +z2;
				var key = this._tileCoordsToKey(coords2), tile = this._tiles[key];
				if (tile && tile.active) {
					tile.retain = true;
					return true;
				} else if (tile && tile.loaded) tile.retain = true;
				if (z2 > minZoom) return this._retainParent(x2, y2, z2, minZoom);
				return false;
			},
			_retainChildren: function(x, y, z, maxZoom) {
				for (var i = 2 * x; i < 2 * x + 2; i++) for (var j = 2 * y; j < 2 * y + 2; j++) {
					var coords = new Point(i, j);
					coords.z = z + 1;
					var key = this._tileCoordsToKey(coords), tile = this._tiles[key];
					if (tile && tile.active) {
						tile.retain = true;
						continue;
					} else if (tile && tile.loaded) tile.retain = true;
					if (z + 1 < maxZoom) this._retainChildren(i, j, z + 1, maxZoom);
				}
			},
			_resetView: function(e) {
				var animating = e && (e.pinch || e.flyTo);
				this._setView(this._map.getCenter(), this._map.getZoom(), animating, animating);
			},
			_animateZoom: function(e) {
				this._setView(e.center, e.zoom, true, e.noUpdate);
			},
			_clampZoom: function(zoom) {
				var options = this.options;
				if (void 0 !== options.minNativeZoom && zoom < options.minNativeZoom) return options.minNativeZoom;
				if (void 0 !== options.maxNativeZoom && options.maxNativeZoom < zoom) return options.maxNativeZoom;
				return zoom;
			},
			_setView: function(center, zoom, noPrune, noUpdate) {
				var tileZoom = Math.round(zoom);
				if (this.options.maxZoom !== void 0 && tileZoom > this.options.maxZoom || this.options.minZoom !== void 0 && tileZoom < this.options.minZoom) tileZoom = void 0;
				else tileZoom = this._clampZoom(tileZoom);
				var tileZoomChanged = this.options.updateWhenZooming && tileZoom !== this._tileZoom;
				if (!noUpdate || tileZoomChanged) {
					this._tileZoom = tileZoom;
					if (this._abortLoading) this._abortLoading();
					this._updateLevels();
					this._resetGrid();
					if (tileZoom !== void 0) this._update(center);
					if (!noPrune) this._pruneTiles();
					this._noPrune = !!noPrune;
				}
				this._setZoomTransforms(center, zoom);
			},
			_setZoomTransforms: function(center, zoom) {
				for (var i in this._levels) this._setZoomTransform(this._levels[i], center, zoom);
			},
			_setZoomTransform: function(level, center, zoom) {
				var scale = this._map.getZoomScale(zoom, level.zoom), translate = level.origin.multiplyBy(scale).subtract(this._map._getNewPixelOrigin(center, zoom)).round();
				if (Browser.any3d) setTransform(level.el, translate, scale);
				else setPosition(level.el, translate);
			},
			_resetGrid: function() {
				var map = this._map, crs = map.options.crs, tileSize = this._tileSize = this.getTileSize(), tileZoom = this._tileZoom;
				var bounds = this._map.getPixelWorldBounds(this._tileZoom);
				if (bounds) this._globalTileRange = this._pxBoundsToTileRange(bounds);
				this._wrapX = crs.wrapLng && !this.options.noWrap && [Math.floor(map.project([0, crs.wrapLng[0]], tileZoom).x / tileSize.x), Math.ceil(map.project([0, crs.wrapLng[1]], tileZoom).x / tileSize.y)];
				this._wrapY = crs.wrapLat && !this.options.noWrap && [Math.floor(map.project([crs.wrapLat[0], 0], tileZoom).y / tileSize.x), Math.ceil(map.project([crs.wrapLat[1], 0], tileZoom).y / tileSize.y)];
			},
			_onMoveEnd: function() {
				if (!this._map || this._map._animatingZoom) return;
				this._update();
			},
			_getTiledPixelBounds: function(center) {
				var map = this._map, mapZoom = map._animatingZoom ? Math.max(map._animateToZoom, map.getZoom()) : map.getZoom(), scale = map.getZoomScale(mapZoom, this._tileZoom), pixelCenter = map.project(center, this._tileZoom).floor(), halfSize = map.getSize().divideBy(scale * 2);
				return new Bounds(pixelCenter.subtract(halfSize), pixelCenter.add(halfSize));
			},
			_update: function(center) {
				var map = this._map;
				if (!map) return;
				var zoom = this._clampZoom(map.getZoom());
				if (center === void 0) center = map.getCenter();
				if (this._tileZoom === void 0) return;
				var pixelBounds = this._getTiledPixelBounds(center), tileRange = this._pxBoundsToTileRange(pixelBounds), tileCenter = tileRange.getCenter(), queue = [], margin = this.options.keepBuffer, noPruneRange = new Bounds(tileRange.getBottomLeft().subtract([margin, -margin]), tileRange.getTopRight().add([margin, -margin]));
				if (!(isFinite(tileRange.min.x) && isFinite(tileRange.min.y) && isFinite(tileRange.max.x) && isFinite(tileRange.max.y))) throw new Error("Attempted to load an infinite number of tiles");
				for (var key in this._tiles) {
					var c = this._tiles[key].coords;
					if (c.z !== this._tileZoom || !noPruneRange.contains(new Point(c.x, c.y))) this._tiles[key].current = false;
				}
				if (Math.abs(zoom - this._tileZoom) > 1) {
					this._setView(center, zoom);
					return;
				}
				for (var j = tileRange.min.y; j <= tileRange.max.y; j++) for (var i = tileRange.min.x; i <= tileRange.max.x; i++) {
					var coords = new Point(i, j);
					coords.z = this._tileZoom;
					if (!this._isValidTile(coords)) continue;
					var tile = this._tiles[this._tileCoordsToKey(coords)];
					if (tile) tile.current = true;
					else queue.push(coords);
				}
				queue.sort(function(a, b) {
					return a.distanceTo(tileCenter) - b.distanceTo(tileCenter);
				});
				if (queue.length !== 0) {
					if (!this._loading) {
						this._loading = true;
						this.fire("loading");
					}
					var fragment = document.createDocumentFragment();
					for (i = 0; i < queue.length; i++) this._addTile(queue[i], fragment);
					this._level.el.appendChild(fragment);
				}
			},
			_isValidTile: function(coords) {
				var crs = this._map.options.crs;
				if (!crs.infinite) {
					var bounds = this._globalTileRange;
					if (!crs.wrapLng && (coords.x < bounds.min.x || coords.x > bounds.max.x) || !crs.wrapLat && (coords.y < bounds.min.y || coords.y > bounds.max.y)) return false;
				}
				if (!this.options.bounds) return true;
				var tileBounds = this._tileCoordsToBounds(coords);
				return toLatLngBounds(this.options.bounds).overlaps(tileBounds);
			},
			_keyToBounds: function(key) {
				return this._tileCoordsToBounds(this._keyToTileCoords(key));
			},
			_tileCoordsToNwSe: function(coords) {
				var map = this._map, tileSize = this.getTileSize(), nwPoint = coords.scaleBy(tileSize), sePoint = nwPoint.add(tileSize);
				return [map.unproject(nwPoint, coords.z), map.unproject(sePoint, coords.z)];
			},
			_tileCoordsToBounds: function(coords) {
				var bp = this._tileCoordsToNwSe(coords), bounds = new LatLngBounds(bp[0], bp[1]);
				if (!this.options.noWrap) bounds = this._map.wrapLatLngBounds(bounds);
				return bounds;
			},
			_tileCoordsToKey: function(coords) {
				return coords.x + ":" + coords.y + ":" + coords.z;
			},
			_keyToTileCoords: function(key) {
				var k = key.split(":"), coords = new Point(+k[0], +k[1]);
				coords.z = +k[2];
				return coords;
			},
			_removeTile: function(key) {
				var tile = this._tiles[key];
				if (!tile) return;
				remove(tile.el);
				delete this._tiles[key];
				this.fire("tileunload", {
					tile: tile.el,
					coords: this._keyToTileCoords(key)
				});
			},
			_initTile: function(tile) {
				addClass(tile, "leaflet-tile");
				var tileSize = this.getTileSize();
				tile.style.width = tileSize.x + "px";
				tile.style.height = tileSize.y + "px";
				tile.onselectstart = falseFn;
				tile.onmousemove = falseFn;
				if (Browser.ielt9 && this.options.opacity < 1) setOpacity(tile, this.options.opacity);
			},
			_addTile: function(coords, container) {
				var tilePos = this._getTilePos(coords), key = this._tileCoordsToKey(coords);
				var tile = this.createTile(this._wrapCoords(coords), bind(this._tileReady, this, coords));
				this._initTile(tile);
				if (this.createTile.length < 2) requestAnimFrame(bind(this._tileReady, this, coords, null, tile));
				setPosition(tile, tilePos);
				this._tiles[key] = {
					el: tile,
					coords,
					current: true
				};
				container.appendChild(tile);
				this.fire("tileloadstart", {
					tile,
					coords
				});
			},
			_tileReady: function(coords, err, tile) {
				if (err) this.fire("tileerror", {
					error: err,
					tile,
					coords
				});
				var key = this._tileCoordsToKey(coords);
				tile = this._tiles[key];
				if (!tile) return;
				tile.loaded = +/* @__PURE__ */ new Date();
				if (this._map._fadeAnimated) {
					setOpacity(tile.el, 0);
					cancelAnimFrame(this._fadeFrame);
					this._fadeFrame = requestAnimFrame(this._updateOpacity, this);
				} else {
					tile.active = true;
					this._pruneTiles();
				}
				if (!err) {
					addClass(tile.el, "leaflet-tile-loaded");
					this.fire("tileload", {
						tile: tile.el,
						coords
					});
				}
				if (this._noTilesToLoad()) {
					this._loading = false;
					this.fire("load");
					if (Browser.ielt9 || !this._map._fadeAnimated) requestAnimFrame(this._pruneTiles, this);
					else setTimeout(bind(this._pruneTiles, this), 250);
				}
			},
			_getTilePos: function(coords) {
				return coords.scaleBy(this.getTileSize()).subtract(this._level.origin);
			},
			_wrapCoords: function(coords) {
				var newCoords = new Point(this._wrapX ? wrapNum(coords.x, this._wrapX) : coords.x, this._wrapY ? wrapNum(coords.y, this._wrapY) : coords.y);
				newCoords.z = coords.z;
				return newCoords;
			},
			_pxBoundsToTileRange: function(bounds) {
				var tileSize = this.getTileSize();
				return new Bounds(bounds.min.unscaleBy(tileSize).floor(), bounds.max.unscaleBy(tileSize).ceil().subtract([1, 1]));
			},
			_noTilesToLoad: function() {
				for (var key in this._tiles) if (!this._tiles[key].loaded) return false;
				return true;
			}
		});
		function gridLayer(options) {
			return new GridLayer(options);
		}
		var TileLayer = GridLayer.extend({
			options: {
				minZoom: 0,
				maxZoom: 18,
				subdomains: "abc",
				errorTileUrl: "",
				zoomOffset: 0,
				tms: false,
				zoomReverse: false,
				detectRetina: false,
				crossOrigin: false,
				referrerPolicy: false
			},
			initialize: function(url, options) {
				this._url = url;
				options = setOptions(this, options);
				if (options.detectRetina && Browser.retina && options.maxZoom > 0) {
					options.tileSize = Math.floor(options.tileSize / 2);
					if (!options.zoomReverse) {
						options.zoomOffset++;
						options.maxZoom = Math.max(options.minZoom, options.maxZoom - 1);
					} else {
						options.zoomOffset--;
						options.minZoom = Math.min(options.maxZoom, options.minZoom + 1);
					}
					options.minZoom = Math.max(0, options.minZoom);
				} else if (!options.zoomReverse) options.maxZoom = Math.max(options.minZoom, options.maxZoom);
				else options.minZoom = Math.min(options.maxZoom, options.minZoom);
				if (typeof options.subdomains === "string") options.subdomains = options.subdomains.split("");
				this.on("tileunload", this._onTileRemove);
			},
			setUrl: function(url, noRedraw) {
				if (this._url === url && noRedraw === void 0) noRedraw = true;
				this._url = url;
				if (!noRedraw) this.redraw();
				return this;
			},
			createTile: function(coords, done) {
				var tile = document.createElement("img");
				on(tile, "load", bind(this._tileOnLoad, this, done, tile));
				on(tile, "error", bind(this._tileOnError, this, done, tile));
				if (this.options.crossOrigin || this.options.crossOrigin === "") tile.crossOrigin = this.options.crossOrigin === true ? "" : this.options.crossOrigin;
				if (typeof this.options.referrerPolicy === "string") tile.referrerPolicy = this.options.referrerPolicy;
				tile.alt = "";
				tile.src = this.getTileUrl(coords);
				return tile;
			},
			getTileUrl: function(coords) {
				var data = {
					r: Browser.retina ? "@2x" : "",
					s: this._getSubdomain(coords),
					x: coords.x,
					y: coords.y,
					z: this._getZoomForUrl()
				};
				if (this._map && !this._map.options.crs.infinite) {
					var invertedY = this._globalTileRange.max.y - coords.y;
					if (this.options.tms) data["y"] = invertedY;
					data["-y"] = invertedY;
				}
				return template(this._url, extend(data, this.options));
			},
			_tileOnLoad: function(done, tile) {
				if (Browser.ielt9) setTimeout(bind(done, this, null, tile), 0);
				else done(null, tile);
			},
			_tileOnError: function(done, tile, e) {
				var errorUrl = this.options.errorTileUrl;
				if (errorUrl && tile.getAttribute("src") !== errorUrl) tile.src = errorUrl;
				done(e, tile);
			},
			_onTileRemove: function(e) {
				e.tile.onload = null;
			},
			_getZoomForUrl: function() {
				var zoom = this._tileZoom, maxZoom = this.options.maxZoom, zoomReverse = this.options.zoomReverse, zoomOffset = this.options.zoomOffset;
				if (zoomReverse) zoom = maxZoom - zoom;
				return zoom + zoomOffset;
			},
			_getSubdomain: function(tilePoint) {
				var index = Math.abs(tilePoint.x + tilePoint.y) % this.options.subdomains.length;
				return this.options.subdomains[index];
			},
			_abortLoading: function() {
				var i, tile;
				for (i in this._tiles) if (this._tiles[i].coords.z !== this._tileZoom) {
					tile = this._tiles[i].el;
					tile.onload = falseFn;
					tile.onerror = falseFn;
					if (!tile.complete) {
						tile.src = emptyImageUrl;
						var coords = this._tiles[i].coords;
						remove(tile);
						delete this._tiles[i];
						this.fire("tileabort", {
							tile,
							coords
						});
					}
				}
			},
			_removeTile: function(key) {
				var tile = this._tiles[key];
				if (!tile) return;
				tile.el.setAttribute("src", emptyImageUrl);
				return GridLayer.prototype._removeTile.call(this, key);
			},
			_tileReady: function(coords, err, tile) {
				if (!this._map || tile && tile.getAttribute("src") === emptyImageUrl) return;
				return GridLayer.prototype._tileReady.call(this, coords, err, tile);
			}
		});
		function tileLayer(url, options) {
			return new TileLayer(url, options);
		}
		var TileLayerWMS = TileLayer.extend({
			defaultWmsParams: {
				service: "WMS",
				request: "GetMap",
				layers: "",
				styles: "",
				format: "image/jpeg",
				transparent: false,
				version: "1.1.1"
			},
			options: {
				crs: null,
				uppercase: false
			},
			initialize: function(url, options) {
				this._url = url;
				var wmsParams = extend({}, this.defaultWmsParams);
				for (var i in options) if (!(i in this.options)) wmsParams[i] = options[i];
				options = setOptions(this, options);
				var realRetina = options.detectRetina && Browser.retina ? 2 : 1;
				var tileSize = this.getTileSize();
				wmsParams.width = tileSize.x * realRetina;
				wmsParams.height = tileSize.y * realRetina;
				this.wmsParams = wmsParams;
			},
			onAdd: function(map) {
				this._crs = this.options.crs || map.options.crs;
				this._wmsVersion = parseFloat(this.wmsParams.version);
				var projectionKey = this._wmsVersion >= 1.3 ? "crs" : "srs";
				this.wmsParams[projectionKey] = this._crs.code;
				TileLayer.prototype.onAdd.call(this, map);
			},
			getTileUrl: function(coords) {
				var tileBounds = this._tileCoordsToNwSe(coords), crs = this._crs, bounds = toBounds(crs.project(tileBounds[0]), crs.project(tileBounds[1])), min = bounds.min, max = bounds.max, bbox = (this._wmsVersion >= 1.3 && this._crs === EPSG4326 ? [
					min.y,
					min.x,
					max.y,
					max.x
				] : [
					min.x,
					min.y,
					max.x,
					max.y
				]).join(","), url = TileLayer.prototype.getTileUrl.call(this, coords);
				return url + getParamString(this.wmsParams, url, this.options.uppercase) + (this.options.uppercase ? "&BBOX=" : "&bbox=") + bbox;
			},
			setParams: function(params, noRedraw) {
				extend(this.wmsParams, params);
				if (!noRedraw) this.redraw();
				return this;
			}
		});
		function tileLayerWMS(url, options) {
			return new TileLayerWMS(url, options);
		}
		TileLayer.WMS = TileLayerWMS;
		tileLayer.wms = tileLayerWMS;
		var Renderer = Layer.extend({
			options: { padding: .1 },
			initialize: function(options) {
				setOptions(this, options);
				stamp(this);
				this._layers = this._layers || {};
			},
			onAdd: function() {
				if (!this._container) {
					this._initContainer();
					addClass(this._container, "leaflet-zoom-animated");
				}
				this.getPane().appendChild(this._container);
				this._update();
				this.on("update", this._updatePaths, this);
			},
			onRemove: function() {
				this.off("update", this._updatePaths, this);
				this._destroyContainer();
			},
			getEvents: function() {
				var events = {
					viewreset: this._reset,
					zoom: this._onZoom,
					moveend: this._update,
					zoomend: this._onZoomEnd
				};
				if (this._zoomAnimated) events.zoomanim = this._onAnimZoom;
				return events;
			},
			_onAnimZoom: function(ev) {
				this._updateTransform(ev.center, ev.zoom);
			},
			_onZoom: function() {
				this._updateTransform(this._map.getCenter(), this._map.getZoom());
			},
			_updateTransform: function(center, zoom) {
				var scale = this._map.getZoomScale(zoom, this._zoom), viewHalf = this._map.getSize().multiplyBy(.5 + this.options.padding), currentCenterPoint = this._map.project(this._center, zoom), topLeftOffset = viewHalf.multiplyBy(-scale).add(currentCenterPoint).subtract(this._map._getNewPixelOrigin(center, zoom));
				if (Browser.any3d) setTransform(this._container, topLeftOffset, scale);
				else setPosition(this._container, topLeftOffset);
			},
			_reset: function() {
				this._update();
				this._updateTransform(this._center, this._zoom);
				for (var id in this._layers) this._layers[id]._reset();
			},
			_onZoomEnd: function() {
				for (var id in this._layers) this._layers[id]._project();
			},
			_updatePaths: function() {
				for (var id in this._layers) this._layers[id]._update();
			},
			_update: function() {
				var p = this.options.padding, size = this._map.getSize(), min = this._map.containerPointToLayerPoint(size.multiplyBy(-p)).round();
				this._bounds = new Bounds(min, min.add(size.multiplyBy(1 + p * 2)).round());
				this._center = this._map.getCenter();
				this._zoom = this._map.getZoom();
			}
		});
		var Canvas = Renderer.extend({
			options: { tolerance: 0 },
			getEvents: function() {
				var events = Renderer.prototype.getEvents.call(this);
				events.viewprereset = this._onViewPreReset;
				return events;
			},
			_onViewPreReset: function() {
				this._postponeUpdatePaths = true;
			},
			onAdd: function() {
				Renderer.prototype.onAdd.call(this);
				this._draw();
			},
			_initContainer: function() {
				var container = this._container = document.createElement("canvas");
				on(container, "mousemove", this._onMouseMove, this);
				on(container, "click dblclick mousedown mouseup contextmenu", this._onClick, this);
				on(container, "mouseout", this._handleMouseOut, this);
				container["_leaflet_disable_events"] = true;
				this._ctx = container.getContext("2d");
			},
			_destroyContainer: function() {
				cancelAnimFrame(this._redrawRequest);
				delete this._ctx;
				remove(this._container);
				off(this._container);
				delete this._container;
			},
			_updatePaths: function() {
				if (this._postponeUpdatePaths) return;
				var layer;
				this._redrawBounds = null;
				for (var id in this._layers) {
					layer = this._layers[id];
					layer._update();
				}
				this._redraw();
			},
			_update: function() {
				if (this._map._animatingZoom && this._bounds) return;
				Renderer.prototype._update.call(this);
				var b = this._bounds, container = this._container, size = b.getSize(), m = Browser.retina ? 2 : 1;
				setPosition(container, b.min);
				container.width = m * size.x;
				container.height = m * size.y;
				container.style.width = size.x + "px";
				container.style.height = size.y + "px";
				if (Browser.retina) this._ctx.scale(2, 2);
				this._ctx.translate(-b.min.x, -b.min.y);
				this.fire("update");
			},
			_reset: function() {
				Renderer.prototype._reset.call(this);
				if (this._postponeUpdatePaths) {
					this._postponeUpdatePaths = false;
					this._updatePaths();
				}
			},
			_initPath: function(layer) {
				this._updateDashArray(layer);
				this._layers[stamp(layer)] = layer;
				var order = layer._order = {
					layer,
					prev: this._drawLast,
					next: null
				};
				if (this._drawLast) this._drawLast.next = order;
				this._drawLast = order;
				this._drawFirst = this._drawFirst || this._drawLast;
			},
			_addPath: function(layer) {
				this._requestRedraw(layer);
			},
			_removePath: function(layer) {
				var order = layer._order;
				var next = order.next;
				var prev = order.prev;
				if (next) next.prev = prev;
				else this._drawLast = prev;
				if (prev) prev.next = next;
				else this._drawFirst = next;
				delete layer._order;
				delete this._layers[stamp(layer)];
				this._requestRedraw(layer);
			},
			_updatePath: function(layer) {
				this._extendRedrawBounds(layer);
				layer._project();
				layer._update();
				this._requestRedraw(layer);
			},
			_updateStyle: function(layer) {
				this._updateDashArray(layer);
				this._requestRedraw(layer);
			},
			_updateDashArray: function(layer) {
				if (typeof layer.options.dashArray === "string") {
					var parts = layer.options.dashArray.split(/[, ]+/), dashArray = [], dashValue, i = 0;
					for (; i < parts.length; i++) {
						dashValue = Number(parts[i]);
						if (isNaN(dashValue)) return;
						dashArray.push(dashValue);
					}
					layer.options._dashArray = dashArray;
				} else layer.options._dashArray = layer.options.dashArray;
			},
			_requestRedraw: function(layer) {
				if (!this._map) return;
				this._extendRedrawBounds(layer);
				this._redrawRequest = this._redrawRequest || requestAnimFrame(this._redraw, this);
			},
			_extendRedrawBounds: function(layer) {
				if (layer._pxBounds) {
					var padding = (layer.options.weight || 0) + 1;
					this._redrawBounds = this._redrawBounds || new Bounds();
					this._redrawBounds.extend(layer._pxBounds.min.subtract([padding, padding]));
					this._redrawBounds.extend(layer._pxBounds.max.add([padding, padding]));
				}
			},
			_redraw: function() {
				this._redrawRequest = null;
				if (this._redrawBounds) {
					this._redrawBounds.min._floor();
					this._redrawBounds.max._ceil();
				}
				this._clear();
				this._draw();
				this._redrawBounds = null;
			},
			_clear: function() {
				var bounds = this._redrawBounds;
				if (bounds) {
					var size = bounds.getSize();
					this._ctx.clearRect(bounds.min.x, bounds.min.y, size.x, size.y);
				} else {
					this._ctx.save();
					this._ctx.setTransform(1, 0, 0, 1, 0, 0);
					this._ctx.clearRect(0, 0, this._container.width, this._container.height);
					this._ctx.restore();
				}
			},
			_draw: function() {
				var layer, bounds = this._redrawBounds;
				this._ctx.save();
				if (bounds) {
					var size = bounds.getSize();
					this._ctx.beginPath();
					this._ctx.rect(bounds.min.x, bounds.min.y, size.x, size.y);
					this._ctx.clip();
				}
				this._drawing = true;
				for (var order = this._drawFirst; order; order = order.next) {
					layer = order.layer;
					if (!bounds || layer._pxBounds && layer._pxBounds.intersects(bounds)) layer._updatePath();
				}
				this._drawing = false;
				this._ctx.restore();
			},
			_updatePoly: function(layer, closed) {
				if (!this._drawing) return;
				var i, j, len2, p, parts = layer._parts, len = parts.length, ctx = this._ctx;
				if (!len) return;
				ctx.beginPath();
				for (i = 0; i < len; i++) {
					for (j = 0, len2 = parts[i].length; j < len2; j++) {
						p = parts[i][j];
						ctx[j ? "lineTo" : "moveTo"](p.x, p.y);
					}
					if (closed) ctx.closePath();
				}
				this._fillStroke(ctx, layer);
			},
			_updateCircle: function(layer) {
				if (!this._drawing || layer._empty()) return;
				var p = layer._point, ctx = this._ctx, r = Math.max(Math.round(layer._radius), 1), s = (Math.max(Math.round(layer._radiusY), 1) || r) / r;
				if (s !== 1) {
					ctx.save();
					ctx.scale(1, s);
				}
				ctx.beginPath();
				ctx.arc(p.x, p.y / s, r, 0, Math.PI * 2, false);
				if (s !== 1) ctx.restore();
				this._fillStroke(ctx, layer);
			},
			_fillStroke: function(ctx, layer) {
				var options = layer.options;
				if (options.fill) {
					ctx.globalAlpha = options.fillOpacity;
					ctx.fillStyle = options.fillColor || options.color;
					ctx.fill(options.fillRule || "evenodd");
				}
				if (options.stroke && options.weight !== 0) {
					if (ctx.setLineDash) ctx.setLineDash(layer.options && layer.options._dashArray || []);
					ctx.globalAlpha = options.opacity;
					ctx.lineWidth = options.weight;
					ctx.strokeStyle = options.color;
					ctx.lineCap = options.lineCap;
					ctx.lineJoin = options.lineJoin;
					ctx.stroke();
				}
			},
			_onClick: function(e) {
				var point = this._map.mouseEventToLayerPoint(e), layer, clickedLayer;
				for (var order = this._drawFirst; order; order = order.next) {
					layer = order.layer;
					if (layer.options.interactive && layer._containsPoint(point)) {
						if (!(e.type === "click" || e.type === "preclick") || !this._map._draggableMoved(layer)) clickedLayer = layer;
					}
				}
				this._fireEvent(clickedLayer ? [clickedLayer] : false, e);
			},
			_onMouseMove: function(e) {
				if (!this._map || this._map.dragging.moving() || this._map._animatingZoom) return;
				var point = this._map.mouseEventToLayerPoint(e);
				this._handleMouseHover(e, point);
			},
			_handleMouseOut: function(e) {
				var layer = this._hoveredLayer;
				if (layer) {
					removeClass(this._container, "leaflet-interactive");
					this._fireEvent([layer], e, "mouseout");
					this._hoveredLayer = null;
					this._mouseHoverThrottled = false;
				}
			},
			_handleMouseHover: function(e, point) {
				if (this._mouseHoverThrottled) return;
				var layer, candidateHoveredLayer;
				for (var order = this._drawFirst; order; order = order.next) {
					layer = order.layer;
					if (layer.options.interactive && layer._containsPoint(point)) candidateHoveredLayer = layer;
				}
				if (candidateHoveredLayer !== this._hoveredLayer) {
					this._handleMouseOut(e);
					if (candidateHoveredLayer) {
						addClass(this._container, "leaflet-interactive");
						this._fireEvent([candidateHoveredLayer], e, "mouseover");
						this._hoveredLayer = candidateHoveredLayer;
					}
				}
				this._fireEvent(this._hoveredLayer ? [this._hoveredLayer] : false, e);
				this._mouseHoverThrottled = true;
				setTimeout(bind(function() {
					this._mouseHoverThrottled = false;
				}, this), 32);
			},
			_fireEvent: function(layers, e, type) {
				this._map._fireDOMEvent(e, type || e.type, layers);
			},
			_bringToFront: function(layer) {
				var order = layer._order;
				if (!order) return;
				var next = order.next;
				var prev = order.prev;
				if (next) next.prev = prev;
				else return;
				if (prev) prev.next = next;
				else if (next) this._drawFirst = next;
				order.prev = this._drawLast;
				this._drawLast.next = order;
				order.next = null;
				this._drawLast = order;
				this._requestRedraw(layer);
			},
			_bringToBack: function(layer) {
				var order = layer._order;
				if (!order) return;
				var next = order.next;
				var prev = order.prev;
				if (prev) prev.next = next;
				else return;
				if (next) next.prev = prev;
				else if (prev) this._drawLast = prev;
				order.prev = null;
				order.next = this._drawFirst;
				this._drawFirst.prev = order;
				this._drawFirst = order;
				this._requestRedraw(layer);
			}
		});
		function canvas(options) {
			return Browser.canvas ? new Canvas(options) : null;
		}
		var vmlCreate = (function() {
			try {
				document.namespaces.add("lvml", "urn:schemas-microsoft-com:vml");
				return function(name) {
					return document.createElement("<lvml:" + name + " class=\"lvml\">");
				};
			} catch (e) {}
			return function(name) {
				return document.createElement("<" + name + " xmlns=\"urn:schemas-microsoft.com:vml\" class=\"lvml\">");
			};
		})();
		var vmlMixin = {
			_initContainer: function() {
				this._container = create$1("div", "leaflet-vml-container");
			},
			_update: function() {
				if (this._map._animatingZoom) return;
				Renderer.prototype._update.call(this);
				this.fire("update");
			},
			_initPath: function(layer) {
				var container = layer._container = vmlCreate("shape");
				addClass(container, "leaflet-vml-shape " + (this.options.className || ""));
				container.coordsize = "1 1";
				layer._path = vmlCreate("path");
				container.appendChild(layer._path);
				this._updateStyle(layer);
				this._layers[stamp(layer)] = layer;
			},
			_addPath: function(layer) {
				var container = layer._container;
				this._container.appendChild(container);
				if (layer.options.interactive) layer.addInteractiveTarget(container);
			},
			_removePath: function(layer) {
				var container = layer._container;
				remove(container);
				layer.removeInteractiveTarget(container);
				delete this._layers[stamp(layer)];
			},
			_updateStyle: function(layer) {
				var stroke = layer._stroke, fill = layer._fill, options = layer.options, container = layer._container;
				container.stroked = !!options.stroke;
				container.filled = !!options.fill;
				if (options.stroke) {
					if (!stroke) stroke = layer._stroke = vmlCreate("stroke");
					container.appendChild(stroke);
					stroke.weight = options.weight + "px";
					stroke.color = options.color;
					stroke.opacity = options.opacity;
					if (options.dashArray) stroke.dashStyle = isArray(options.dashArray) ? options.dashArray.join(" ") : options.dashArray.replace(/( *, *)/g, " ");
					else stroke.dashStyle = "";
					stroke.endcap = options.lineCap.replace("butt", "flat");
					stroke.joinstyle = options.lineJoin;
				} else if (stroke) {
					container.removeChild(stroke);
					layer._stroke = null;
				}
				if (options.fill) {
					if (!fill) fill = layer._fill = vmlCreate("fill");
					container.appendChild(fill);
					fill.color = options.fillColor || options.color;
					fill.opacity = options.fillOpacity;
				} else if (fill) {
					container.removeChild(fill);
					layer._fill = null;
				}
			},
			_updateCircle: function(layer) {
				var p = layer._point.round(), r = Math.round(layer._radius), r2 = Math.round(layer._radiusY || r);
				this._setPath(layer, layer._empty() ? "M0 0" : "AL " + p.x + "," + p.y + " " + r + "," + r2 + " 0,23592600");
			},
			_setPath: function(layer, path) {
				layer._path.v = path;
			},
			_bringToFront: function(layer) {
				toFront(layer._container);
			},
			_bringToBack: function(layer) {
				toBack(layer._container);
			}
		};
		var create = Browser.vml ? vmlCreate : svgCreate;
		var SVG = Renderer.extend({
			_initContainer: function() {
				this._container = create("svg");
				this._container.setAttribute("pointer-events", "none");
				this._rootGroup = create("g");
				this._container.appendChild(this._rootGroup);
			},
			_destroyContainer: function() {
				remove(this._container);
				off(this._container);
				delete this._container;
				delete this._rootGroup;
				delete this._svgSize;
			},
			_update: function() {
				if (this._map._animatingZoom && this._bounds) return;
				Renderer.prototype._update.call(this);
				var b = this._bounds, size = b.getSize(), container = this._container;
				if (!this._svgSize || !this._svgSize.equals(size)) {
					this._svgSize = size;
					container.setAttribute("width", size.x);
					container.setAttribute("height", size.y);
				}
				setPosition(container, b.min);
				container.setAttribute("viewBox", [
					b.min.x,
					b.min.y,
					size.x,
					size.y
				].join(" "));
				this.fire("update");
			},
			_initPath: function(layer) {
				var path = layer._path = create("path");
				if (layer.options.className) addClass(path, layer.options.className);
				if (layer.options.interactive) addClass(path, "leaflet-interactive");
				this._updateStyle(layer);
				this._layers[stamp(layer)] = layer;
			},
			_addPath: function(layer) {
				if (!this._rootGroup) this._initContainer();
				this._rootGroup.appendChild(layer._path);
				layer.addInteractiveTarget(layer._path);
			},
			_removePath: function(layer) {
				remove(layer._path);
				layer.removeInteractiveTarget(layer._path);
				delete this._layers[stamp(layer)];
			},
			_updatePath: function(layer) {
				layer._project();
				layer._update();
			},
			_updateStyle: function(layer) {
				var path = layer._path, options = layer.options;
				if (!path) return;
				if (options.stroke) {
					path.setAttribute("stroke", options.color);
					path.setAttribute("stroke-opacity", options.opacity);
					path.setAttribute("stroke-width", options.weight);
					path.setAttribute("stroke-linecap", options.lineCap);
					path.setAttribute("stroke-linejoin", options.lineJoin);
					if (options.dashArray) path.setAttribute("stroke-dasharray", options.dashArray);
					else path.removeAttribute("stroke-dasharray");
					if (options.dashOffset) path.setAttribute("stroke-dashoffset", options.dashOffset);
					else path.removeAttribute("stroke-dashoffset");
				} else path.setAttribute("stroke", "none");
				if (options.fill) {
					path.setAttribute("fill", options.fillColor || options.color);
					path.setAttribute("fill-opacity", options.fillOpacity);
					path.setAttribute("fill-rule", options.fillRule || "evenodd");
				} else path.setAttribute("fill", "none");
			},
			_updatePoly: function(layer, closed) {
				this._setPath(layer, pointsToPath(layer._parts, closed));
			},
			_updateCircle: function(layer) {
				var p = layer._point, r = Math.max(Math.round(layer._radius), 1), r2 = Math.max(Math.round(layer._radiusY), 1) || r, arc = "a" + r + "," + r2 + " 0 1,0 ";
				var d = layer._empty() ? "M0 0" : "M" + (p.x - r) + "," + p.y + arc + r * 2 + ",0 " + arc + -r * 2 + ",0 ";
				this._setPath(layer, d);
			},
			_setPath: function(layer, path) {
				layer._path.setAttribute("d", path);
			},
			_bringToFront: function(layer) {
				toFront(layer._path);
			},
			_bringToBack: function(layer) {
				toBack(layer._path);
			}
		});
		if (Browser.vml) SVG.include(vmlMixin);
		function svg(options) {
			return Browser.svg || Browser.vml ? new SVG(options) : null;
		}
		Map.include({
			getRenderer: function(layer) {
				var renderer = layer.options.renderer || this._getPaneRenderer(layer.options.pane) || this.options.renderer || this._renderer;
				if (!renderer) renderer = this._renderer = this._createRenderer();
				if (!this.hasLayer(renderer)) this.addLayer(renderer);
				return renderer;
			},
			_getPaneRenderer: function(name) {
				if (name === "overlayPane" || name === void 0) return false;
				var renderer = this._paneRenderers[name];
				if (renderer === void 0) {
					renderer = this._createRenderer({ pane: name });
					this._paneRenderers[name] = renderer;
				}
				return renderer;
			},
			_createRenderer: function(options) {
				return this.options.preferCanvas && canvas(options) || svg(options);
			}
		});
		var Rectangle = Polygon.extend({
			initialize: function(latLngBounds, options) {
				Polygon.prototype.initialize.call(this, this._boundsToLatLngs(latLngBounds), options);
			},
			setBounds: function(latLngBounds) {
				return this.setLatLngs(this._boundsToLatLngs(latLngBounds));
			},
			_boundsToLatLngs: function(latLngBounds) {
				latLngBounds = toLatLngBounds(latLngBounds);
				return [
					latLngBounds.getSouthWest(),
					latLngBounds.getNorthWest(),
					latLngBounds.getNorthEast(),
					latLngBounds.getSouthEast()
				];
			}
		});
		function rectangle(latLngBounds, options) {
			return new Rectangle(latLngBounds, options);
		}
		SVG.create = create;
		SVG.pointsToPath = pointsToPath;
		GeoJSON.geometryToLayer = geometryToLayer;
		GeoJSON.coordsToLatLng = coordsToLatLng;
		GeoJSON.coordsToLatLngs = coordsToLatLngs;
		GeoJSON.latLngToCoords = latLngToCoords;
		GeoJSON.latLngsToCoords = latLngsToCoords;
		GeoJSON.getFeature = getFeature;
		GeoJSON.asFeature = asFeature;
		Map.mergeOptions({ boxZoom: true });
		var BoxZoom = Handler.extend({
			initialize: function(map) {
				this._map = map;
				this._container = map._container;
				this._pane = map._panes.overlayPane;
				this._resetStateTimeout = 0;
				map.on("unload", this._destroy, this);
			},
			addHooks: function() {
				on(this._container, "mousedown", this._onMouseDown, this);
			},
			removeHooks: function() {
				off(this._container, "mousedown", this._onMouseDown, this);
			},
			moved: function() {
				return this._moved;
			},
			_destroy: function() {
				remove(this._pane);
				delete this._pane;
			},
			_resetState: function() {
				this._resetStateTimeout = 0;
				this._moved = false;
			},
			_clearDeferredResetState: function() {
				if (this._resetStateTimeout !== 0) {
					clearTimeout(this._resetStateTimeout);
					this._resetStateTimeout = 0;
				}
			},
			_onMouseDown: function(e) {
				if (!e.shiftKey || e.which !== 1 && e.button !== 1) return false;
				this._clearDeferredResetState();
				this._resetState();
				disableTextSelection();
				disableImageDrag();
				this._startPoint = this._map.mouseEventToContainerPoint(e);
				on(document, {
					contextmenu: stop,
					mousemove: this._onMouseMove,
					mouseup: this._onMouseUp,
					keydown: this._onKeyDown
				}, this);
			},
			_onMouseMove: function(e) {
				if (!this._moved) {
					this._moved = true;
					this._box = create$1("div", "leaflet-zoom-box", this._container);
					addClass(this._container, "leaflet-crosshair");
					this._map.fire("boxzoomstart");
				}
				this._point = this._map.mouseEventToContainerPoint(e);
				var bounds = new Bounds(this._point, this._startPoint), size = bounds.getSize();
				setPosition(this._box, bounds.min);
				this._box.style.width = size.x + "px";
				this._box.style.height = size.y + "px";
			},
			_finish: function() {
				if (this._moved) {
					remove(this._box);
					removeClass(this._container, "leaflet-crosshair");
				}
				enableTextSelection();
				enableImageDrag();
				off(document, {
					contextmenu: stop,
					mousemove: this._onMouseMove,
					mouseup: this._onMouseUp,
					keydown: this._onKeyDown
				}, this);
			},
			_onMouseUp: function(e) {
				if (e.which !== 1 && e.button !== 1) return;
				this._finish();
				if (!this._moved) return;
				this._clearDeferredResetState();
				this._resetStateTimeout = setTimeout(bind(this._resetState, this), 0);
				var bounds = new LatLngBounds(this._map.containerPointToLatLng(this._startPoint), this._map.containerPointToLatLng(this._point));
				this._map.fitBounds(bounds).fire("boxzoomend", { boxZoomBounds: bounds });
			},
			_onKeyDown: function(e) {
				if (e.keyCode === 27) {
					this._finish();
					this._clearDeferredResetState();
					this._resetState();
				}
			}
		});
		Map.addInitHook("addHandler", "boxZoom", BoxZoom);
		Map.mergeOptions({ doubleClickZoom: true });
		var DoubleClickZoom = Handler.extend({
			addHooks: function() {
				this._map.on("dblclick", this._onDoubleClick, this);
			},
			removeHooks: function() {
				this._map.off("dblclick", this._onDoubleClick, this);
			},
			_onDoubleClick: function(e) {
				var map = this._map, oldZoom = map.getZoom(), delta = map.options.zoomDelta, zoom = e.originalEvent.shiftKey ? oldZoom - delta : oldZoom + delta;
				if (map.options.doubleClickZoom === "center") map.setZoom(zoom);
				else map.setZoomAround(e.containerPoint, zoom);
			}
		});
		Map.addInitHook("addHandler", "doubleClickZoom", DoubleClickZoom);
		Map.mergeOptions({
			dragging: true,
			inertia: true,
			inertiaDeceleration: 3400,
			inertiaMaxSpeed: 1e400,
			easeLinearity: .2,
			worldCopyJump: false,
			maxBoundsViscosity: 0
		});
		var Drag = Handler.extend({
			addHooks: function() {
				if (!this._draggable) {
					var map = this._map;
					this._draggable = new Draggable(map._mapPane, map._container);
					this._draggable.on({
						dragstart: this._onDragStart,
						drag: this._onDrag,
						dragend: this._onDragEnd
					}, this);
					this._draggable.on("predrag", this._onPreDragLimit, this);
					if (map.options.worldCopyJump) {
						this._draggable.on("predrag", this._onPreDragWrap, this);
						map.on("zoomend", this._onZoomEnd, this);
						map.whenReady(this._onZoomEnd, this);
					}
				}
				addClass(this._map._container, "leaflet-grab leaflet-touch-drag");
				this._draggable.enable();
				this._positions = [];
				this._times = [];
			},
			removeHooks: function() {
				removeClass(this._map._container, "leaflet-grab");
				removeClass(this._map._container, "leaflet-touch-drag");
				this._draggable.disable();
			},
			moved: function() {
				return this._draggable && this._draggable._moved;
			},
			moving: function() {
				return this._draggable && this._draggable._moving;
			},
			_onDragStart: function() {
				var map = this._map;
				map._stop();
				if (this._map.options.maxBounds && this._map.options.maxBoundsViscosity) {
					var bounds = toLatLngBounds(this._map.options.maxBounds);
					this._offsetLimit = toBounds(this._map.latLngToContainerPoint(bounds.getNorthWest()).multiplyBy(-1), this._map.latLngToContainerPoint(bounds.getSouthEast()).multiplyBy(-1).add(this._map.getSize()));
					this._viscosity = Math.min(1, Math.max(0, this._map.options.maxBoundsViscosity));
				} else this._offsetLimit = null;
				map.fire("movestart").fire("dragstart");
				if (map.options.inertia) {
					this._positions = [];
					this._times = [];
				}
			},
			_onDrag: function(e) {
				if (this._map.options.inertia) {
					var time = this._lastTime = +/* @__PURE__ */ new Date(), pos = this._lastPos = this._draggable._absPos || this._draggable._newPos;
					this._positions.push(pos);
					this._times.push(time);
					this._prunePositions(time);
				}
				this._map.fire("move", e).fire("drag", e);
			},
			_prunePositions: function(time) {
				while (this._positions.length > 1 && time - this._times[0] > 50) {
					this._positions.shift();
					this._times.shift();
				}
			},
			_onZoomEnd: function() {
				var pxCenter = this._map.getSize().divideBy(2), pxWorldCenter = this._map.latLngToLayerPoint([0, 0]);
				this._initialWorldOffset = pxWorldCenter.subtract(pxCenter).x;
				this._worldWidth = this._map.getPixelWorldBounds().getSize().x;
			},
			_viscousLimit: function(value, threshold) {
				return value - (value - threshold) * this._viscosity;
			},
			_onPreDragLimit: function() {
				if (!this._viscosity || !this._offsetLimit) return;
				var offset = this._draggable._newPos.subtract(this._draggable._startPos);
				var limit = this._offsetLimit;
				if (offset.x < limit.min.x) offset.x = this._viscousLimit(offset.x, limit.min.x);
				if (offset.y < limit.min.y) offset.y = this._viscousLimit(offset.y, limit.min.y);
				if (offset.x > limit.max.x) offset.x = this._viscousLimit(offset.x, limit.max.x);
				if (offset.y > limit.max.y) offset.y = this._viscousLimit(offset.y, limit.max.y);
				this._draggable._newPos = this._draggable._startPos.add(offset);
			},
			_onPreDragWrap: function() {
				var worldWidth = this._worldWidth, halfWidth = Math.round(worldWidth / 2), dx = this._initialWorldOffset, x = this._draggable._newPos.x, newX1 = (x - halfWidth + dx) % worldWidth + halfWidth - dx, newX2 = (x + halfWidth + dx) % worldWidth - halfWidth - dx, newX = Math.abs(newX1 + dx) < Math.abs(newX2 + dx) ? newX1 : newX2;
				this._draggable._absPos = this._draggable._newPos.clone();
				this._draggable._newPos.x = newX;
			},
			_onDragEnd: function(e) {
				var map = this._map, options = map.options, noInertia = !options.inertia || e.noInertia || this._times.length < 2;
				map.fire("dragend", e);
				if (noInertia) map.fire("moveend");
				else {
					this._prunePositions(+/* @__PURE__ */ new Date());
					var direction = this._lastPos.subtract(this._positions[0]), duration = (this._lastTime - this._times[0]) / 1e3, ease = options.easeLinearity, speedVector = direction.multiplyBy(ease / duration), speed = speedVector.distanceTo([0, 0]), limitedSpeed = Math.min(options.inertiaMaxSpeed, speed), limitedSpeedVector = speedVector.multiplyBy(limitedSpeed / speed), decelerationDuration = limitedSpeed / (options.inertiaDeceleration * ease), offset = limitedSpeedVector.multiplyBy(-decelerationDuration / 2).round();
					if (!offset.x && !offset.y) map.fire("moveend");
					else {
						offset = map._limitOffset(offset, map.options.maxBounds);
						requestAnimFrame(function() {
							map.panBy(offset, {
								duration: decelerationDuration,
								easeLinearity: ease,
								noMoveStart: true,
								animate: true
							});
						});
					}
				}
			}
		});
		Map.addInitHook("addHandler", "dragging", Drag);
		Map.mergeOptions({
			keyboard: true,
			keyboardPanDelta: 80
		});
		var Keyboard = Handler.extend({
			keyCodes: {
				left: [37],
				right: [39],
				down: [40],
				up: [38],
				zoomIn: [
					187,
					107,
					61,
					171
				],
				zoomOut: [
					189,
					109,
					54,
					173
				]
			},
			initialize: function(map) {
				this._map = map;
				this._setPanDelta(map.options.keyboardPanDelta);
				this._setZoomDelta(map.options.zoomDelta);
			},
			addHooks: function() {
				var container = this._map._container;
				if (container.tabIndex <= 0) container.tabIndex = "0";
				on(container, {
					focus: this._onFocus,
					blur: this._onBlur,
					mousedown: this._onMouseDown
				}, this);
				this._map.on({
					focus: this._addHooks,
					blur: this._removeHooks
				}, this);
			},
			removeHooks: function() {
				this._removeHooks();
				off(this._map._container, {
					focus: this._onFocus,
					blur: this._onBlur,
					mousedown: this._onMouseDown
				}, this);
				this._map.off({
					focus: this._addHooks,
					blur: this._removeHooks
				}, this);
			},
			_onMouseDown: function() {
				if (this._focused) return;
				var body = document.body, docEl = document.documentElement, top = body.scrollTop || docEl.scrollTop, left = body.scrollLeft || docEl.scrollLeft;
				this._map._container.focus();
				window.scrollTo(left, top);
			},
			_onFocus: function() {
				this._focused = true;
				this._map.fire("focus");
			},
			_onBlur: function() {
				this._focused = false;
				this._map.fire("blur");
			},
			_setPanDelta: function(panDelta) {
				var keys = this._panKeys = {}, codes = this.keyCodes, i = 0, len = codes.left.length;
				for (; i < len; i++) keys[codes.left[i]] = [-1 * panDelta, 0];
				for (i = 0, len = codes.right.length; i < len; i++) keys[codes.right[i]] = [panDelta, 0];
				for (i = 0, len = codes.down.length; i < len; i++) keys[codes.down[i]] = [0, panDelta];
				for (i = 0, len = codes.up.length; i < len; i++) keys[codes.up[i]] = [0, -1 * panDelta];
			},
			_setZoomDelta: function(zoomDelta) {
				var keys = this._zoomKeys = {}, codes = this.keyCodes, i = 0, len = codes.zoomIn.length;
				for (; i < len; i++) keys[codes.zoomIn[i]] = zoomDelta;
				for (i = 0, len = codes.zoomOut.length; i < len; i++) keys[codes.zoomOut[i]] = -zoomDelta;
			},
			_addHooks: function() {
				on(document, "keydown", this._onKeyDown, this);
			},
			_removeHooks: function() {
				off(document, "keydown", this._onKeyDown, this);
			},
			_onKeyDown: function(e) {
				if (e.altKey || e.ctrlKey || e.metaKey) return;
				var key = e.keyCode, map = this._map, offset;
				if (key in this._panKeys) {
					if (!map._panAnim || !map._panAnim._inProgress) {
						offset = this._panKeys[key];
						if (e.shiftKey) offset = toPoint(offset).multiplyBy(3);
						if (map.options.maxBounds) offset = map._limitOffset(toPoint(offset), map.options.maxBounds);
						if (map.options.worldCopyJump) {
							var newLatLng = map.wrapLatLng(map.unproject(map.project(map.getCenter()).add(offset)));
							map.panTo(newLatLng);
						} else map.panBy(offset);
					}
				} else if (key in this._zoomKeys) map.setZoom(map.getZoom() + (e.shiftKey ? 3 : 1) * this._zoomKeys[key]);
				else if (key === 27 && map._popup && map._popup.options.closeOnEscapeKey) map.closePopup();
				else return;
				stop(e);
			}
		});
		Map.addInitHook("addHandler", "keyboard", Keyboard);
		Map.mergeOptions({
			scrollWheelZoom: true,
			wheelDebounceTime: 40,
			wheelPxPerZoomLevel: 60
		});
		var ScrollWheelZoom = Handler.extend({
			addHooks: function() {
				on(this._map._container, "wheel", this._onWheelScroll, this);
				this._delta = 0;
			},
			removeHooks: function() {
				off(this._map._container, "wheel", this._onWheelScroll, this);
			},
			_onWheelScroll: function(e) {
				var delta = getWheelDelta(e);
				var debounce = this._map.options.wheelDebounceTime;
				this._delta += delta;
				this._lastMousePos = this._map.mouseEventToContainerPoint(e);
				if (!this._startTime) this._startTime = +/* @__PURE__ */ new Date();
				var left = Math.max(debounce - (+/* @__PURE__ */ new Date() - this._startTime), 0);
				clearTimeout(this._timer);
				this._timer = setTimeout(bind(this._performZoom, this), left);
				stop(e);
			},
			_performZoom: function() {
				var map = this._map, zoom = map.getZoom(), snap = this._map.options.zoomSnap || 0;
				map._stop();
				var d2 = this._delta / (this._map.options.wheelPxPerZoomLevel * 4), d3 = 4 * Math.log(2 / (1 + Math.exp(-Math.abs(d2)))) / Math.LN2, d4 = snap ? Math.ceil(d3 / snap) * snap : d3, delta = map._limitZoom(zoom + (this._delta > 0 ? d4 : -d4)) - zoom;
				this._delta = 0;
				this._startTime = null;
				if (!delta) return;
				if (map.options.scrollWheelZoom === "center") map.setZoom(zoom + delta);
				else map.setZoomAround(this._lastMousePos, zoom + delta);
			}
		});
		Map.addInitHook("addHandler", "scrollWheelZoom", ScrollWheelZoom);
		var tapHoldDelay = 600;
		Map.mergeOptions({
			tapHold: Browser.touchNative && Browser.safari && Browser.mobile,
			tapTolerance: 15
		});
		var TapHold = Handler.extend({
			addHooks: function() {
				on(this._map._container, "touchstart", this._onDown, this);
			},
			removeHooks: function() {
				off(this._map._container, "touchstart", this._onDown, this);
			},
			_onDown: function(e) {
				clearTimeout(this._holdTimeout);
				if (e.touches.length !== 1) return;
				var first = e.touches[0];
				this._startPos = this._newPos = new Point(first.clientX, first.clientY);
				this._holdTimeout = setTimeout(bind(function() {
					this._cancel();
					if (!this._isTapValid()) return;
					on(document, "touchend", preventDefault);
					on(document, "touchend touchcancel", this._cancelClickPrevent);
					this._simulateEvent("contextmenu", first);
				}, this), tapHoldDelay);
				on(document, "touchend touchcancel contextmenu", this._cancel, this);
				on(document, "touchmove", this._onMove, this);
			},
			_cancelClickPrevent: function cancelClickPrevent() {
				off(document, "touchend", preventDefault);
				off(document, "touchend touchcancel", cancelClickPrevent);
			},
			_cancel: function() {
				clearTimeout(this._holdTimeout);
				off(document, "touchend touchcancel contextmenu", this._cancel, this);
				off(document, "touchmove", this._onMove, this);
			},
			_onMove: function(e) {
				var first = e.touches[0];
				this._newPos = new Point(first.clientX, first.clientY);
			},
			_isTapValid: function() {
				return this._newPos.distanceTo(this._startPos) <= this._map.options.tapTolerance;
			},
			_simulateEvent: function(type, e) {
				var simulatedEvent = new MouseEvent(type, {
					bubbles: true,
					cancelable: true,
					view: window,
					screenX: e.screenX,
					screenY: e.screenY,
					clientX: e.clientX,
					clientY: e.clientY
				});
				simulatedEvent._simulated = true;
				e.target.dispatchEvent(simulatedEvent);
			}
		});
		Map.addInitHook("addHandler", "tapHold", TapHold);
		Map.mergeOptions({
			touchZoom: Browser.touch,
			bounceAtZoomLimits: true
		});
		var TouchZoom = Handler.extend({
			addHooks: function() {
				addClass(this._map._container, "leaflet-touch-zoom");
				on(this._map._container, "touchstart", this._onTouchStart, this);
			},
			removeHooks: function() {
				removeClass(this._map._container, "leaflet-touch-zoom");
				off(this._map._container, "touchstart", this._onTouchStart, this);
			},
			_onTouchStart: function(e) {
				var map = this._map;
				if (!e.touches || e.touches.length !== 2 || map._animatingZoom || this._zooming) return;
				var p1 = map.mouseEventToContainerPoint(e.touches[0]), p2 = map.mouseEventToContainerPoint(e.touches[1]);
				this._centerPoint = map.getSize()._divideBy(2);
				this._startLatLng = map.containerPointToLatLng(this._centerPoint);
				if (map.options.touchZoom !== "center") this._pinchStartLatLng = map.containerPointToLatLng(p1.add(p2)._divideBy(2));
				this._startDist = p1.distanceTo(p2);
				this._startZoom = map.getZoom();
				this._moved = false;
				this._zooming = true;
				map._stop();
				on(document, "touchmove", this._onTouchMove, this);
				on(document, "touchend touchcancel", this._onTouchEnd, this);
				preventDefault(e);
			},
			_onTouchMove: function(e) {
				if (!e.touches || e.touches.length !== 2 || !this._zooming) return;
				var map = this._map, p1 = map.mouseEventToContainerPoint(e.touches[0]), p2 = map.mouseEventToContainerPoint(e.touches[1]), scale = p1.distanceTo(p2) / this._startDist;
				this._zoom = map.getScaleZoom(scale, this._startZoom);
				if (!map.options.bounceAtZoomLimits && (this._zoom < map.getMinZoom() && scale < 1 || this._zoom > map.getMaxZoom() && scale > 1)) this._zoom = map._limitZoom(this._zoom);
				if (map.options.touchZoom === "center") {
					this._center = this._startLatLng;
					if (scale === 1) return;
				} else {
					var delta = p1._add(p2)._divideBy(2)._subtract(this._centerPoint);
					if (scale === 1 && delta.x === 0 && delta.y === 0) return;
					this._center = map.unproject(map.project(this._pinchStartLatLng, this._zoom).subtract(delta), this._zoom);
				}
				if (!this._moved) {
					map._moveStart(true, false);
					this._moved = true;
				}
				cancelAnimFrame(this._animRequest);
				var moveFn = bind(map._move, map, this._center, this._zoom, {
					pinch: true,
					round: false
				}, void 0);
				this._animRequest = requestAnimFrame(moveFn, this, true);
				preventDefault(e);
			},
			_onTouchEnd: function() {
				if (!this._moved || !this._zooming) {
					this._zooming = false;
					return;
				}
				this._zooming = false;
				cancelAnimFrame(this._animRequest);
				off(document, "touchmove", this._onTouchMove, this);
				off(document, "touchend touchcancel", this._onTouchEnd, this);
				if (this._map.options.zoomAnimation) this._map._animateZoom(this._center, this._map._limitZoom(this._zoom), true, this._map.options.zoomSnap);
				else this._map._resetView(this._center, this._map._limitZoom(this._zoom));
			}
		});
		Map.addInitHook("addHandler", "touchZoom", TouchZoom);
		Map.BoxZoom = BoxZoom;
		Map.DoubleClickZoom = DoubleClickZoom;
		Map.Drag = Drag;
		Map.Keyboard = Keyboard;
		Map.ScrollWheelZoom = ScrollWheelZoom;
		Map.TapHold = TapHold;
		Map.TouchZoom = TouchZoom;
		exports.Bounds = Bounds;
		exports.Browser = Browser;
		exports.CRS = CRS;
		exports.Canvas = Canvas;
		exports.Circle = Circle;
		exports.CircleMarker = CircleMarker;
		exports.Class = Class;
		exports.Control = Control;
		exports.DivIcon = DivIcon;
		exports.DivOverlay = DivOverlay;
		exports.DomEvent = DomEvent;
		exports.DomUtil = DomUtil;
		exports.Draggable = Draggable;
		exports.Evented = Evented;
		exports.FeatureGroup = FeatureGroup;
		exports.GeoJSON = GeoJSON;
		exports.GridLayer = GridLayer;
		exports.Handler = Handler;
		exports.Icon = Icon;
		exports.ImageOverlay = ImageOverlay;
		exports.LatLng = LatLng;
		exports.LatLngBounds = LatLngBounds;
		exports.Layer = Layer;
		exports.LayerGroup = LayerGroup;
		exports.LineUtil = LineUtil;
		exports.Map = Map;
		exports.Marker = Marker;
		exports.Mixin = Mixin;
		exports.Path = Path;
		exports.Point = Point;
		exports.PolyUtil = PolyUtil;
		exports.Polygon = Polygon;
		exports.Polyline = Polyline;
		exports.Popup = Popup;
		exports.PosAnimation = PosAnimation;
		exports.Projection = index;
		exports.Rectangle = Rectangle;
		exports.Renderer = Renderer;
		exports.SVG = SVG;
		exports.SVGOverlay = SVGOverlay;
		exports.TileLayer = TileLayer;
		exports.Tooltip = Tooltip;
		exports.Transformation = Transformation;
		exports.Util = Util;
		exports.VideoOverlay = VideoOverlay;
		exports.bind = bind;
		exports.bounds = toBounds;
		exports.canvas = canvas;
		exports.circle = circle;
		exports.circleMarker = circleMarker;
		exports.control = control;
		exports.divIcon = divIcon;
		exports.extend = extend;
		exports.featureGroup = featureGroup;
		exports.geoJSON = geoJSON;
		exports.geoJson = geoJson;
		exports.gridLayer = gridLayer;
		exports.icon = icon;
		exports.imageOverlay = imageOverlay;
		exports.latLng = toLatLng;
		exports.latLngBounds = toLatLngBounds;
		exports.layerGroup = layerGroup;
		exports.map = createMap;
		exports.marker = marker;
		exports.point = toPoint;
		exports.polygon = polygon;
		exports.polyline = polyline;
		exports.popup = popup;
		exports.rectangle = rectangle;
		exports.setOptions = setOptions;
		exports.stamp = stamp;
		exports.svg = svg;
		exports.svgOverlay = svgOverlay;
		exports.tileLayer = tileLayer;
		exports.tooltip = tooltip;
		exports.transformation = toTransformation;
		exports.version = version;
		exports.videoOverlay = videoOverlay;
		var oldL = window.L;
		exports.noConflict = function() {
			window.L = oldL;
			return this;
		};
		window.L = exports;
	}));
})))());
// src/components/MapView.vue
var _hoisted_1$1 = { class: "map-box" };
var _hoisted_2$1 = {
	key: 0,
	class: "map-empty"
};
var MapView_default = /*#__PURE__*/ _plugin_vue_export_helper_default({
	__name: "MapView",
	props: {
		frames: {
			type: Array,
			default: () => []
		},
		frameIndex: {
			type: Number,
			default: 0
		},
		orders: {
			type: Array,
			default: () => []
		},
		networkSize: {
			type: Number,
			default: 12
		},
		spacingM: {
			type: Number,
			default: 120
		},
		selectedOrder: {
			type: [Number, String],
			default: null
		}
	},
	setup(__props) {
		const props = __props;
		const ORIGIN = {
			lat: 31.2304,
			lon: 121.4737
		};
		const mapEl = /* @__PURE__ */ ref(null);
		let map = null;
		let zoneLayer = null;
		let markerLayer = null;
		function nodeLatLon(node) {
			const n = Math.max(2, Number(props.networkSize) || 12);
			const spacing = Number(props.spacingM) || 120;
			const row = Math.floor(Number(node) / n);
			const col = Number(node) % n;
			const center = (n - 1) * spacing / 2;
			const east = col * spacing - center;
			const north = center - row * spacing;
			return [ORIGIN.lat + north / 111320, ORIGIN.lon + east / (111320 * Math.cos(ORIGIN.lat * Math.PI / 180))];
		}
		function gridBounds() {
			const n = Math.max(2, Number(props.networkSize) || 12);
			return import_leaflet_src.default.latLngBounds(nodeLatLon(0), nodeLatLon(n * n - 1));
		}
		function fitBounds() {
			if (!map) return;
			map.fitBounds(gridBounds(), { padding: [26, 26] });
		}
		function render() {
			if (!map || !markerLayer) return;
			markerLayer.clearLayers();
			const frame = props.frames[props.frameIndex];
			if (!frame) return;
			const statusMap = frame.order_states || {};
			const selected = props.selectedOrder === null || props.selectedOrder === void 0 ? null : Number(props.selectedOrder);
			for (const order of props.orders) {
				const st = statusMap[String(order.order_id)];
				if (!st) continue;
				const isSelected = selected !== null && Number(order.order_id) === selected;
				if ([
					"delivered",
					"timed_out",
					"cancelled"
				].includes(st) && !isSelected) continue;
				const pickup = nodeLatLon(order.pickup_node);
				const dropoff = nodeLatLon(order.dropoff_node);
				const dropColor = st === "delivered" ? "#10b981" : st === "timed_out" ? "#c0394b" : "#3b82f6";
				markerLayer.addLayer(import_leaflet_src.default.circleMarker(pickup, {
					radius: isSelected ? 8 : 4,
					color: isSelected ? "#172d4d" : "#ffffff",
					weight: isSelected ? 3 : 1,
					fillColor: "#f59e0b",
					fillOpacity: .95
				}).bindTooltip(`订单 #${order.order_id} 取货 · ${st}`));
				markerLayer.addLayer(import_leaflet_src.default.circleMarker(dropoff, {
					radius: isSelected ? 8 : 4,
					color: isSelected ? "#172d4d" : "#ffffff",
					weight: isSelected ? 3 : 1,
					fillColor: dropColor,
					fillOpacity: .95
				}).bindTooltip(`订单 #${order.order_id} 送达 · ${st}`));
				if (isSelected) markerLayer.addLayer(import_leaflet_src.default.polyline([pickup, dropoff], {
					color: "#d9670f",
					weight: 2,
					opacity: .75,
					dashArray: "5 4"
				}));
			}
			const riderPositions = frame.rider_positions || {};
			const riderTargets = frame.rider_targets || {};
			for (const key of Object.keys(riderPositions)) {
				const riderId = Number(key);
				const here = nodeLatLon(riderPositions[key]);
				const target = riderTargets[key];
				const active = target !== null && target !== void 0;
				if (active) markerLayer.addLayer(import_leaflet_src.default.polyline([here, nodeLatLon(target)], {
					color: "#1f6feb",
					weight: 1,
					opacity: .35,
					dashArray: "4 4"
				}));
				markerLayer.addLayer(import_leaflet_src.default.circleMarker(here, {
					radius: active ? 6 : 4,
					color: "#ffffff",
					weight: 1,
					fillColor: active ? "#1f6feb" : "#8896a8",
					fillOpacity: .95
				}).bindTooltip(`骑手 #${riderId}${active ? " · 在途" : " · 空闲"}`));
			}
		}
		function redrawZone() {
			if (!map || !zoneLayer) return;
			zoneLayer.clearLayers();
			zoneLayer.addLayer(import_leaflet_src.default.rectangle(gridBounds(), {
				color: "#1f6feb",
				weight: 1.5,
				opacity: .7,
				fill: false,
				dashArray: "6 5"
			}));
		}
		function refreshLayout() {
			redrawZone();
			fitBounds();
			render();
		}
		onMounted(() => {
			map = import_leaflet_src.default.map(mapEl.value, {
				zoomControl: true,
				attributionControl: true
			}).setView([ORIGIN.lat, ORIGIN.lon], 14);
			import_leaflet_src.default.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
				maxZoom: 19,
				attribution: "&copy; OpenStreetMap contributors"
			}).addTo(map);
			zoneLayer = import_leaflet_src.default.layerGroup().addTo(map);
			markerLayer = import_leaflet_src.default.layerGroup().addTo(map);
			refreshLayout();
		});
		onBeforeUnmount(() => {
			if (map) map.remove();
			map = null;
			zoneLayer = null;
			markerLayer = null;
		});
		watch(() => [props.networkSize, props.spacingM], () => refreshLayout());
		watch(() => [
			props.frameIndex,
			props.frames,
			props.orders,
			props.selectedOrder
		], () => render());
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock("div", _hoisted_1$1, [
				createBaseVNode("div", {
					ref_key: "mapEl",
					ref: mapEl,
					class: "leaflet-map",
					"aria-label": "真实地图回放"
				}, null, 512),
				!__props.frames.length ? (openBlock(), createElementBlock("div", _hoisted_2$1, "运行后在这里查看真实地图上的骑手与订单")) : createCommentVNode("", true),
				_cache[0] || (_cache[0] = createBaseVNode("div", { class: "map-note" }, "底图：OpenStreetMap · 合成路网按演示锚点（上海）投影；标记为当前帧的骑手与订单。", -1))
			]);
		};
	}
}, [["__scopeId", "data-v-967b93f3"]]);
// src/App.vue
var _hoisted_1 = { class: "topbar" };
var _hoisted_2 = {
	class: "scenario",
	id: "scenarioBadge"
};
var _hoisted_3 = { class: "wrap" };
var _hoisted_4 = {
	class: "panel",
	id: "controlPanel"
};
var _hoisted_5 = {
	class: "strategy-grid",
	id: "strategyGrid"
};
var _hoisted_6 = ["data-strategy", "onClick"];
var _hoisted_7 = { class: "mark" };
var _hoisted_8 = { class: "sid" };
var _hoisted_9 = { class: "sname" };
var _hoisted_10 = { class: "sdesc" };
var _hoisted_11 = { class: "params" };
var _hoisted_12 = { class: "field" };
var _hoisted_13 = { class: "field" };
var _hoisted_14 = {
	class: "field",
	title: "对 S2/S3 启用改派：每轮派单后重估已派未取订单"
};
var _hoisted_15 = { style: {
	"display": "flex",
	"align-items": "center",
	"gap": "6px",
	"color": "var(--ink)",
	"padding-bottom": "9px"
} };
var _hoisted_16 = ["checked"];
var _hoisted_17 = ["disabled"];
var _hoisted_18 = ["disabled"];
var _hoisted_19 = {
	class: "panel",
	id: "resultsPanel"
};
var _hoisted_20 = { class: "section-head" };
var _hoisted_21 = { style: {
	"display": "flex",
	"align-items": "center",
	"gap": "6px"
} };
var _hoisted_22 = {
	class: "badge",
	id: "runTag"
};
var _hoisted_23 = ["innerHTML"];
var _hoisted_24 = { id: "detailBox" };
var _hoisted_25 = ["innerHTML"];
var _hoisted_26 = {
	class: "panel",
	id: "comparePanel"
};
var _hoisted_27 = { class: "section-head" };
var _hoisted_28 = {
	class: "badge",
	id: "compareSubject"
};
var _hoisted_29 = { style: { "overflow": "auto" } };
var _hoisted_30 = {
	class: "compare",
	id: "compareTable"
};
var _hoisted_31 = ["innerHTML"];
var _hoisted_32 = {
	class: "panel",
	id: "replayPanel"
};
var _hoisted_33 = {
	class: "subject-line",
	id: "replaySubject"
};
var _hoisted_34 = { class: "replay-grid" };
var _hoisted_35 = { class: "canvas-box" };
var _hoisted_36 = { class: "view-switch" };
var _hoisted_37 = { class: "timeline" };
var _hoisted_38 = { class: "timerow" };
var _hoisted_39 = ["max"];
var _hoisted_40 = { style: {
	"display": "flex",
	"justify-content": "space-between",
	"gap": "12px",
	"margin-top": "6px"
} };
var _hoisted_41 = {
	class: "timebig",
	id: "frameTime"
};
var _hoisted_42 = {
	class: "muted",
	id: "frameLabel"
};
var _hoisted_43 = {
	class: "frameinfo",
	id: "frameInfo"
};
var _hoisted_44 = { class: "orderpanel" };
var _hoisted_45 = { class: "explainhead" };
var _hoisted_46 = {
	id: "orderSummary",
	class: "muted",
	style: {
		"font-weight": "400",
		"font-size": "12px"
	}
};
var _hoisted_47 = ["innerHTML"];
var _hoisted_48 = {
	class: "explainhead",
	id: "selectedOrderTitle"
};
var _hoisted_49 = ["innerHTML"];
var _hoisted_50 = {
	class: "panel",
	id: "historyPanel"
};
var _hoisted_51 = { class: "history-admin-bar" };
var _hoisted_52 = { key: 0 };
var _hoisted_53 = { key: 1 };
var _hoisted_54 = ["innerHTML"];
// src/main.js
createApp({
	__name: "App",
	setup(__props) {
		const CARD_STRATS = [
			{
				id: "S0",
				mark: "基线",
				name: "逐单贪心",
				desc: "逐单选择成本最低的骑手 · 只用基础信息"
			},
			{
				id: "S1",
				mark: "算法",
				name: "批量匹配",
				desc: "批量匹配 + 取送插入 · 只用基础信息"
			},
			{
				id: "S2",
				mark: "信息",
				name: "贪心 + 预测",
				desc: "逐单贪心 + 出餐预测 + SLA 约束"
			},
			{
				id: "S3",
				mark: "完整方案",
				name: "匹配 + 预测",
				desc: "批量匹配 + 插入 + 出餐预测 + SLA"
			}
		];
		const INFO = {
			S0: {
				name: "逐单贪心",
				short: "基线"
			},
			S1: {
				name: "批量匹配",
				short: "算法"
			},
			S2: {
				name: "贪心 + 预测",
				short: "信息"
			},
			S3: {
				name: "匹配 + 预测",
				short: "完整方案"
			},
			S2r: {
				name: "贪心 + 预测 + 改派",
				short: "改派"
			},
			S3r: {
				name: "匹配 + 预测 + 改派",
				short: "改派"
			}
		};
		const STRAT_ORDER = [
			"S0",
			"S1",
			"S2",
			"S2r",
			"S3",
			"S3r"
		];
		const REASSIGN_MAP = {
			S2: "S2r",
			S3: "S3r"
		};
		const EVENT_CN = {
			order_arrived: "订单到达",
			dispatch_tick: "到达派单时刻",
			order_pending: "订单退回待派（改派评估）",
			order_assigned: "订单已派给骑手",
			travel_started: "骑手出发",
			rider_arrived: "骑手到站",
			order_picked_up: "骑手已取货",
			order_delivering: "开始配送",
			order_delivered: "准时送达",
			order_timed_out: "超时送达",
			order_cancelled: "订单取消",
			rider_idle: "骑手回到空闲",
			cancellation_ignored: "取消未生效",
			pickup_ready: "出餐完成"
		};
		const REASON_CN = {
			greedy: "逐单贪心：成本最低",
			nearest_rider: "最近骑手基线：到取货点 ETA 最短",
			matched: "批量匹配：全局分配最优",
			"reassign:greedy": "改派：按成本重估后改派给更优骑手",
			"reassign:matched": "改派：批量匹配重估后改派给更优骑手",
			no_feasible_rider: "没有可行骑手",
			"virtual:cost>threshold": "成本过高 → 本批不派",
			"virtual:no profitable feasible rider": "没有可接受的低成本方案 → 本批不派",
			"virtual:becomes_unprofitable_after_recompute": "复算后成本过高 → 本批不派",
			"virtual:became_unprofitable_after_recompute": "复算后成本过高 → 本批不派"
		};
		const STATE_CN = {
			pending: "待派",
			assigned: "已派",
			picked_up: "已取",
			delivering: "配送中",
			delivered: "已送达",
			timed_out: "超时",
			cancelled: "取消"
		};
		const fmt = (v, d = 2) => v === null || v === void 0 || Number.isNaN(Number(v)) ? "—" : Number(v).toFixed(d);
		const pct = (v, d = 1) => v === null || v === void 0 ? "—" : (Number(v) * 100).toFixed(d) + "%";
		const secs = (v, d = 1) => v === null || v === void 0 ? "—" : Number(v).toFixed(d) + " 秒";
		const cnReason = (r) => REASON_CN[r] || r || "—";
		const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({
			"&": "&amp;",
			"<": "&lt;",
			">": "&gt;",
			"\"": "&quot;",
			"'": "&#39;"
		})[c]);
		function fmtDateTime(value) {
			if (!value) return "—";
			const d = new Date(value);
			if (Number.isNaN(d.getTime())) return String(value);
			return d.toLocaleString("zh-CN", {
				year: "numeric",
				month: "2-digit",
				day: "2-digit",
				hour: "2-digit",
				minute: "2-digit",
				second: "2-digit",
				hour12: false
			});
		}
		const state = /* @__PURE__ */ reactive({
			config: null,
			strategy: "S3",
			busy: false,
			runs: {},
			runKey: "",
			current: null,
			frames: [],
			orders: [],
			networkSize: 12,
			spacingM: 120,
			mapMode: false,
			frameIndex: 0,
			timer: null,
			selectedOrder: null,
			seed: 101,
			epsilon: "0.1",
			reassignOn: false,
			speed: 120,
			statusText: "正在加载配置…",
			statusError: false,
			history: [],
			historyLoaded: false,
			historyError: "",
			authUser: null,
			explanation: null,
			explanationLoading: false,
			explanationError: "",
			frameError: ""
		});
		const canvasRef = /* @__PURE__ */ ref(null);
		function apiReassignOn() {
			return state.reassignOn;
		}
		function activeStrategies() {
			return apiReassignOn() ? [
				"S0",
				"S1",
				"S2r",
				"S3r"
			] : [
				"S0",
				"S1",
				"S2",
				"S3"
			];
		}
		function effectiveStrategy(s) {
			return apiReassignOn() ? REASSIGN_MAP[s] || s : s;
		}
		function baseStrategy(s) {
			return s === "S2r" || s === "S3r" ? s.slice(0, -1) : s;
		}
		function currentSeed() {
			return Number(state.seed || 101);
		}
		function currentEps() {
			return Number(state.epsilon || .1);
		}
		function runKey() {
			return currentSeed() + "|" + currentEps() + "|" + (apiReassignOn() ? "r" : "0");
		}
		function setStatus(text, error = false) {
			state.statusText = text;
			state.statusError = error;
		}
		function setBusy(b) {
			state.busy = b;
		}
		function selectStrategy(name) {
			state.strategy = name;
		}
		function onSeedChange() {
			if (state.current) setStatus("种子已改动：点击运行或对比后会按新种子重新跑。");
		}
		function onEpsilonChange() {
			if (state.current) setStatus("ε 已改动：点击运行或对比后会按新 ε 重新跑。");
		}
		function onReassignToggle(e) {
			state.reassignOn = e.target.checked;
			state.runs = {};
			state.runKey = runKey();
			setStatus(state.reassignOn ? "已启用改派：S2/S3 将按 S2r/S3r 运行（点击运行或对比）。" : "已关闭改派：恢复 S0–S3 原策略。");
		}
		function setMapMode(on) {
			state.mapMode = on;
			if (!on) nextTick(() => draw());
		}
		async function api(path, opts) {
			const r = await fetch(path, opts);
			const data = await r.json().catch(() => ({}));
			if (!r.ok) throw new Error(data.detail || "HTTP " + r.status);
			return data;
		}
		async function postRun(name) {
			return await api("/api/runs", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					strategy: name,
					seed: currentSeed(),
					epsilon: currentEps()
				})
			});
		}
		function ensureRunKey() {
			const k = runKey();
			if (state.runKey !== k) {
				state.runs = {};
				state.runKey = k;
				state.current = null;
			}
		}
		function sortedRunStrategies() {
			return Object.keys(state.runs).sort((a, b) => STRAT_ORDER.indexOf(a) - STRAT_ORDER.indexOf(b));
		}
		const isAdmin = computed(() => state.authUser?.role === "admin");
		const scenarioBadgeText = computed(() => {
			const sc = state.config?.scenario;
			if (!sc) return "正在读取场景…";
			return `演示小场景 · ${sc.network_size}×${sc.network_size} 路网 · ${sc.riders} 名骑手 · ${Math.round(sc.horizon_s / 60)} 分钟`;
		});
		const runBtnText = computed(() => {
			if (!state.config) return "▶ 运行选中的策略";
			const eff = effectiveStrategy(state.strategy);
			return `▶ 运行 ${eff} ${INFO[eff].name}`;
		});
		const compareBtnText = computed(() => apiReassignOn() ? "运行 S0/S1/S2r/S3r 对比" : "运行 S0–S3 对比");
		const runTagText = computed(() => {
			const resp = state.current;
			if (!resp) return "正在准备演示…";
			return `${resp.run_id} · ${resp.strategy} ${INFO[resp.strategy]?.name || ""} · 种子 ${resp.seed} · ε ${resp.epsilon}`;
		});
		const replaySubjectText = computed(() => {
			const resp = state.current;
			if (!resp) return "尚未选择运行";
			return `${resp.run_id} · ${resp.strategy} ${INFO[resp.strategy]?.name || ""} · 种子 ${resp.seed} · ε ${resp.epsilon}`;
		});
		const compareSubjectText = computed(() => {
			return `${sortedRunStrategies().length ? "对比对象" : "对比设置"}：${activeStrategies().join(" / ")} · 种子 ${currentSeed()} · ε ${currentEps()}`;
		});
		const verdict = computed(() => {
			const resp = state.current;
			if (!resp) return {
				text: "正在自动运行一次四策略对比，请稍候…",
				warn: false
			};
			const m = resp.metrics;
			const s = INFO[resp.strategy] || { name: resp.strategy };
			if (m.K1_on_time_rate === null || m.K1_on_time_rate === void 0) return {
				text: `${resp.strategy} ${s.name}：本次没有完成订单（可能全部取消/未派）。`,
				warn: true
			};
			return {
				text: `${resp.strategy} ${s.name}：准时率 ${pct(m.K1_on_time_rate)}，共 ${m.delivered_count ?? 0} 单送达，其中 ${m.timed_out_count ?? 0} 单超时，空驶率 ${pct(m.K4_empty_mileage_rate)}。`,
				warn: m.K1_on_time_rate < .9
			};
		});
		const verdictText = computed(() => verdict.value.text);
		const verdictWarn = computed(() => verdict.value.warn);
		const cardsHtml = computed(() => {
			const resp = state.current;
			if (!resp) return "";
			const m = resp.metrics;
			return [
				{
					k: "准时率",
					code: "K1",
					v: pct(m.K1_on_time_rate),
					sub: `${m.on_time_count ?? "—"} 单准时 · ${m.timed_out_count ?? "—"} 单超时`
				},
				{
					k: "P95 送达时长",
					code: "K2",
					v: secs(m.K2_p95_delivery_s),
					sub: "95% 的已送达订单不超过这个时长"
				},
				{
					k: "空驶率",
					code: "K4",
					v: pct(m.K4_empty_mileage_rate),
					sub: "没载任何订单时跑的路程 ÷ 总里程"
				},
				{
					k: "平均等餐",
					code: "K3",
					v: m.K3_mean_positive_wait_s === null || m.K3_mean_positive_wait_s === void 0 ? "无等餐样本" : secs(m.K3_mean_positive_wait_s),
					sub: "骑手到店后等出餐的平均时长（只计正等待）"
				}
			].map((c) => `<div class="card"><div class="k">${c.k} <b>${c.code}</b></div><div class="v">${esc(c.v)}</div><div class="sub">${esc(c.sub)}</div></div>`).join("");
		});
		const metricsDetailHtml = computed(() => {
			const resp = state.current;
			if (!resp) return "";
			const m = resp.metrics;
			const k7 = m.K7_timeout_attribution_counts || {};
			const k7s = m.K7_timeout_attribution_shares || {};
			return "<table class=\"detailtable\">" + [
				["K1 准时率", pct(m.K1_on_time_rate) + `（${m.on_time_count ?? "—"} / ${m.delivered_count ?? "—"} 单）`],
				["K2 P95 送达时长", secs(m.K2_p95_delivery_s)],
				["K3 平均等餐（仅正等待）", m.K3_mean_positive_wait_s == null ? "无等餐样本" : secs(m.K3_mean_positive_wait_s)],
				["K4 空驶率", pct(m.K4_empty_mileage_rate)],
				["K5 区域公平（基尼系数，越低越均衡）", fmt(m.K5_regional_gini, 3)],
				["K6 平均改派次数（S2r/S3r 启用改派时统计）", fmt(m.K6_mean_reassignment, 2)],
				["K7 超时归因（出餐延误 / 运力不足 / 决策失误）", `${k7.meal_delay ?? 0} / ${k7.capacity_shortage ?? 0} / ${k7.decision_error ?? 0} 单（${pct(k7s.meal_delay ?? 0, 0)} / ${pct(k7s.capacity_shortage ?? 0, 0)} / ${pct(k7s.decision_error ?? 0, 0)}）`],
				["K8 本场景最慢一次派单决策", m.K8_max_decision_s == null ? "—" : fmt(m.K8_max_decision_s, 4) + " 秒"],
				["交付 / 取消 / 未完成", `${m.delivered_count ?? "—"} / ${m.cancelled_count ?? "—"} / ${m.unfinished_count ?? "—"} 单`],
				["总共运行多少订单", `${m.total_orders ?? "—"} 单（其中超时 ${m.timed_out_count ?? "—"} 单）`],
				["平均送达时长", secs(m.avg_delivery_s)],
				["总里程 / 空驶里程", `${fmt((m.total_distance_m || 0) / 1e3, 2)} km / ${fmt((m.empty_distance_m || 0) / 1e3, 2)} km`]
			].map((r) => `<tr><td>${esc(r[0])}</td><td>${esc(r[1])}</td></tr>`).join("") + "</table>";
		});
		const compareBodyHtml = computed(() => {
			const avail = sortedRunStrategies();
			if (!avail.length) return "";
			const best = {
				k1: Math.max(...avail.map((s) => state.runs[s].metrics.K1_on_time_rate ?? -1)),
				p95: Math.min(...avail.map((s) => state.runs[s].metrics.K2_p95_delivery_s ?? 1e400)),
				k4: Math.min(...avail.map((s) => state.runs[s].metrics.K4_empty_mileage_rate ?? 1e400)),
				k3: Math.min(...avail.map((s) => state.runs[s].metrics.K3_mean_positive_wait_s ?? 1e400)),
				tout: Math.min(...avail.map((s) => state.runs[s].metrics.timed_out_count ?? 1e400))
			};
			const bestCls = (val, b) => val !== null && val !== void 0 && val === b ? " best" : "";
			return avail.map((s) => {
				const m = state.runs[s].metrics;
				const meta = INFO[s] || {
					name: s,
					short: ""
				};
				return `<tr class="row"><td class="strat">${s} ${esc(meta.name)}<span class="state-name">${esc(meta.short)}</span></td><td class="${bestCls(m.K1_on_time_rate, best.k1)}">${pct(m.K1_on_time_rate)}</td><td class="${bestCls(m.K2_p95_delivery_s, best.p95)}">${secs(m.K2_p95_delivery_s)}</td><td class="${bestCls(m.K4_empty_mileage_rate, best.k4)}">${pct(m.K4_empty_mileage_rate)}</td><td class="${bestCls(m.K3_mean_positive_wait_s, best.k3)}">${m.K3_mean_positive_wait_s == null ? "—" : secs(m.K3_mean_positive_wait_s)}</td><td class="${bestCls(m.timed_out_count, best.tout)}">${m.timed_out_count ?? "—"}</td><td><button class="btn-small view-run" data-view="${s}">回放 / 解释</button></td></tr>`;
			}).join("");
		});
		const compareEmptyVisible = computed(() => sortedRunStrategies().length === 0);
		const historyHtml = computed(() => {
			if (state.historyError) return `历史记录读取失败：${esc(state.historyError)}`;
			if (!state.history.length) return state.historyLoaded ? "还没有历史记录：运行一次后会自动保存。" : "正在读取历史…";
			return state.history.map((r) => {
				const name = r.name ? `<span class="hname">${esc(r.name)}</span>` : "";
				const manage = isAdmin.value ? `<button class="btn-small rename-history" data-run="${esc(r.run_id)}">重命名</button><button class="btn-small danger delete-history" data-run="${esc(r.run_id)}">删除</button>` : "";
				return `<div class="history-item"><div class="hmain"><span class="hid">${esc(r.run_id)}</span>${name}<span>${esc(r.strategy)} ${esc(INFO[r.strategy]?.name || "")}</span><span class="hmeta">${esc(fmtDateTime(r.created_at))} · 种子 ${r.seed} · ε ${r.epsilon}</span><span class="hk1">准时率 ${pct(r.k1)}</span></div><div class="history-actions"><button class="btn-small open-history" data-run="${esc(r.run_id)}">打开结果</button>${manage}</div></div>`;
			}).join("");
		});
		const historyClass = computed(() => state.history.length ? "history-list" : "history-empty");
		const orderSummaryText = computed(() => `共 ${state.orders.length} 单，点击任意一单`);
		const orderListHtml = computed(() => {
			if (!state.orders.length) return "<div class=\"explain-empty\">当前运行没有订单。</div>";
			return state.orders.map((o) => `<button class="order-btn${state.selectedOrder === o.order_id ? " selected" : ""}" data-order="${o.order_id}"><span>订单 #${o.order_id}</span><span class="st ${o.state}">${STATE_CN[o.state] || o.state}</span></button>`).join("");
		});
		const selectedOrderTitle = computed(() => {
			const oid = state.selectedOrder;
			if (oid === null) return "派单理由";
			const o = state.orders.find((x) => x.order_id === oid);
			return `订单 #${oid} 的派单理由` + (o ? ` · ${STATE_CN[o.state] || o.state}` : "");
		});
		const explanationHtml = computed(() => {
			if (state.explanationLoading) return "<div class=\"explain-empty\">正在读取派单理由…</div>";
			if (state.explanationError) return `<div class="explain-empty">读取失败：${esc(state.explanationError)}</div>`;
			if (!state.current) return "<div class=\"explain-empty\">从上面的订单列表中点击任意一单，会显示派给谁、成本怎么算、为什么。</div>";
			if (!state.explanation || !state.explanation.length) return "<div class=\"explain-empty\">这一单没有派单记录：可能还没到派单时刻就取消了，或本场景未产生指派。</div>";
			return state.explanation.map((a, i) => {
				const b = a.breakdown;
				const score = a.score === null || a.score === void 0 ? "—" : fmt(a.score, 3);
				const who = a.rider_id === null ? "本批没有派出" : `派给骑手 #${a.rider_id}`;
				const cost = b ? `<div class="costgrid"><div class="costitem"><div class="ck">Δ里程（多跑的路）</div><div class="cv">${fmt(b.mileage_m, 0)} 米</div></div><div class="costitem"><div class="ck">Δ松弛度（耽误的时间）</div><div class="cv">${fmt(b.slack_loss_s, 1)} 秒</div></div><div class="costitem"><div class="ck">Δ等餐（到店等待）</div><div class="cv">${fmt(b.waiting_delta_s, 1)} 秒</div></div><div class="costitem"><div class="ck">SLA 惩罚项</div><div class="cv">${fmt(b.sla_penalty_s, 1)} 秒</div></div></div>` : "";
				return `<div class="attempt"><div class="atitle">第 ${i + 1} 次判断 · 仿真 ${fmt(a.time, 1)} 秒 · ${esc(who)}</div><div class="reason">${esc(cnReason(a.reason))} · 总分 ${score}（越小越好） · 比较了 ${a.candidates_considered} 个候选插入位置</div>${cost}</div>`;
			}).join("");
		});
		const frameSliderMax = computed(() => Math.max(0, state.frames.length - 1));
		const playLabel = computed(() => state.timer ? "⏸ 暂停" : "▶ 播放");
		const frame = computed(() => state.frames.length ? state.frames[state.frameIndex] : null);
		function frameName(f) {
			const parts = [EVENT_CN[f.kind] || f.kind];
			if (f.order_id !== null && f.order_id !== void 0) parts.push(`订单 #${f.order_id}`);
			if (f.rider_id !== null && f.rider_id !== void 0) parts.push(`骑手 #${f.rider_id}`);
			return parts.join(" · ");
		}
		const frameTimeText = computed(() => frame.value ? `仿真时间 ${fmt(frame.value.time, 1)} 秒` : "—");
		const frameLabelText = computed(() => state.frames.length && frame.value ? `${state.frameIndex + 1} / ${state.frames.length} 帧 · 总时长 ${fmt(state.frames[state.frames.length - 1].time, 1)} 秒` : "—");
		const frameInfoText = computed(() => {
			if (state.frameError) return "回放加载失败：" + state.frameError;
			return frame.value ? frameName(frame.value) : "运行一次实验后，这里显示当前回放到的仿真时刻与事件。";
		});
		function onCompareClick(e) {
			const btn = e.target.closest(".view-run");
			if (!btn) return;
			const s = btn.dataset.view;
			selectStrategy(baseStrategy(s));
			const r = state.runs[s];
			if (r) {
				setCurrent(r);
				document.getElementById("replayPanel").scrollIntoView({
					behavior: "smooth",
					block: "start"
				});
			}
		}
		function onHistoryClick(e) {
			const openBtn = e.target.closest(".open-history");
			if (openBtn) {
				openHistory(openBtn.dataset.run);
				return;
			}
			const renameBtn = e.target.closest(".rename-history");
			if (renameBtn) {
				renameHistory(renameBtn.dataset.run);
				return;
			}
			const deleteBtn = e.target.closest(".delete-history");
			if (deleteBtn) deleteHistory(deleteBtn.dataset.run);
		}
		async function renameHistory(runId) {
			if (!isAdmin.value) {
				setStatus("需要管理员权限才能重命名历史记录。", true);
				return;
			}
			const row = state.history.find((item) => item.run_id === runId);
			const nextName = window.prompt(`为运行 ${runId} 设置名称（留空清除）`, row?.name || "");
			if (nextName === null) return;
			try {
				const resp = await api("/api/runs/" + runId, {
					method: "PATCH",
					headers: { "Content-Type": "application/json" },
					body: JSON.stringify({ name: nextName })
				});
				if (state.current?.run_id === runId) state.current.name = resp.name || "";
				await loadHistory();
				setStatus(`已更新 ${runId} 的名称。`);
			} catch (e) {
				setStatus("重命名失败：" + e.message, true);
			}
		}
		async function deleteHistory(runId) {
			if (!isAdmin.value) {
				setStatus("需要管理员权限才能删除历史记录。", true);
				return;
			}
			if (!window.confirm(`删除运行 ${runId}？删除后不可恢复。`)) return;
			try {
				await api("/api/runs/" + runId, { method: "DELETE" });
				if (state.current?.run_id === runId) {
					stopPlay();
					state.current = null;
					state.runs = {};
					state.frames = [];
					state.orders = [];
					state.selectedOrder = null;
					state.explanation = null;
					state.frameIndex = 0;
				}
				await loadHistory();
				setStatus(`已删除运行 ${runId}。`);
			} catch (e) {
				setStatus("删除失败：" + e.message, true);
			}
		}
		function onAuthChanged(user) {
			state.authUser = user || null;
		}
		function onOrderListClick(e) {
			const btn = e.target.closest(".order-btn");
			if (!btn) return;
			chooseOrder(Number(btn.dataset.order));
		}
		async function chooseOrder(oid) {
			state.selectedOrder = oid;
			state.explanationLoading = true;
			state.explanationError = "";
			state.explanation = null;
			try {
				const data = await api(`/api/runs/${state.current.run_id}/explanations/${oid}`);
				state.explanation = data.attempts;
			} catch (e) {
				state.explanationError = e.message;
			} finally {
				state.explanationLoading = false;
			}
		}
		async function loadHistory() {
			try {
				const rows = await api("/api/runs");
				state.history = rows || [];
				state.historyLoaded = true;
				state.historyError = "";
			} catch (e) {
				state.history = [];
				state.historyLoaded = true;
				state.historyError = e.message;
			}
		}
		async function openHistory(runId) {
			try {
				const resp = await api("/api/runs/" + runId);
				state.seed = resp.seed;
				state.epsilon = String(resp.epsilon);
				state.reassignOn = resp.strategy.endsWith("r");
				selectStrategy(baseStrategy(resp.strategy));
				state.runs = {};
				state.runKey = runKey();
				state.runs[resp.strategy] = resp;
				state.current = resp;
				await setCurrent(resp);
				setStatus(`已从历史记录打开 ${runId}（${resp.strategy} ${INFO[resp.strategy]?.name || ""}，种子 ${resp.seed}，ε ${resp.epsilon}）。`);
				window.scrollTo({
					top: document.getElementById("resultsPanel").offsetTop - 18,
					behavior: "smooth"
				});
			} catch (e) {
				setStatus("打开历史记录失败：" + e.message, true);
			}
		}
		async function onAdminRunCreated(runId) {
			await loadHistory();
			if (runId) await openHistory(runId);
		}
		function stopPlay() {
			if (state.timer) {
				clearInterval(state.timer);
				state.timer = null;
			}
		}
		function setFrame(i) {
			if (!state.frames.length) return;
			state.frameIndex = Math.max(0, Math.min(state.frames.length - 1, i));
		}
		function prevFrame() {
			stopPlay();
			setFrame(state.frameIndex - 1);
		}
		function nextFrame() {
			stopPlay();
			setFrame(state.frameIndex + 1);
		}
		function togglePlay() {
			if (state.timer) {
				stopPlay();
				return;
			}
			if (state.frames.length < 2) return;
			if (state.frameIndex >= state.frames.length - 1) setFrame(0);
			const delay = Number(state.speed || 120);
			state.timer = setInterval(() => {
				if (state.frameIndex >= state.frames.length - 1) {
					stopPlay();
					return;
				}
				setFrame(state.frameIndex + 1);
			}, delay);
		}
		function onSpeedChange() {
			if (state.timer) {
				stopPlay();
				togglePlay();
			}
		}
		function draw() {
			const c = canvasRef.value;
			if (!c) return;
			let ctx;
			try {
				ctx = c.getContext("2d");
			} catch {
				return;
			}
			if (!ctx) return;
			const W = c.width;
			const H = c.height;
			const N = state.networkSize || 12;
			const pad = 34;
			const sx = (W - 68) / (N - 1);
			const sy = (H - 68) / (N - 1);
			const pos = (node) => [pad + node % N * sx, pad + Math.floor(node / N) * sy];
			ctx.clearRect(0, 0, W, H);
			ctx.fillStyle = "#f8fbff";
			ctx.fillRect(0, 0, W, H);
			ctx.strokeStyle = "#dbe5f1";
			ctx.lineWidth = 1;
			for (let i = 0; i < N; i++) {
				ctx.beginPath();
				ctx.moveTo(pad + i * sx, pad);
				ctx.lineTo(pad + i * sx, H - pad);
				ctx.stroke();
				ctx.beginPath();
				ctx.moveTo(pad, pad + i * sy);
				ctx.lineTo(W - pad, pad + i * sy);
				ctx.stroke();
			}
			if (!state.frames.length) {
				ctx.fillStyle = "#7b8ba0";
				ctx.font = "18px Microsoft YaHei";
				ctx.textAlign = "center";
				ctx.fillText("运行后在这里看轨迹回放", W / 2, H / 2);
				return;
			}
			ctx.textAlign = "left";
			const f = state.frames[state.frameIndex];
			const statusMap = f.order_states || {};
			for (const o of state.orders) {
				const st = statusMap[String(o.order_id)];
				if (!st) continue;
				const done = [
					"delivered",
					"timed_out",
					"cancelled"
				].includes(st);
				const [px, py] = pos(o.pickup_node);
				const [dx, dy] = pos(o.dropoff_node);
				ctx.globalAlpha = done ? .16 : .9;
				ctx.fillStyle = "#f59e0b";
				ctx.beginPath();
				ctx.arc(px, py, 3, 0, 7);
				ctx.fill();
				ctx.fillStyle = st === "delivered" ? "#10b981" : st === "timed_out" ? "#c0394b" : "#3b82f6";
				ctx.beginPath();
				ctx.arc(dx, dy, 3, 0, 7);
				ctx.fill();
				ctx.globalAlpha = 1;
			}
			const rp = f.rider_positions || {};
			const rt = f.rider_targets || {};
			for (const key of Object.keys(rp)) {
				const rid = +key;
				const [x, y] = pos(rp[key]);
				const target = rt[key];
				if (target !== null && target !== void 0) {
					const [tx, ty] = pos(target);
					ctx.strokeStyle = "rgba(31,111,235,.45)";
					ctx.lineWidth = 1.7;
					ctx.setLineDash([4, 3]);
					ctx.beginPath();
					ctx.moveTo(x, y);
					ctx.lineTo(tx, ty);
					ctx.stroke();
					ctx.setLineDash([]);
				}
				ctx.fillStyle = target !== null && target !== void 0 ? "#1f6feb" : "#8896a8";
				ctx.beginPath();
				ctx.arc(x, y, 8, 0, 7);
				ctx.fill();
				ctx.fillStyle = "#fff";
				ctx.font = "bold 10px Arial";
				ctx.textAlign = "center";
				ctx.fillText(String(rid), x, y + 3.5);
				ctx.textAlign = "left";
			}
		}
		async function setCurrent(resp) {
			stopPlay();
			state.current = resp;
			state.frameError = "";
			try {
				const replay = await api(`/api/runs/${resp.run_id}/replay`);
				state.frames = replay.frames;
				state.orders = replay.orders;
				state.networkSize = replay.network_size;
				state.frameIndex = 0;
				state.selectedOrder = null;
				state.explanation = null;
				state.explanationError = "";
				draw();
				const pick = state.orders.find((o) => ["delivered", "timed_out"].includes(o.state)) || state.orders[0];
				if (pick) await chooseOrder(pick.order_id);
			} catch (e) {
				state.frameError = e.message;
				state.frames = [];
			}
			state.runs[resp.strategy] = resp;
		}
		async function runSelected() {
			if (state.busy) return;
			stopPlay();
			setBusy(true);
			const s = effectiveStrategy(state.strategy);
			try {
				ensureRunKey();
				setStatus(`正在运行 ${s} ${INFO[s].name}（种子 ${currentSeed()}，ε ${currentEps()}）…`);
				const resp = await postRun(s);
				state.runs[s] = resp;
				await setCurrent(resp);
				await loadHistory();
				setStatus(`已完成：${s} ${INFO[s].name}。可以继续对比或切换策略。`);
			} catch (e) {
				setStatus("运行失败：" + e.message, true);
			} finally {
				setBusy(false);
			}
		}
		async function runCompare(auto = false) {
			if (state.busy) return;
			stopPlay();
			setBusy(true);
			const seed = currentSeed();
			const eps = currentEps();
			if (runKey() !== state.runKey) {
				state.runs = {};
				state.runKey = runKey();
			}
			try {
				const strats = activeStrategies();
				for (const s of strats) {
					setStatus(`正在同一种子/ε 下运行 ${s} ${INFO[s].name}（${strats.indexOf(s) + 1}/${strats.length}）…`);
					const resp = await postRun(s);
					state.runs[s] = resp;
				}
				await setCurrent(state.runs[effectiveStrategy(state.strategy)] || state.runs[strats[strats.length - 1]] || state.runs[strats[0]]);
				await loadHistory();
				setStatus(`四策略对比完成（种子 ${seed}，ε ${eps}${apiReassignOn() ? "，已启用改派 S2r/S3r" : ""}）。点击对比表右侧“回放 / 解释”可切换任意策略。` + (auto ? "（页面打开时自动跑了一次）" : ""));
			} catch (e) {
				setStatus("对比运行失败：" + e.message, true);
			} finally {
				setBusy(false);
			}
		}
		function csvCell(v) {
			return "\"" + String(v ?? "").replaceAll("\"", "\"\"") + "\"";
		}
		function downloadBlob(name, content, type) {
			const blob = new Blob([content], { type: type || "application/octet-stream" });
			const a = document.createElement("a");
			a.href = URL.createObjectURL(blob);
			a.download = name;
			document.body.appendChild(a);
			a.click();
			a.remove();
			setTimeout(() => URL.revokeObjectURL(a.href), 2e3);
		}
		async function downloadFrom(url, name) {
			const r = await fetch(url);
			if (!r.ok) {
				const e = await r.json().catch(() => ({}));
				throw new Error(e.detail || "HTTP " + r.status);
			}
			const blob = await r.blob();
			const a = document.createElement("a");
			a.href = URL.createObjectURL(blob);
			a.download = name;
			document.body.appendChild(a);
			a.click();
			a.remove();
			setTimeout(() => URL.revokeObjectURL(a.href), 2e3);
		}
		function currentOrWarn() {
			if (!state.current) {
				setStatus("当前没有可导出的结果，请先运行一次。", true);
				return null;
			}
			return state.current;
		}
		async function exportMetricsCsv() {
			const c = currentOrWarn();
			if (!c) return;
			try {
				await downloadFrom(`/api/runs/${c.run_id}/export/metrics.csv`, c.run_id + "-metrics.csv");
				setStatus(`已开始下载 ${c.run_id}-metrics.csv，请到浏览器下载目录查看。`);
			} catch (e) {
				setStatus("导出失败：" + e.message, true);
			}
		}
		async function exportMetricsJson() {
			const c = currentOrWarn();
			if (!c) return;
			try {
				await downloadFrom(`/api/runs/${c.run_id}/export/metrics.json`, c.run_id + "-metrics.json");
				setStatus(`已开始下载 ${c.run_id}-metrics.json，请到浏览器下载目录查看。`);
			} catch (e) {
				setStatus("导出失败：" + e.message, true);
			}
		}
		async function exportReplayJson() {
			const c = currentOrWarn();
			if (!c) return;
			try {
				await downloadFrom(`/api/runs/${c.run_id}/export/replay.json`, c.run_id + "-replay.json");
				setStatus(`已开始下载 ${c.run_id}-replay.json，请到浏览器下载目录查看。`);
			} catch (e) {
				setStatus("导出失败：" + e.message, true);
			}
		}
		async function exportFullJson() {
			const c = currentOrWarn();
			if (!c) return;
			try {
				await downloadFrom(`/api/runs/${c.run_id}/export/result.json`, c.run_id + "-result.json");
				setStatus(`已开始下载 ${c.run_id}-result.json，请到浏览器下载目录查看。`);
			} catch (e) {
				setStatus("导出失败：" + e.message, true);
			}
		}
		async function exportExplainJson() {
			const c = currentOrWarn();
			if (!c) return;
			if (!state.selectedOrder) {
				setStatus("请先在订单列表点选一个订单，再导出理由。", true);
				return;
			}
			try {
				const oid = state.selectedOrder;
				await downloadFrom(`/api/runs/${c.run_id}/export/explanation/${oid}.json`, c.run_id + "-order-" + oid + "-reason.json");
				setStatus(`已开始下载 ${c.run_id}-order-${oid}-reason.json，请到浏览器下载目录查看。`);
			} catch (e) {
				setStatus("导出失败：" + e.message, true);
			}
		}
		function exportCompareCsv() {
			const avail = sortedRunStrategies();
			if (!avail.length) {
				setStatus("还没有对比结果，请先运行 S0–S3 对比。", true);
				return;
			}
			const lines = [[
				"策略",
				"名称",
				"准时率K1",
				"P95送达秒",
				"空驶率K4",
				"平均等餐秒K3",
				"超时单",
				"总订单",
				"交付",
				"取消",
				"未完成"
			].map(csvCell).join(",")];
			for (const s of avail) {
				const m = state.runs[s].metrics;
				lines.push([
					s,
					INFO[s].name,
					pct(m.K1_on_time_rate),
					fmt(m.K2_p95_delivery_s, 1),
					pct(m.K4_empty_mileage_rate),
					m.K3_mean_positive_wait_s == null ? "" : fmt(m.K3_mean_positive_wait_s, 1),
					m.timed_out_count ?? "",
					m.total_orders ?? "",
					m.delivered_count ?? "",
					m.cancelled_count ?? "",
					m.unfinished_count ?? ""
				].map(csvCell).join(","));
			}
			downloadBlob(`compare-seed${currentSeed()}-eps${currentEps()}.csv`, "﻿" + lines.join("\r\n"), "text/csv;charset=utf-8");
			setStatus(`已开始下载 compare-seed${currentSeed()}-eps${currentEps()}.csv，请到浏览器下载目录查看。`);
		}
		watch(() => state.frameIndex, () => draw());
		watch(() => state.frames, () => draw());
		watch(() => state.orders, () => draw());
		watch(() => state.networkSize, () => draw());
		onMounted(async () => {
			try {
				const cfg = await api("/api/config");
				state.config = cfg;
				if (cfg.seeds && cfg.seeds.length) state.seed = cfg.seeds[0];
				if (cfg.epsilons && cfg.epsilons.length) state.epsilon = String(cfg.epsilons[0]);
				if (cfg.default_strategy && [
					"S0",
					"S1",
					"S2",
					"S3"
				].includes(cfg.default_strategy)) state.strategy = cfg.default_strategy;
				state.spacingM = Number(cfg.scenario?.spacing_m) || 120;
				try {
					const me = await api("/api/auth/me");
					state.authUser = me.user || null;
				} catch {
					state.authUser = null;
				}
				selectStrategy(state.strategy);
				setStatus("已就绪：正在自动运行一次四策略对比，马上出结果…");
				draw();
				loadHistory();
				await runCompare(true);
			} catch (e) {
				setStatus("初始化失败：" + e.message, true);
			}
		});
		return (_ctx, _cache) => {
			return openBlock(), createElementBlock(Fragment, null, [createBaseVNode("header", _hoisted_1, [_cache[7] || (_cache[7] = createBaseVNode("div", { class: "brand" }, [createBaseVNode("div", { class: "logo" }, "D"), createBaseVNode("div", null, [createBaseVNode("h1", null, "同城即时配送 · 智能派单台"), createBaseVNode("p", null, "策略配置 → 运行 → 结果指标 → 轨迹回放 → 派单解释")])], -1)), createBaseVNode("div", _hoisted_2, toDisplayString(scenarioBadgeText.value), 1)]), createBaseVNode("main", _hoisted_3, [
				createBaseVNode("section", _hoisted_4, [
					_cache[13] || (_cache[13] = createBaseVNode("div", { class: "section-head" }, [createBaseVNode("div", null, [createBaseVNode("h2", null, [createBaseVNode("span", { class: "stepnum" }, "1"), createTextVNode("策略配置与运行")]), createBaseVNode("p", { class: "lead" }, "四个策略来自项目规划书的 2×2 消融设计：换算法或换信息条件，其他条件保持不变。")])], -1)),
					createBaseVNode("div", _hoisted_5, [(openBlock(), createElementBlock(Fragment, null, renderList(CARD_STRATS, (s) => {
						return createBaseVNode("button", {
							key: s.id,
							class: normalizeClass(["strategy-option", { active: state.strategy === s.id }]),
							"data-strategy": s.id,
							type: "button",
							onClick: ($event) => selectStrategy(s.id)
						}, [
							createBaseVNode("span", _hoisted_7, toDisplayString(s.mark), 1),
							createBaseVNode("span", _hoisted_8, toDisplayString(s.id), 1),
							createBaseVNode("span", _hoisted_9, toDisplayString(s.name), 1),
							createBaseVNode("span", _hoisted_10, toDisplayString(s.desc), 1)
						], 10, _hoisted_6);
					}), 64))]),
					createBaseVNode("div", _hoisted_11, [
						createBaseVNode("label", _hoisted_12, [_cache[8] || (_cache[8] = createTextVNode("演示种子", -1)), withDirectives(createBaseVNode("input", {
							id: "seed",
							"onUpdate:modelValue": _cache[0] || (_cache[0] = ($event) => state.seed = $event),
							type: "number",
							style: { "width": "92px" },
							onChange: onSeedChange
						}, null, 544), [[
							vModelText,
							state.seed,
							void 0,
							{ number: true }
						]])]),
						createBaseVNode("label", _hoisted_13, [_cache[10] || (_cache[10] = createTextVNode("出餐预测误差 ε", -1)), withDirectives(createBaseVNode("select", {
							id: "epsilon",
							"onUpdate:modelValue": _cache[1] || (_cache[1] = ($event) => state.epsilon = $event),
							onChange: onEpsilonChange
						}, [..._cache[9] || (_cache[9] = [
							createBaseVNode("option", { value: "0" }, "0（完全准确）", -1),
							createBaseVNode("option", { value: "0.1" }, "10%（默认）", -1),
							createBaseVNode("option", { value: "0.2" }, "20%", -1)
						])], 544), [[vModelSelect, state.epsilon]])]),
						createBaseVNode("label", _hoisted_14, [createBaseVNode("span", _hoisted_15, [createBaseVNode("input", {
							id: "reassignToggle",
							type: "checkbox",
							checked: state.reassignOn,
							style: { "padding": "0" },
							onChange: onReassignToggle
						}, null, 40, _hoisted_16), _cache[11] || (_cache[11] = createTextVNode(" 启用改派（S2→S2r / S3→S3r） ", -1))])]),
						createBaseVNode("button", {
							class: "btn-primary",
							id: "runBtn",
							disabled: state.busy,
							onClick: runSelected
						}, toDisplayString(runBtnText.value), 9, _hoisted_17),
						createBaseVNode("button", {
							class: "btn-compare",
							id: "compareBtn",
							disabled: state.busy,
							onClick: _cache[2] || (_cache[2] = ($event) => runCompare(false))
						}, toDisplayString(compareBtnText.value), 9, _hoisted_18),
						_cache[12] || (_cache[12] = createBaseVNode("span", {
							class: "muted",
							style: {
								"font-size": "12px",
								"padding-bottom": "10px"
							}
						}, "对比会用同一种子、同一 ε 依次跑四个策略", -1))
					]),
					createBaseVNode("div", {
						class: normalizeClass(["statusline", { error: state.statusError }]),
						id: "status",
						role: "status"
					}, toDisplayString(state.statusText), 3)
				]),
				createBaseVNode("section", _hoisted_19, [
					createBaseVNode("div", _hoisted_20, [_cache[15] || (_cache[15] = createBaseVNode("div", null, [createBaseVNode("h2", null, [createBaseVNode("span", { class: "stepnum teal" }, "2"), createTextVNode("结果概览")]), createBaseVNode("p", { class: "lead" }, "当前运行的关键指标如下；完整指标明细和计数见下方。")], -1)), createBaseVNode("div", _hoisted_21, [_cache[14] || (_cache[14] = createBaseVNode("span", {
						class: "muted",
						style: { "font-size": "12px" }
					}, "当前运行", -1)), createBaseVNode("span", _hoisted_22, toDisplayString(runTagText.value), 1)])]),
					createBaseVNode("div", {
						class: normalizeClass(["verdict", { warn: verdictWarn.value }]),
						id: "verdict"
					}, toDisplayString(verdictText.value), 3),
					createBaseVNode("div", {
						class: "cards",
						id: "cards",
						innerHTML: cardsHtml.value
					}, null, 8, _hoisted_23),
					createBaseVNode("details", _hoisted_24, [_cache[16] || (_cache[16] = createBaseVNode("summary", null, "展开全部指标明细（K1–K8、超时归因、计数）", -1)), createBaseVNode("div", {
						id: "metricsDetail",
						innerHTML: metricsDetailHtml.value
					}, null, 8, _hoisted_25)]),
					createBaseVNode("div", { class: "exportbar" }, [
						_cache[17] || (_cache[17] = createBaseVNode("span", null, "导出当前运行：", -1)),
						createBaseVNode("button", {
							id: "exportCsvBtn",
							onClick: exportMetricsCsv
						}, "指标 CSV"),
						createBaseVNode("button", {
							id: "exportJsonBtn",
							onClick: exportMetricsJson
						}, "指标 JSON"),
						createBaseVNode("button", {
							id: "exportReplayBtn",
							onClick: exportReplayJson
						}, "回放 JSON"),
						createBaseVNode("button", {
							id: "exportFullBtn",
							onClick: exportFullJson
						}, "完整结果 JSON"),
						createBaseVNode("button", {
							id: "exportExplainBtn",
							onClick: exportExplainJson
						}, "当前订单理由 JSON"),
						createBaseVNode("button", {
							id: "exportCompareBtn",
							onClick: exportCompareCsv
						}, "对比表 CSV")
					]),
					_cache[18] || (_cache[18] = createBaseVNode("div", { class: "export-hint" }, "导出文件由浏览器下载，默认保存在浏览器下载目录（通常为本机 Downloads）；如浏览器启用了“下载前询问保存位置”，会弹出保存对话框。", -1))
				]),
				createBaseVNode("section", _hoisted_26, [
					createBaseVNode("div", _hoisted_27, [_cache[19] || (_cache[19] = createBaseVNode("h2", null, [createBaseVNode("span", { class: "stepnum orange" }, "3"), createTextVNode("策略对比")], -1)), createBaseVNode("span", _hoisted_28, toDisplayString(compareSubjectText.value), 1)]),
					_cache[21] || (_cache[21] = createBaseVNode("p", { class: "lead" }, "运行 S0–S3 对比后，下表使用同一组订单、同一种子、同一 ε；绿色表示该列最优。", -1)),
					createBaseVNode("div", _hoisted_29, [createBaseVNode("table", _hoisted_30, [_cache[20] || (_cache[20] = createBaseVNode("thead", null, [createBaseVNode("tr", null, [
						createBaseVNode("th", null, "策略"),
						createBaseVNode("th", null, "准时率 K1 ↑"),
						createBaseVNode("th", null, "P95 送达 ↓"),
						createBaseVNode("th", null, "空驶率 K4 ↓"),
						createBaseVNode("th", null, "平均等餐 K3 ↓"),
						createBaseVNode("th", null, "超时单 ↓"),
						createBaseVNode("th")
					])], -1)), createBaseVNode("tbody", {
						id: "compareBody",
						innerHTML: compareBodyHtml.value,
						onClick: onCompareClick
					}, null, 8, _hoisted_31)])]),
					createBaseVNode("div", {
						id: "compareEmpty",
						class: "emptyhint",
						style: normalizeStyle({ display: compareEmptyVisible.value ? "block" : "none" })
					}, "尚无对比结果：请点击上方“运行 S0–S3 对比”。", 4),
					_cache[22] || (_cache[22] = createBaseVNode("div", { class: "legendnote" }, "说明：K1 越高越好；P95、空驶率、等餐、超时单越低越好。这里是小场景演示，不是千单主实验。", -1))
				]),
				createBaseVNode("section", _hoisted_32, [
					_cache[27] || (_cache[27] = createBaseVNode("h2", null, [createBaseVNode("span", { class: "stepnum navy" }, "4"), createTextVNode("轨迹回放与派单解释")], -1)),
					_cache[28] || (_cache[28] = createBaseVNode("p", { class: "lead" }, "拖动时间条或播放回放；选择右侧订单可查看成本分解与派单理由。", -1)),
					createBaseVNode("div", _hoisted_33, [_cache[23] || (_cache[23] = createTextVNode("当前回放对象：", -1)), createBaseVNode("b", null, toDisplayString(replaySubjectText.value), 1)]),
					createBaseVNode("div", _hoisted_34, [createBaseVNode("div", _hoisted_35, [
						createBaseVNode("div", _hoisted_36, [createBaseVNode("button", {
							class: normalizeClass(["btn-small", { active: !state.mapMode }]),
							onClick: _cache[3] || (_cache[3] = ($event) => setMapMode(false))
						}, "Canvas 俯视图", 2), createBaseVNode("button", {
							class: normalizeClass(["btn-small", { active: state.mapMode }]),
							onClick: _cache[4] || (_cache[4] = ($event) => setMapMode(true))
						}, "真实地图（OpenStreetMap）", 2)]),
						withDirectives(createBaseVNode("canvas", {
							ref_key: "canvasRef",
							ref: canvasRef,
							id: "canvas",
							width: "820",
							height: "580"
						}, null, 512), [[vShow, !state.mapMode]]),
						state.mapMode ? (openBlock(), createBlock(MapView_default, {
							key: 0,
							frames: state.frames,
							"frame-index": state.frameIndex,
							orders: state.orders,
							"network-size": state.networkSize,
							"spacing-m": state.spacingM,
							"selected-order": state.selectedOrder
						}, null, 8, [
							"frames",
							"frame-index",
							"orders",
							"network-size",
							"spacing-m",
							"selected-order"
						])) : createCommentVNode("", true),
						_cache[25] || (_cache[25] = createStaticVNode("<div class=\"legend\"><span><i class=\"dot\" style=\"background:#8896a8;\"></i>空闲骑手</span><span><i class=\"dot\" style=\"background:#1f6feb;\"></i>在途骑手</span><span><i class=\"dot\" style=\"background:#f59e0b;\"></i>取货点</span><span><i class=\"dot\" style=\"background:#10b981;\"></i>送达点</span></div>", 1)),
						createBaseVNode("div", _hoisted_37, [
							createBaseVNode("div", _hoisted_38, [
								createBaseVNode("button", {
									id: "prevBtn",
									class: "btn-small",
									title: "上一帧",
									onClick: prevFrame
								}, "◀ 上一帧"),
								createBaseVNode("button", {
									id: "playBtn",
									class: "btn-primary btn-small",
									onClick: togglePlay
								}, toDisplayString(playLabel.value), 1),
								createBaseVNode("button", {
									id: "nextBtn",
									class: "btn-small",
									title: "下一帧",
									onClick: nextFrame
								}, "下一帧 ▶"),
								withDirectives(createBaseVNode("input", {
									id: "frameSlider",
									"onUpdate:modelValue": _cache[5] || (_cache[5] = ($event) => state.frameIndex = $event),
									type: "range",
									min: "0",
									max: frameSliderMax.value
								}, null, 8, _hoisted_39), [[
									vModelText,
									state.frameIndex,
									void 0,
									{ number: true }
								]]),
								withDirectives(createBaseVNode("select", {
									id: "speed",
									"onUpdate:modelValue": _cache[6] || (_cache[6] = ($event) => state.speed = $event),
									"aria-label": "播放速度",
									style: {
										"padding": "5px 6px",
										"font-size": "12px"
									},
									onChange: onSpeedChange
								}, [..._cache[24] || (_cache[24] = [
									createBaseVNode("option", { value: 240 }, "慢速", -1),
									createBaseVNode("option", { value: 120 }, "中速", -1),
									createBaseVNode("option", { value: 45 }, "快速", -1)
								])], 544), [[
									vModelSelect,
									state.speed,
									void 0,
									{ number: true }
								]])
							]),
							createBaseVNode("div", _hoisted_40, [createBaseVNode("span", _hoisted_41, toDisplayString(frameTimeText.value), 1), createBaseVNode("span", _hoisted_42, toDisplayString(frameLabelText.value), 1)]),
							createBaseVNode("div", _hoisted_43, toDisplayString(frameInfoText.value), 1)
						])
					]), createBaseVNode("div", _hoisted_44, [
						createBaseVNode("div", _hoisted_45, [_cache[26] || (_cache[26] = createTextVNode("订单列表 ", -1)), createBaseVNode("span", _hoisted_46, toDisplayString(orderSummaryText.value), 1)]),
						createBaseVNode("div", {
							class: "orders",
							id: "orderList",
							innerHTML: orderListHtml.value,
							onClick: onOrderListClick
						}, null, 8, _hoisted_47),
						createBaseVNode("div", _hoisted_48, toDisplayString(selectedOrderTitle.value), 1),
						createBaseVNode("div", {
							id: "explainOut",
							innerHTML: explanationHtml.value
						}, null, 8, _hoisted_49)
					])])
				]),
				createBaseVNode("section", _hoisted_50, [
					_cache[30] || (_cache[30] = createBaseVNode("h2", null, [createBaseVNode("span", { class: "stepnum teal" }, "5"), createTextVNode("历史运行记录")], -1)),
					_cache[31] || (_cache[31] = createBaseVNode("p", { class: "lead" }, "每次运行都会存进本机 SQLite（含时间、运行编号、策略、种子与 ε）；管理员可重命名或删除记录。", -1)),
					createBaseVNode("div", _hoisted_51, [isAdmin.value ? (openBlock(), createElementBlock("span", _hoisted_52, "管理员：" + toDisplayString(state.authUser.display_name) + "，可直接重命名或删除历史记录", 1)) : (openBlock(), createElementBlock("span", _hoisted_53, [..._cache[29] || (_cache[29] = [createTextVNode("历史管理需要管理员权限 ", -1), createBaseVNode("a", {
						href: "#adminPanel",
						class: "btn-small"
					}, "管理员登录", -1)])]))]),
					createBaseVNode("div", {
						id: "historyList",
						class: normalizeClass(historyClass.value),
						innerHTML: historyHtml.value,
						onClick: onHistoryClick
					}, null, 10, _hoisted_54)
				]),
				createVNode(BusinessAdmin_default, {
					onRunCreated: onAdminRunCreated,
					onAuthChanged
				}),
				createVNode(BatchPanel_default),
				_cache[32] || (_cache[32] = createBaseVNode("div", { class: "foot" }, "同城即时配送智能派单系统 V1.0 · 可交互调度台 · 运行历史保存在本机 SQLite（results/web_state），重启仍在", -1))
			])], 64);
		};
	}
}).mount("#app");
