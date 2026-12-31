/**
 * Determines if _ is lodash or not: `forEach` is in both underscore and lodash,
 * the others are a small sample of the functions that exist only in lodash
 */
export const isLodash = () => (
    typeof _ !== 'undefined' &&
    ['forEach', 'get', 'set', 'at', 'cloneDeep'].every((name) => typeof _[name] === 'function')
);
