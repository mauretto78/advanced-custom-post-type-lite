<?php

namespace ACPT_Lite\Core\Generators\Taxonomy;

use ACPT_Lite\Constants\MetaGroupDisplay;
use ACPT_Lite\Constants\MetaTypes;
use ACPT_Lite\Core\Generators\AbstractGenerator;
use ACPT_Lite\Core\Models\Meta\MetaBoxModel;
use ACPT_Lite\Core\Models\Meta\MetaFieldModel;
use ACPT_Lite\Core\Models\Meta\MetaGroupModel;
use ACPT_Lite\Utils\PHP\Cookie;

class TaxonomyMetaGroupGenerator extends AbstractGenerator
{
    /**
     * @var MetaGroupModel
     */
    private MetaGroupModel $groupModel;

    /**
     * @var mixed
     */
    private $termId;

    /**
     * OptionPageMetaBoxGenerator constructor.
     *
     * @param MetaGroupModel $groupModel
     * @param int|null $termId
     */
    public function __construct(MetaGroupModel $groupModel, ?int $termId = null)
    {
        $this->groupModel = $groupModel;
        $this->termId = $termId;
    }

    /**
     * @return string|null
     */
    public function render()
    {
        if (empty($this->groupModel->getBoxes())) {
            return null;
        }

        switch ($this->groupModel->getDisplay()) {
            default:
            case MetaGroupDisplay::STANDARD:
                return $this->standardView();

            case MetaGroupDisplay::ACCORDION:
                return $this->accordion();

            case MetaGroupDisplay::VERTICAL_TABS:
                return $this->verticalTabs();

            case MetaGroupDisplay::HORIZONTAL_TABS:
                return $this->horizontalTabs();
        }
    }

    /**
     * @return string
     */
    private function standardView()
    {
        $return = '<div class="acpt-metabox meta-box-sortables taxonomy-meta-box-group" id="'.$this->groupModel->getId().'">';

        wp_editor('', 'no-show'); // Hack for enqueuing WP Editor

        // CCT record id
        if (!empty($this->termId)) {
            $return .= self::cctRecordIdInput($this->groupModel, ['termId' => $this->termId], false);
        }

        foreach ($this->boxes() as [$index, $metaBoxModel, $isVisible, $rows]) {
            // COOKIES
            $tagId = $_GET['tag_ID'] ?? null;
            $className = $this->postboxClassName('acpt-tax-meta-box', 'term-'.$tagId, $isVisible);
            $body = '<div class="taxonomy-meta-fields inside no-margin">'.$this->fieldRowsHtml($rows).'</div>';

            $return .= $this->postboxHtml($metaBoxModel, $className, 'h2', $body);
        }

        $return .= '</div>';

        return $return;
    }

    /**
     * @return string
     */
    private function accordion()
    {
        $return = '<div class="acpt-metabox acpt-admin-accordion-wrapper" id="'.$this->groupModel->getId().'">';

        foreach ($this->boxes() as [$index, $metaBoxModel, $isVisible, $rows]) {
            $activeClass = $this->isActiveTab($metaBoxModel->getId(), $index, $this->termId);
            $itemClass = 'acpt-admin-accordion-item '.$activeClass.($isVisible ? '' : ' hidden');
            $return .= '<div data-id="acpt_term_'.$this->termId.'_active_tab" class="'.$itemClass.'" data-target="'.$metaBoxModel->getId().'" data-conditional-rules-box-id="'.esc_attr($metaBoxModel->getId()).'">';
            $return .= '<div class="acpt-admin-accordion-title">';
            $return .= $this->metaBoxHeading($metaBoxModel);
            $return .= '</div>';

            $return .= '<div id="'.$metaBoxModel->getId().'" class="acpt-admin-accordion-content">';
            $return .= '<div class="taxonomy-meta-fields">';
            $return .= $this->fieldRowsHtml($rows, $activeClass);
            $return .= '</div>';
            $return .= '</div>';
            $return .= '</div>';
        }

        $return .= '</div>';

        return $return;
    }

