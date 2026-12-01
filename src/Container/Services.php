<?php

namespace ACPT_Lite\Container;

use ACPT_Lite\Core\Repository\Meta\MetaDefinitionLoader;
use ACPT_Lite\Core\Repository\Meta\MetaDefinitionStore;
use ACPT_Lite\Core\Repository\Meta\VisibleMetaGroups;

/**
 * Lazy factories of the services shared through ACPT_Lite_Plugin::container().
 *
 * Every shared service moves here progressively (one per change); for now the
 * meta definitions services. To add one: register a factory under the class
 * (or interface) name, take its dependencies from $c, keep the constructor free
 * of side effects (no DB, no hooks), and read it with
 * ACPT_Lite_Plugin::container()->get(TheService::class).
 */
class Services
{
    /**
     * @return array<string, callable(Container): mixed>
     */
    public static function definitions(): array
    {
        return [
            \wpdb::class => function () {
                global $wpdb;

                return $wpdb;
            },
            MetaDefinitionLoader::class => function () {
                return new MetaDefinitionLoader();
            },
            MetaDefinitionStore::class => function (Container $c) {
                return new MetaDefinitionStore($c->get(MetaDefinitionLoader::class));
            },
            VisibleMetaGroups::class => function () {
                return new VisibleMetaGroups();
            },
        ];
    }
}
