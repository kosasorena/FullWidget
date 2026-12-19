/*
 * FormatOrder (.fo) runtime for FullWidget
 * Based on FormatOrder spec (https://github.com/... FormatOrder-main)
 * Supports:
 *   - Comments: // ..., # ..., /* ... *\/
 *   - Placeholders: {Name} or {Name:type}
 *   - Types: string, number, boolean, array, string[], number[], json
 */
(function () {
  const SUPPORTED_TYPES = new Set([
    "string",
    "number",
    "boolean",
    "array",
    "string[]",
    "number[]",
    "json"
  ]);

  const TOKEN_REGEX = /\{([^{}]+)\}/g;

  function stripComments(rawText) {
    return String(rawText || "")
      .replace(/\/\*[\s\S]*?\*\//g, "")
      .replace(/(^|\s)(?:\/\/|#).*$/gm, "$1");
  }

  function coerceValue(value, type, key, options = {}) {
    const { strict = false, escapeStrings = false } = options;

    if (value === undefined || value === null) {
      if (strict) throw new Error(`Missing value for "${key}" (${type})`);
      return null;
    }

    switch (type) {
      case "number": {
        const num = typeof value === "number" ? value : Number(String(value).trim());
        if (Number.isNaN(num) || !Number.isFinite(num)) {
          if (strict) throw new TypeError(`"${key}" must be a valid number, got: ${value}`);
          return String(value);
        }
        return String(num);
      }

      case "boolean": {
        let bool;
        if (typeof value === "boolean") {
          bool = value;
        } else {
          const normalized = String(value).trim().toLowerCase();
          if (["true", "1", "yes", "on"].includes(normalized)) bool = true;
          else if (["false", "0", "no", "off"].includes(normalized)) bool = false;
          else if (strict) throw new TypeError(`"${key}" must be a boolean, got: ${value}`);
          else return String(value);
        }
        return String(bool);
      }

      case "array":
      case "string[]": {
        const arr = Array.isArray(value)
          ? value.map(String)
          : String(value).split(",").map((s) => s.trim()).filter(Boolean);
        return JSON.stringify(arr);
      }

      case "number[]": {
        const rawArr = Array.isArray(value)
          ? value
          : String(value).split(",").map((s) => s.trim()).filter(Boolean);
        const nums = rawArr.map((v) => {
          const n = typeof v === "number" ? v : Number(v);
          if (Number.isNaN(n) || !Number.isFinite(n)) {
            if (strict) throw new TypeError(`"${key}" element must be a number, got: ${v}`);
            return v;
          }
          return n;
        });
        return JSON.stringify(nums);
      }

      case "json": {
        if (typeof value === "string") {
          try {
            return JSON.stringify(JSON.parse(value));
          } catch (e) {
            if (strict) throw new SyntaxError(`"${key}" must be valid JSON: ${e.message}`);
            return value;
          }
        }
        return JSON.stringify(value);
      }

      case "string":
      default: {
        const str = String(value);
        if (!escapeStrings) return str;
        return str
          .replace(/\\/g, "\\\\")
          .replace(/"/g, '\\"')
          .replace(/\r?\n/g, "\\n");
      }
    }
  }

  function parseFormatOrder(rawText, parseOptions = {}) {
    const { strict = false } = parseOptions;
    let template = stripComments(rawText).trim();
    if (template.startsWith('"') && template.endsWith('"')) {
      template = template.slice(1, -1);
    }

    const fieldMap = new Map();
    for (const match of template.matchAll(TOKEN_REGEX)) {
      const inner = match[1].trim();
      const colonIndex = inner.indexOf(":");
      const name = (colonIndex === -1 ? inner : inner.slice(0, colonIndex)).trim();
      const rawType = (colonIndex === -1 ? "string" : inner.slice(colonIndex + 1))
        .trim()
        .toLowerCase();

      if (!name) throw new Error(`Invalid placeholder: ${match[0]}`);
      const type = SUPPORTED_TYPES.has(rawType) ? rawType : "string";
      if (strict && colonIndex !== -1 && !SUPPORTED_TYPES.has(rawType)) {
        throw new TypeError(`Unsupported type "${rawType}" on placeholder "${name}"`);
      }

      if (!fieldMap.has(name)) {
        fieldMap.set(name, { name, type, raw: match[0] });
      }
    }

    const fields = [...fieldMap.values()];
    const placeholders = fields.map((f) => f.name);

    return {
      template,
      fields,
      placeholders,
      format(values = {}, options = {}) {
        return template.replace(TOKEN_REGEX, (match, inner) => {
          const colonIndex = inner.indexOf(":");
          const key = (colonIndex === -1 ? inner : inner.slice(0, colonIndex)).trim();
          const field = fieldMap.get(key);
          const type = field ? field.type : "string";

          if (!Object.prototype.hasOwnProperty.call(values, key)) {
            if (options.strict) throw new Error(`Missing value for placeholder "${key}"`);
            return match;
          }
          const coerced = coerceValue(values[key], type, key, options);
          return coerced === null ? match : coerced;
        });
      }
    };
  }

  async function loadFromUrl(url, parseOptions = {}) {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Failed to load .fo file: ${res.status} ${url}`);
    return parseFormatOrder(await res.text(), parseOptions);
  }

  window.FormatOrder = {
    SUPPORTED_TYPES,
    stripComments,
    coerceValue,
    parseFormatOrder,
    loadFromUrl
  };
})();
