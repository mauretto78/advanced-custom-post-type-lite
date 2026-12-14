<?php

namespace ACPT_Lite\Core\CQRS\Command;

use ACPT_Lite\Core\Models\Settings\SettingsModel;
use ACPT_Lite\Core\Repository\CustomPostTypeRepository;
use ACPT_Lite\Utils\Settings\Settings;

class DeleteCustomPostTypeCommand implements CommandInterface
{
    /**
     * @var string
     */
    private string $postType;

    /**
     * DeleteCustomPostTypeCommand constructor.
     *
     * @param string $postType
     */
    public function __construct(string $postType)
    {
        $this->postType = $postType;
    }

    /**
     * @return void
     * @throws \Exception
     */
    public function execute(): void
    {
        // Delete posts option
        $deletePosts = Settings::get(SettingsModel::DELETE_POSTS_KEY, 0) == 1;

        CustomPostTypeRepository::delete($this->postType, $deletePosts);
        unregister_post_type($this->postType);
    }
}
