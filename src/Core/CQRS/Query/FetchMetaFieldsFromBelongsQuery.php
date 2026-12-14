<?php

namespace ACPT_Lite\Core\CQRS\Query;

use ACPT_Lite\Constants\MetaTypes;
use ACPT_Lite\Core\Repository\MetaRepository;

class FetchMetaFieldsFromBelongsQuery implements QueryInterface
{
    /**
     * The WordPress fields listed before the meta fields
     */
    private const BASE_FIELDS = [
        MetaTypes::CUSTOM_POST_TYPE => ['ID', 'date', 'title'],
        MetaTypes::TAXONOMY => ['ID', 'name', 'slug'],
    ];

    /**
     * @var string
     */
    private string $belongsTo;

    /**
     * @param string $belongsTo
     */
    public function __construct(string $belongsTo)
    {
        $this->belongsTo = $belongsTo;
    }

    /**
     * @return array<int, mixed>
     * @throws \Exception
     */
    public function execute(): array
    {
        $data = [
            [
                "name" => "--Select--",
                "id" => null,
            ]
        ];

        if (!isset(self::BASE_FIELDS[$this->belongsTo])) {
            return $data;
        }

        foreach (self::BASE_FIELDS[$this->belongsTo] as $field) {
            $data[] = ['name' => $field, 'id' => $field];
        }

        foreach (MetaRepository::getMetaFields(['lazy' => true]) as $metaField) {
            $data[]  = [
                'id' => $metaField->getId(),
                'name' => '['.$metaField->getBox()->getGroup()->getUIName().']' . $metaField->getUiName(),
            ];
        }

        return $data;
    }
}
