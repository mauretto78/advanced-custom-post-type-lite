import {isLodash} from "./tools/isLodash";
import "./scss/block.scss";
import {registerBlocks} from "./blocks";
import {fetchFieldOptions, fieldPlaceholder} from "./data/fieldOptions";
import {fetchGlobals} from "./data/globals";
import {watchMetaBoxSaveErrors} from "./utils/metaBoxSaveErrors";

if ( isLodash() ) {
    _.noConflict();
}

fetchGlobals();

// show the meta box save errors right away, not on the next page load (#1455, M10)
watchMetaBoxSaveErrors();

// Register the block types right away: the editor parses the post content as soon as
// it starts, and a block whose type is registered after that loads as unsupported
// (core/missing). The blocks only read the field list when their inspector renders.
document.metaFields = [fieldPlaceholder()];
registerBlocks();

fetchFieldOptions().then(metaFields => {
    document.metaFields = metaFields;

});
