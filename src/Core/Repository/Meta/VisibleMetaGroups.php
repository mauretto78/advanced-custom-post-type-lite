<?php

namespace ACPT_Lite\Core\Repository\Meta;

use ACPT_Lite\Constants\BelongsTo;
use ACPT_Lite\Constants\MetaTypes;
use ACPT_Lite\Core\Models\Meta\MetaGroupModel;
use ACPT_Lite\Utils\PHP\Request;
use ACPT_Lite\Utils\PHP\Url;

/**
 * Keeps the meta groups visible in a location (MetaRepository::get() with
 * `belongsTo`). MetaGroupModel::isVisible() stays the only authority on where a
 * group shows; this service avoids running it again for the same answer:
 *
 * the result is remembered for the request per group and per *context*: the
 * location asked for (belongsTo, find, post id) plus every request input
 * isVisible() reads (screen, request parameters, REST route, current user...),
 * so the same question asked by the many boot callers is evaluated once.
 *
 * Only groups whose location rules depend on that context alone are remembered:
 * post type, post id, taxonomy, term id, option page, comment, user, user id.
 * A rule on the post's terms, template, format, parent or mime type reads data
 * that a save in the same request can change, so those groups are evaluated on
 * every call, as before.
 *
 * Forgotten with the meta definitions (MetaDefinitionStore::forget()).
 */
class VisibleMetaGroups
{
    private const CONTEXT_ONLY_RULES = [
        MetaTypes::CUSTOM_POST_TYPE,
        BelongsTo::POST_ID,
        MetaTypes::TAXONOMY,
        BelongsTo::TERM_ID,
        MetaTypes::COMMENT,
        MetaTypes::USER,
        BelongsTo::USER_ID,
    ];

    /**
     * @var array<string, bool> group id + context => visible
     */
    private array $visible = [];

    /**
     * The groups visible in the location, in their order. No location (empty
     * $belongsTo): every group, as MetaRepository::get() always did.
     *
     * @param MetaGroupModel[] $groups
     * @param mixed $belongsTo
     * @param mixed $find
     * @param mixed $postId
     * @param Request $request
     *
     * @return MetaGroupModel[]
     */
    public function filter(array $groups, $belongsTo, $find, $postId, Request $request): array
    {
        if (!$belongsTo) {
            return array_values($groups);
        }

        $args = [
            'belongsTo' => $belongsTo,
            'find' => $find,
            'post_id' => $postId,
        ];
        $context = null;
        $visible = [];

        foreach ($groups as $group) {
            if (!$this->dependsOnContextOnly($group)) {
                if ($group->isVisible($args, $request)) {
                    $visible[] = $group;
                }

                continue;
            }

            if ($context === null) {
                $context = $this->context($args, $request);
            }

            $key = $group->getId()."\0".$context;

            if (!array_key_exists($key, $this->visible)) {
                $this->visible[$key] = $group->isVisible($args, $request);
            }

            if ($this->visible[$key]) {
                $visible[] = $group;
            }
        }

        return $visible;
    }

    public function forget(): void
    {
        $this->visible = [];
    }

    /**
     * @param MetaGroupModel $group
     *
     * @return bool
     */
    private function dependsOnContextOnly(MetaGroupModel $group): bool
    {
        foreach ($group->getBelongs() as $belong) {
            if (!in_array($belong->getBelongsTo(), self::CONTEXT_ONLY_RULES, true)) {
                return false;
            }
        }

        return true;
    }

    /**
     * Every input VisibilityTrait::evaluateVisibilityFromLocationRules() reads for
     * the context-only rules, read now (the request object can change during the
     * request: REST detection, removed post keys...).
     *
     * @param array<string, mixed> $args
     * @param Request $request
     *
     * @return string
     */
    private function context(array $args, Request $request): string
    {
        $isRest = $request->isRestRequest();

        return (string)json_encode([
            $args,
            Url::pagenow($request),
            $request->get('post'),
            $request->get('item'),
            $request->post('post_ID'),
            $request->get('tag_ID'),
            $request->get('page'),
            $request->get('post_type'),
            $request->get('taxonomy'),
            $request->get('edit'),
            $request->get('user_id'),
            $request->get('rest_route'),
            $_GET['post_type'] ?? null,
            $_GET['page'] ?? null,
            $request->isAjax(),
            $isRest,
            $isRest ? Url::fullUrl($request) : null,
            $isRest ? get_the_ID() : null,
            function_exists('get_current_user_id') ? get_current_user_id() : 0,
        ]);
    }
}
