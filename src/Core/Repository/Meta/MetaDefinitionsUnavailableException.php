<?php

namespace ACPT_Lite\Core\Repository\Meta;

/**
 * The batched loader could not read the meta definitions (a query failed, e.g. a
 * missing table on a broken install). MetaRepository then serves the request with
 * the legacy per-row hydration, which tolerates a failed query the way it always did.
 */
class MetaDefinitionsUnavailableException extends \RuntimeException
{
}
