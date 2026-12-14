<?php

namespace ACPT_Lite\Core\API\AJAX\Controllers;

use ACPT_Lite\Core\CQRS\Command\AssocTaxonomyToCustomPostTypeCommand;
use ACPT_Lite\Core\CQRS\Command\DeleteCustomPostTypeCommand;
use ACPT_Lite\Core\CQRS\Command\RegeneratePostLabelsCommand;
use ACPT_Lite\Core\CQRS\Command\SaveCustomPostTypeCommand;
use ACPT_Lite\Core\CQRS\Query\FetchPostTypeTaxonomiesQuery;
use ACPT_Lite\Core\Helper\Uuid;
use ACPT_Lite\Core\Repository\CustomPostTypeRepository;
use ACPT_Lite\Core\Repository\MetaRepository;
use ACPT_Lite\Core\Repository\TaxonomyRepository;

class CustomPostTypeController extends AbstractController
{
    /**
     * Assoc CPT to Taxonomy
     */
    public function assocPostTypeToTaxonomyAction(): void
    {
        if (!empty($this->request->post('data'))) {
            $data = $this->sanitizeJsonData($this->request->post('data'));

            wp_send_json($this->runCommand(function () use ($data) {
                $taxonomyId = TaxonomyRepository::getId($data['taxonomy']);

                foreach ($data['postTypes'] as $customPostType) {
                    $command = new AssocTaxonomyToCustomPostTypeCommand($customPostType['id'], $taxonomyId, $customPostType['checked']);
                    $command->execute();
                }
            }));
        }
    }

    /**
     * Assoc Taxonomy to CPT
     */
    public function assocTaxonomyToPostTypeAction(): void
    {
        if (!empty($this->request->post('data'))) {
            $data = $this->sanitizeJsonData($this->request->post('data'));

            wp_send_json($this->runCommand(function () use ($data) {
                $postId = CustomPostTypeRepository::getId($data['postType']);

                foreach ($data['taxonomies'] as $taxonomy) {
                    $command = new AssocTaxonomyToCustomPostTypeCommand($postId, $taxonomy['id'], $taxonomy['checked']);
                    $command->execute();
                }
            }));
        }
    }

    /**
     * Delete custom post type
     */
    public function deleteCustomPostTypeAction(): void
    {
        if (!empty($this->request->post('data'))) {
            $data = $this->sanitizeJsonData($this->request->post('data'));

            if (!isset($data['postType'])) {
                wp_send_json([
                        'success' => false,
                        'error' => 'Missing postType'
                ]);
            }

            $postType = $data['postType'];

            wp_send_json($this->runCommand(function () use ($postType) {
                (new DeleteCustomPostTypeCommand($postType))->execute();
            }));
        }

        wp_send_json([
                'success' => false,
                'error' => 'no postType was sent'
        ]);
    }

    /**
     * Fetch custom post types
     *
     * @throws \Exception
     */
    public function fetchCustomPostTypesAction(): void
    {
        $postType = null;

        if (!empty($this->request->post('data'))) {
            $data = $this->sanitizeJsonData($this->request->post('data'));
            $postType = $data['postType'] ?? null;
            $page = $data['page'] ?? null;
            $perPage = $data['perPage'] ?? null;
            $sort = $data['sort'] ?? null;
            $order = $data['order'] ?? null;
            $search = $data['search'] ?? null;
        }

        if ($postType) {
            wp_send_json(CustomPostTypeRepository::get([
                    'postType' => $postType
            ]));
        }

        wp_send_json([
            'count' => CustomPostTypeRepository::count([
                'search' => $search ?? null,
            ]),
            'records' => CustomPostTypeRepository::get([
                'page' => $page ?? 1,
                'perPage' => $perPage ?? 20,
                'sort' => $sort ?? null,
                'order' => $order ?? null,
                'search' => $search ?? null,
            ]),
        ]);
    }

    /**
     * Fetch post types and taxonomies
     */
    public function fetchPostTypeTaxonomiesAction(): void
    {
        if (!empty($this->request->post('data'))) {
            $data = $this->sanitizeJsonData($this->request->post('data'));

            if (!isset($data[ 'postType' ])) {
                wp_send_json([
                        'success' => false,
                        'error'   => 'Missing postType'
                ]);
            }

            $postType = $data[ 'postType' ];
            $query = new FetchPostTypeTaxonomiesQuery($postType);

            wp_send_json($query->execute());
        }
    }

    /**
     * Regenerate post type labels
     */
    public function regeneratePostLabelsAction(): void
    {
        if (!empty($this->request->post('data'))) {
            $data = $this->sanitizeJsonData($this->request->post('data'));

            if (!isset($data['postType'])) {
                wp_send_json([
                    'success' => false,
                    'error' => 'Missing `postType`'
                ], 500);
            }

            try {
                $postType = $data['postType'];
                $command = new RegeneratePostLabelsCommand($postType);
                $command->execute();

                wp_send_json([
                    'success' => true,
                ]);
            } catch (\Exception $exception) {
                do_action("acpt/error", $exception);

                wp_send_json([
                    'success' => false,
                    'error' => $exception->getMessage()
                ], 500);
            }
        }
    }

    /**
     * Reset all custom post type meta
     */
    public function resetCustomPostTypesAction(): void
    {
        wp_send_json([]);
    }

    /**
     * Creates a custom post type
     */
    public function saveCustomPostTypeAction(): void
    {
        $data = $this->sanitizeJsonData($this->request->post('data'));

        $supports = [];

        for ($i = 0; $i <= 10; $i++) {
            if ($data[1]["support_{$i}"] !== false) {
                $supports[] = $data[1]["support_{$i}"];
            }
        }

        // persist $model on DB
        $this->sendCommandResult(function () use ($data, $supports) {
            $id = (CustomPostTypeRepository::exists($data[1]["post_name"])) ? CustomPostTypeRepository::getId($data[1]["post_name"]) : Uuid::v4();

            $command = new SaveCustomPostTypeCommand([
                'id' => $id,
                'name' => $data[1]["post_name"],
                'singular_label' => $data[1]["singular_label"],
                'plural_label' => $data[1]["plural_label"],
                'icon' => $data[1]["icon"]['value'] ?? $data[1]["icon"],
                'supports' => $supports,
                'labels' => $data[2],
                'settings' => $data[3]
            ]);

            return $command->execute();
        });
    }

    /**
     * Sync posts
     */
    public function syncPostsAction(): void
    {
        if (!empty($this->request->post('data'))) {
            $data = $this->sanitizeJsonData($this->request->post('data'));

            if (!isset($data['postTypes'])) {
                wp_send_json([
                    'success' => false,
                    'error' => 'Missing postType'
                ], 500);
            }

            $this->sendCommandResult(function () use ($data) {
                foreach ($data['postTypes'] as $postType) {
                    CustomPostTypeRepository::createCustomPostType($postType);
                }
            }, null);
        }

        wp_send_json([
            'success' => false,
            'error' => 'no data was sent'
        ], 500);
    }
}
