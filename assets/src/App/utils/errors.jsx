/**
 * Normalize a caught value (a rejected promise's reason can be anything --
 * a string, an Error, a plain object, undefined, ...) into a display/log-safe string.
 *
 * @param err
 * @param fallback
 * @returns {string}
 */
export const getErrorMessage = (err, fallback = "Unknown error") => {

    if(typeof err === "string"){
        return err;
    }

    if(err && err.message && typeof err.message === "string"){
        return err.message;
    }

    return fallback;
};

/**
 * The error of a save or delete action that didn't succeed: the server answered `{success: false, error}`,
 * or the request failed, and then the payload is the message itself (see createAjaxThunk).
 *
 * @param {object|string} payload
 * @returns {string}
 */
export const getPayloadError = (payload) => payload?.error || getErrorMessage(payload);
