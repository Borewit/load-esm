/**
 * Dynamically import an ES module from CommonJS.
 * @param name Package name, URL, or path of the module to import.
 * @param base Path or file URL of the importing module, typically `__filename`.
 *   When given, a relative `name` (starting with `./` or `../`) is resolved against it.
 *   Without it, a relative `name` is resolved relative to the load-esm package itself.
 */
export function loadEsm<T = any>(name: string, base?: string | { href: string }): Promise<T>;