    /**
     * @return string
     */
    private function horizontalTabs()
    {
        $return = '<div class="acpt-metabox acpt-admin-horizontal-tabs-wrapper" id="'.$this->groupModel->getId().'">';
        $return .= '<div class="acpt-admin-horizontal-tabs-btn-wrapper">';
        $return .= '<div class="acpt-admin-horizontal-tabs">';

        foreach ($this->boxes() as [$index, $metaBoxModel, $isVisible]) {
            $tabClass = 'acpt-admin-horizontal-tab '.$this->isActiveTab($metaBoxModel->getId(), $index, $this->termId).($isVisible ? '' : ' hidden');
            $return .= $this->tabHtml('acpt_term_'.$this->termId.'_active_tab', $tabClass, $metaBoxModel);
        }

        $return .= '</div>';
        $return .= $this->metaBoxEditLinkButtonOrEmpty($this->groupModel->getBoxById($this->activeTabId($this->termId)) ?? ($this->groupModel->getBoxes()[0] ?? null));
        $return .= '</div>';
        $return .= '<div class="acpt-admin-horizontal-panels">';

        foreach ($this->boxes() as [$index, $metaBoxModel, $isVisible, $rows]) {
            $panelClass = 'acpt-admin-horizontal-panel '.$this->isActiveTab($metaBoxModel->getId(), $index, $this->termId).($isVisible ? '' : ' hidden');
            $return .= '<div id="'.$metaBoxModel->getId().'" class="'.$panelClass.'" data-conditional-rules-box-id="'.esc_attr($metaBoxModel->getId()).'">';
            $return .= $this->fieldRowsHtml($rows);
            $return .= '</div>';
        }

        $return .= '</div>';
        $return .= '</div>';

        return $return;
    }

    /**
     * @return string
     */
    private function verticalTabs()
    {
        $return = '<div class="acpt-admin-vertical-tabs-btn-wrapper">';
        $return .= $this->metaBoxEditLinkButtonOrEmpty($this->groupModel->getBoxById($this->activeTabId($this->termId)) ?? ($this->groupModel->getBoxes()[0] ?? null));
        $return .= '</div>';
        $return .= '<div class="acpt-metabox acpt-admin-vertical-tabs-wrapper" id="'.$this->groupModel->getId().'">';
        $return .= '<div class="acpt-admin-vertical-tabs">';

        foreach ($this->boxes() as [$index, $metaBoxModel, $isVisible]) {
            $tabClass = 'acpt-admin-vertical-tab '.$this->isActiveTab($metaBoxModel->getId(), $index, $this->termId).($isVisible ? '' : ' hidden');
            $return .= $this->tabHtml('acpt_term_'.$this->termId.'_active_tab', $tabClass, $metaBoxModel);
        }

        $return .= '</div>';
        $return .= '<div class="acpt-admin-vertical-panels">';

        foreach ($this->boxes() as [$index, $metaBoxModel, $isVisible, $rows]) {
            $panelClass = 'acpt-admin-vertical-panel '.($index === 0 ? 'active' : '').($isVisible ? '' : ' hidden');
            $return .= '<div id="'.$metaBoxModel->getId().'" class="'.$panelClass.'" data-conditional-rules-box-id="'.esc_attr($metaBoxModel->getId()).'">';
            $return .= $this->fieldRowsHtml($rows, $this->isActiveTab($metaBoxModel->getId(), $index, $this->termId));
            $return .= '</div>';
        }

        $return .= '</div>';
        $return .= '</div>';

        return $return;
    }

    /**
     * @return \Generator<int, array{0: int, 1: MetaBoxModel, 2: bool, 3: array<int, array<string, mixed>>}>
     */
    private function boxes(): \Generator
    {
        return $this->boxesWithRows($this->groupModel, $this->termId, MetaTypes::TAXONOMY, function (array $fields) {
            return $this->fieldRows($fields);
        });
    }

    /**
     * @param array<int, MetaFieldModel> $fields
     *
     * @return array<int, array<string, mixed>>
     */
    private function fieldRows(array $fields): array
    {
        return $this->buildFieldRows($fields, function (MetaFieldModel $field) {
            return (new TaxonomyMetaBoxFieldGenerator($field, $this->termId))->generate();
        });
    }

    /**
     * @param string $id
     * @param int    $index
     * @param int|null $termId
     *
     * @return string
     */
    private function isActiveTab(string $id, int $index, ?int $termId = null): string
    {
        if (empty($termId)) {
            return ($index === 0 ? 'active' : '');
        }

        $activeTabId = $this->activeTabId($termId);

        if ($activeTabId !== null) {
            return ($activeTabId === $id) ? 'active' : '';
        }

        return ($index === 0 ? 'active' : '');
    }

    /**
     * @param int|null $termId
     * @return string|null
     */
    private function activeTabId(?int $termId = null): ?string
    {
        $activeTabId = 'acpt_term_'.$termId.'_active_tab';

        return Cookie::get($activeTabId);
    }
}
