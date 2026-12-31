import {useState} from "react";
import {randomAlphabeticString} from "../utils/strings";

/**
 * The id linking an anchor (data-tooltip-id) to its <SharedTooltip>: stable for the
 * component's lifetime, so the association does not churn on every re-render.
 *
 * @return {string}
 */
export const useTooltipId = () => {
    const [id] = useState(() => "tooltip_" + randomAlphabeticString());

    return id;
};
