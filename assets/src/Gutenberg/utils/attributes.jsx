/**
 * Creates the `onChange` handlers of the inspector controls:
 *
 *   const set = attributeSetter({attributes, setAttributes});
 *   <TextControl onChange={set("width")} />
 *
 * @param {object} attributes
 * @param {function} setAttributes
 * @return {function(string): function(*): void}
 */
export const attributeSetter = ({attributes, setAttributes}) => (name) => (value) => {
    setAttributes({...attributes, [name]: value});
};
