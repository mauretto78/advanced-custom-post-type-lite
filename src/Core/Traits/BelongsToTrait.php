<?php

namespace ACPT_Lite\Core\Traits;

use ACPT_Lite\Constants\BelongsTo;
use ACPT_Lite\Constants\MetaTypes;
use ACPT_Lite\Constants\Operator;
use ACPT_Lite\Core\Helper\Strings;
use ACPT_Lite\Core\Models\Belong\BelongModel;
use ACPT_Lite\Core\Models\Meta\MetaGroupModel;
use ACPT_Lite\Utils\PHP\Arrays;
use ACPT_Lite\Utils\PHP\Logics;

trait BelongsToTrait
{
    /**
     * @param string $belongsTo
     * @param string|null $operator
     * @param string|null $find
     *
     * @return bool
     */
    public function belongsTo(string $belongsTo, ?string $operator = null, ?string $find = null): bool
    {
        if (static::class !== MetaGroupModel::class) {
            return false;
        }

        try {
            /** @var BelongModel[] $belongs */
            $belongs = $this->getBelongs();

            if (empty($belongs)) {
                return false;
            }

            $logicBlocks = Logics::extractLogicBlocks($belongs);

            foreach ($logicBlocks as $logicBlock) {
                if ($this->returnTrueOrFalseForALogicBlock($logicBlock, $belongsTo, $operator, $find)) {
                    return true;
                }
            }

            return false;
        } catch (\Exception $exception) {
            do_action("acpt/error", $exception);

            return false;
        }
    }

    /**
     * @param BelongModel[] $belongModels
     * @param string $belongsTo
     * @param string|null $operator
     * @param string|null $find
     *
     * @return bool
     */
    private function returnTrueOrFalseForALogicBlock(array $belongModels, string $belongsTo, ?string $operator = null, ?string $find = null): bool
    {
        $matches = 0;

        foreach ($belongModels as $belongModel) {
            if ($belongModel->getBelongsTo() === $belongsTo) {
                if ($operator == null && $find == null) {
                    $matches++;
                } else {
                    switch ($operator) {
                        case Operator::EQUALS:

                            if ($find == $belongModel->getFind()) {
                                $matches++;
                            }

                            // IN
                            if ($belongModel->getOperator() === Operator::IN && $this->findIsIn($find, $belongModel)) {
                                $matches++;
                            }

                            // NOT IN
                            if ($belongModel->getOperator() === Operator::NOT_IN && $this->findIsNotIn($find, $belongModel)) {
                                $matches++;
                            }

                            break;

                        case Operator::NOT_EQUALS:

                            if ($find != $belongModel->getFind()) {
                                $matches++;
                            }

                            break;

                        case Operator::IN:

                            if ($this->findIsIn($find, $belongModel)) {
                                $matches++;
                            }

                            break;

                        case Operator::NOT_IN:

                            if ($this->findIsNotIn($find, $belongModel)) {
                                $matches++;
                            }

                            break;
                    }
                }
            }
        }

        return $matches == Arrays::count($belongModels);
    }

    /**
     * @param string|null $find
     * @param BelongModel $belongModel
     *
     * @return bool True if one of the comma separated values of $find is in the rule's list
     */
    private function findIsIn(?string $find, BelongModel $belongModel): bool
    {
        return is_string($find) && is_string($belongModel->getFind()) && Arrays::count(Strings::matches($find, $belongModel->getFind())) > 0;
    }

    /**
     * @param string|null $find
     * @param BelongModel $belongModel
     *
     * @return bool True if none of the comma separated values of $find is in the rule's list
     */
    private function findIsNotIn(?string $find, BelongModel $belongModel): bool
    {
        return is_string($find) && is_string($belongModel->getFind()) && empty(Strings::matches($find, $belongModel->getFind()));
    }

    /**
     * @return bool
     */
    public function belongsToTaxonomy()
    {
        return $this->belongsToAny([
            MetaTypes::TAXONOMY,
            BelongsTo::TERM_ID,
        ]);
    }

    /**
     * @return bool
     */
    public function belongsToPostType()
    {
        return $this->belongsToAny([
            MetaTypes::CUSTOM_POST_TYPE,
            BelongsTo::PARENT_POST_ID,
            BelongsTo::POST_ID,
            BelongsTo::POST_CAT,
            BelongsTo::POST_TAX,
            BelongsTo::POST_TEMPLATE,
        ]);
    }

    /**
     * @param string[] $belongs
     *
     * @return bool
     */
    private function belongsToAny(array $belongs): bool
    {
        foreach ($belongs as $belong) {
            if ($this->belongsTo($belong)) {
                return true;
            }
        }

        return false;
    }
}
