<?php

namespace ACPT_Lite\Integrations\WooCommerce\Ajax;

use ACPT_Lite\Core\API\AJAX\Controllers\AbstractController;
use ACPT_Lite\Core\CQRS\Command\DeleteWooCommerceProductDataCommand;
use ACPT_Lite\Core\CQRS\Command\SaveWooCommerceProductDataCommand;
use ACPT_Lite\Core\CQRS\Command\SaveWooCommerceProductDataFieldsCommand;
use ACPT_Lite\Core\Repository\WooCommerceProductDataRepository;

class WooCommerceController extends AbstractController
{
    /**
     * Delete WC product data
     */
    public function deleteWooCommerceProductDataAction(): void
    {
        $this->deleteById(function ($id) {
            (new DeleteWooCommerceProductDataCommand($id))->execute();
        });
    }

    /**
     * Delete WC product data fields
     *
     * @return void
     */
    public function deleteWooCommerceProductDataFieldsAction(): void
    {
        $this->deleteById(function ($id) {
            WooCommerceProductDataRepository::deleteFields($id);
        });
    }

    /**
     * Runs a command on the id sent and sends the answer
     *
     * @param callable(mixed): mixed $command
     */
    private function deleteById(callable $command): void
    {
        if (!empty($this->request->post('data'))) {
            $data = $this->sanitizeJsonData($this->request->post('data'));

            if (!isset($data['id'])) {
                wp_send_json([
                    'success' => false,
                    'error' => 'Missing id'
                ]);
            }

            wp_send_json($this->runCommand(function () use ($command, $data) {
                $command($data['id']);
            }));
        }

        wp_send_json([
            'success' => false,
            'error' => 'no WooCommerce product data was sent'
        ]);
    }

    /**
     * @return void
     * @throws \Exception
     */
    public function fetchWooCommerceProductDataAction(): void
    {
        if (!empty($this->request->post('data'))) {
            $data = $this->sanitizeJsonData($this->request->post('data'));

            if (isset($data['id'])) {
                wp_send_json(WooCommerceProductDataRepository::get($data)[0]);
            }

            wp_send_json([
                'count' => WooCommerceProductDataRepository::count(),
                'records' => WooCommerceProductDataRepository::get($data),
            ]);
        }

        wp_send_json([]);
    }

    /**
     * @return void
     */
    public function fetchWooCommerceProductDataFieldsAction(): void
    {
        if (!empty($this->request->post('data'))) {
            $data = $this->sanitizeJsonData($this->request->post('data'));

            if (!isset($data['id'])) {
                wp_send_json([
                    'success' => false,
                    'error' => 'Missing post id'
                ], 500);
            }

            try {
                $statusHttp = 200;
                $return = WooCommerceProductDataRepository::getFields($data['id']);
            } catch (\Exception $exception) {
                do_action("acpt/error", $exception);

                $statusHttp = 500;
                $return = [
                    'success' => false,
                    'error' => $exception->getMessage()
                ];
            }

            wp_send_json($return, $statusHttp);
        }

        wp_send_json([
            'success' => false,
            'error' => 'no id was sent'
        ], 500);
    }

    /**
     * Reset product data
     *
     * @return void
     */
    public function resetWooCommerceProductDataAction(): void
    {
        wp_send_json([]);
    }

    /**
     * Creates a product data
     *
     * @return void
     */
    public function saveWooCommerceProductDataAction(): void
    {
        $data = $this->sanitizeJsonData($this->request->post('data'));

        $this->sendCommandResult(function () use ($data) {
            (new SaveWooCommerceProductDataCommand($data))->execute();
        }, null);
    }

    /**
     * Save product data fields
     *
     * @return void
     */
    public function saveWooCommerceProductDataFieldsAction(): void
    {
        $this->sendCommandResult(function () {
            $data = $this->sanitizeJsonData($this->request->post('data'));

            return (new SaveWooCommerceProductDataFieldsCommand($data))->execute();
        }, 'ids');
    }
}
