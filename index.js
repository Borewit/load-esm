const { pathToFileURL } = require('url');

/**
 * Convert the base (path or file URL of the importing module) to a URL.
 */
function toBaseUrl(base) {
    if (typeof base !== 'string') {
        return new URL(base.href);
    }
    return /^file:/i.test(base) ? new URL(base) : pathToFileURL(base);
}

/**
 * Resolve a relative specifier against the base.
 * Other specifiers (package names, URLs, absolute paths) are left as they are.
 */
function resolveSpecifier(name, base) {
    if (base !== undefined && base !== null && /^\.\.?\//.test(name)) {
        return new URL(name, toBaseUrl(base)).href;
    }
    return name;
}

module.exports = {
    loadEsm: (name, base) => {
        let specifier;
        try {
            specifier = resolveSpecifier(name, base);
        } catch (error) {
            return Promise.reject(error);
        }
        return import(specifier);
    }
};
