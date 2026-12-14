<?php

namespace ACPT_Lite\Utils\PHP;

use ACPT_Lite\Core\Models\Belong\BelongModel;

class Logics
{
    /**
     * @param mixed $elements
     * @param string|null $visibility
     *
     * @return array<mixed>
     */
    public static function extractLogicBlocks($elements, ?string $visibility = null): array
    {
        if (empty($elements) || !is_array($elements)) {
            return [];
        }

        $logicBlocks = [];
        $storedLogicBlocks = [];
        $lastIndex = Arrays::count($elements) - 1;

        foreach ($elements as $index => $element) {
            if (
                $element instanceof BelongModel
            ) {
                $isLast = $index === $lastIndex;
                $logic  = $element->getLogic();

                // AND: keep collecting the block
                if ($logic === 'AND' && !$isLast) {
                    $storedLogicBlocks[] = $element;
                    continue;
                }

                // OR, or the last element: close the block
                if ($logic === 'OR' || $isLast) {
                    $storedLogicBlocks[] = $element;
                    $logicBlocks[] = $storedLogicBlocks;
                    $storedLogicBlocks = [];
                }
            }
        }

        return $logicBlocks;
    }

}
