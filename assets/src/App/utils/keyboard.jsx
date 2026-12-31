/**
 * onKeyDown handler for an element with role="button" (or option, radio...):
 * Enter and Space run the callback, as they do on a native <button>.
 *
 * @param {function} callback receives the event
 * @return {function(KeyboardEvent): void}
 */
export const onActivationKey = (callback) => (e) => {
    if(e.key === 'Enter' || e.key === ' '){
        e.preventDefault();
        callback(e);
    }
};
