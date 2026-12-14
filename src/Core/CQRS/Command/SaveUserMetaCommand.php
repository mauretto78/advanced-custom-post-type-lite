<?php

namespace ACPT_Lite\Core\CQRS\Command;

use ACPT_Lite\Constants\MetaTypes;
use ACPT_Lite\Core\Models\Meta\MetaGroupModel;
use ACPT_Lite\Utils\PHP\Request;

class SaveUserMetaCommand extends AbstractSaveMetaCommand implements CommandInterface
{
    /**
     * @var int
     */
    protected int $userId;

    /**
     * @var MetaGroupModel[]
     */
    protected array $metaGroups;

    /**
     * SaveUserMetaCommand constructor.
     *
     * @param int $userId
     * @param Request $request
     * @param array<int, MetaGroupModel> $metaGroups
     */
    public function __construct(int $userId, Request $request, array $metaGroups = [])
    {
        parent::__construct($request);
        $this->userId     = $userId;
        $this->metaGroups = $metaGroups;
    }

    /**
     * @return void
     * @throws \Exception
     */
    public function execute(): void
    {
        if (!current_user_can('edit_user', $this->userId)) {
            return;
        }

        $fieldEntries = [];

        foreach ($this->metaGroups as $metaGroup) {

            $fieldEntries = array_merge($fieldEntries, $this->groupFieldEntries($metaGroup, MetaTypes::USER, function () {
                return $this->userId;
            }));
        }

        $this->validateAndSaveFields($fieldEntries);
    }
}
