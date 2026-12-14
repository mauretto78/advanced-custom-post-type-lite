<?php

namespace ACPT_Lite\Core\API\AJAX\Controllers;

use ACPT_Lite\Core\CQRS\Command\SaveSettingsCommand;
use ACPT_Lite\Core\Repository\SettingsRepository;

class PermissionController extends AbstractController
{
    /**
     * @throws \Exception
     */
    public function fetchSettingsAction(): void
    {
        wp_send_json(SettingsRepository::get());
    }

    /**
     * Save settings
     */
    public function saveSettingsAction(): void
    {
        $data = $this->sanitizeJsonData($this->request->post('data'));

        // persist $model on DB
        $this->sendCommandResult(function () use ($data) {
            (new SaveSettingsCommand($data))->execute();
        }, null);
    }
}
