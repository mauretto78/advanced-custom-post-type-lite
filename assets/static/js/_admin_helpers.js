
export function waitForElement(elementPath, callBack){
    window.setTimeout(function(){
        if(document.querySelectorAll(elementPath).length){
            callBack(elementPath, document.querySelectorAll(elementPath));
        } else{
            waitForElement(elementPath, callBack);
        }
    }, 500);
}

export function gutenbergIsEnabled() {
    return typeof window.wpEditorL10n === "object";
}

export function escapeIdSelector(selector) {
    let escaped = selector.replaceAll("[", "\\\\[");
    escaped = escaped.replaceAll("]", "\\\\]");

    return escaped;
}

export function decodeHTMLEntities (str) {
    if(str && typeof str === 'string') {
        // strip script/html tags
        str = str.replace(/<script[^>]*>([\S\s]*?)<\/script>/gmi, '');
        str = str.replace(/<\/?\w(?:[^"'>]|"[^"]*"|'[^']*')*>/gmi, '');
    }

    return str;
}

export function unescapeHtml(escapedString) {
    const textarea = document.createElement("textarea");
    textarea.innerHTML = escapedString;
    return textarea.value;
}

export async function decompress(base64String) {

    try {
        // 1. Convert Base64 to binary bytes
        const binaryString = atob(base64String);
        const bytes = Uint8Array.from(binaryString, c => c.charCodeAt(0));

        // 2. Setup the stream
        const stream = new ReadableStream({
            start(controller) {
                controller.enqueue(bytes);
                controller.close();
            }
        }).pipeThrough(new DecompressionStream("deflate-raw"));

        // 3. Use a Reader and Decoder instead of 'Response' to avoid 'Failed to fetch'
        const reader = stream.getReader();
        const decoder = new TextDecoder();
        let result = '';

        while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            result += decoder.decode(value, { stream: true });
        }
        result += decoder.decode(); // final flush

        return result;
    } catch (e) {
        console.error("Decompression Error:", e);
        return null;
    }
}

export function randomId(){
    const min = 111111;
    const max = 999999;

    return Math.floor(Math.random() * (max - min + 1)) + min;
}

/**
 *
 * @param uuid
 * @return {boolean}
 */
export function isUUID ( uuid ) {
    let s = "" + uuid;

    s = s.match('^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$');
    if (s === null) {
        return false;
    }

    return true;
}

/**
 * Fetch all translations
 *
 * @returns {Promise<Response>}
 */
export const fetchLanguages = () => {

    const baseAjaxUrl = (typeof ajaxurl === 'string') ? ajaxurl : '/wp-admin/admin-ajax.php';

    let formData;
    formData = new FormData();
    formData.append('action', 'languagesAction');

    return fetch(baseAjaxUrl, {
        method: 'POST',
        body: formData
    });
};

/**
 * Get aspect ratio from svg string
 *
 * @param svg
 * @return {string|number}
 */
export const determineSVGAspectRatio = (svg) => {
    const viewBox = svg.match(/viewBox=\"(.*?)\"/);

    if(!viewBox){
        return 1;
    }

    const viewBoxProps = viewBox[1].split(" ");
    const width = viewBoxProps[2];
    const height = viewBoxProps[3];
    const ratio = Number(width / height);

    return parseFloat(ratio).toFixed(2);
};

const toHexByte = (value) => Math.max(0, Math.min(255, Math.round(value))).toString(16).padStart(2, '0');

/**
 * Parses an rgb()/rgba() channel: a number (0-255) or a percentage.
 * @param {string} channel
 * @return {number}
 */
const parseRgbChannel = (channel) => {
    channel = channel.trim();

    return channel.endsWith('%') ? parseFloat(channel) * 2.55 : parseFloat(channel);
};

/**
 * Asks the browser to parse a CSS color (named colors, hsl()...): canvas `fillStyle`
 * keeps its previous value for an invalid color, so it is set from two different
 * starting values and only trusted when both agree. Null when there's no canvas (jsdom).
 *
 * @param {string} color
 * @return {string|null} '#rrggbb' or 'rgba(...)' as the browser serializes it
 */
const parseColorWithCanvas = (color) => {
    try {
        const context = document.createElement('canvas').getContext('2d');

        if(!context){
            return null;
        }

        context.fillStyle = '#000000';
        context.fillStyle = color;
        const first = context.fillStyle;

        context.fillStyle = '#ffffff';
        context.fillStyle = color;

        return first === context.fillStyle ? first : null;
    } catch (e) {
        return null;
    }
};

/**
 * Normalizes any CSS color to '#rrggbb', so colors written in different syntaxes can be
 * compared: #rgb, #rrggbb (alpha dropped), rgb()/rgba() (comma or space syntax, numbers or
 * percentages), and through the browser named colors, hsl() and the rest.
 * A fully transparent color, "none", "currentColor", url(...) and invalid values give null.
 *
 * @param {string} color
 * @return {string|null}
 */
export const normalizeColor = (color) => {
    if(typeof color !== 'string'){
        return null;
    }

    color = color.trim().toLowerCase();

    if(color === '' || color === 'none' || color === 'currentcolor' || color === 'transparent'){
        return null;
    }

    let match = color.match(/^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/);

    if(match){
        let hex = match[1];

        if(hex.length <= 4){
            hex = hex.split('').map((c) => c + c).join('');
        }

        if(hex.length === 8 && hex.substring(6, 8) === '00'){
            return null;
        }

        return '#' + hex.substring(0, 6);
    }

    match = color.match(/^rgba?\(\s*([^)]*)\)$/);

    if(match){
        // "255, 0, 0, 0.5" or "255 0 0 / 50%"
        const parts = match[1].split(/\s*,\s*|\s*\/\s*|\s+/).filter((part) => part !== '');

        if(parts.length < 3){
            return null;
        }

        const channels = parts.slice(0, 3).map(parseRgbChannel);

        if(channels.some((channel) => isNaN(channel))){
            return null;
        }

        if(parts.length > 3){
            const alpha = parts[3].endsWith('%') ? parseFloat(parts[3]) / 100 : parseFloat(parts[3]);

            if(alpha === 0){
                return null;
            }
        }

        return '#' + channels.map(toHexByte).join('');
    }

    // named colors, hsl() and the rest: let the browser parse them, then normalize its answer
    const parsed = parseColorWithCanvas(color);

    if(parsed === null || parsed.toLowerCase() === color){
        return null;
    }

    return normalizeColor(parsed);
};

/**
 * Determine the brightness of a color
 * @param color any CSS color (see normalizeColor())
 * @return {null|number}
 */
export const getPerceptualBrightness = (color) => {

    color = normalizeColor(color);

    if(color === null){
        return null;
    }

    color = color.replace("#", "");

    const r = parseInt(color.substring(0,2),16);
    const g = parseInt(color.substring(2,4),16);
    const b = parseInt(color.substring(4,6),16);

    const brightness =  r*2 + g*3 + b;

    if(isNaN(brightness)){
        return null;
    }

    return brightness;
};

/**
 * Determine the darken color from an array of CSS colors (any syntax, see
 * normalizeColor()). The color is returned as written in the list, so the caller can
 * find it in the original markup.
 * Examples:
 *
 * ['none', 'none', 'none'] returns null
 * ['none', '#ffffff', '#dddddd', '#111111'] returns '#111111'
 * ['white', 'rgb(17, 17, 17)', '#ddd'] returns 'rgb(17, 17, 17)'
 *
 * @param colors
 * @return {null|*}
 */
export const theDarkerColorFromList = (colors) => {
    let colorsBrightness = [];
    let colorsValues = [];

    colors.map((color) => {
        const brightness = getPerceptualBrightness(color);

        if(brightness !== null){
            colorsBrightness.push(brightness);
            colorsValues.push(color);
        }
    });

    const darkenColor = Math.min(...colorsBrightness);
    const darkenColorIndex = colorsBrightness.indexOf(darkenColor);

    if(darkenColorIndex === -1){
        return null;
    }

    return colorsValues[darkenColorIndex];
};