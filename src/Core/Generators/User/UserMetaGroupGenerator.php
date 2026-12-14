<?php

namespace ACPT_Lite\Core\Generators\User;

use ACPT_Lite\Constants\MetaGroupDisplay;
use ACPT_Lite\Constants\MetaTypes;
use ACPT_Lite\Core\Generators\AbstractGenerator;
use ACPT_Lite\Core\Models\Meta\MetaBoxModel;
use ACPT_Lite\Core\Models\Meta\MetaFieldModel;
use ACPT_Lite\Core\Models\Meta\MetaGroupModel;
use ACPT_Lite\Utils\PHP\Cookie;

/**
 * *************************************************
 * UserMetaBoxGenerator class
 * *************************************************
 *
 * @author Mauro Cassani
 * @link https://github.com/mauretto78/
 */
class UserMetaGroupGenerator extends AbstractGenerator
{
    /**
     * @var MetaGroupModel
     */
    private MetaGroupModel $groupModel;

    /**
     * @var \WP_User
     */
    private \WP_User $user;

    /**
     * UserMetaGroupGenerator constructor.
     *
     * @param MetaGroupModel $groupModel
     * @param \WP_User $user
     */
    public function __construct(MetaGroupModel $groupModel, \WP_User $user)
    {
        $this->groupModel = $groupModel;
        $this->user = $user;
    }

    /**
     * @return string
     */
    public function render(): string
    {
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
    private function standardView(): string
    {
        $return = '<div class="meta-box-sortables">';
        $return .= '<div class="metabox-holder">';

        // CCT record id
        if (!empty($this->user->ID)) {
            $return .= self::cctRecordIdInput($this->groupModel, ['userId' => $this->user->ID], false);
        }

        $userId = $this->user->ID;

        foreach ($this->boxes() as [$index, $boxModel, $isVisible, $rows]) {
            // COOKIES
            $className = $this->postboxClassName('acpt-user-meta-box', 'user-'.$userId, $isVisible);
            $body = '<div class="acpt-user-meta-box-wrapper inside no-margin" id="user-meta-box-'. $boxModel->getId().'">'.$this->fieldRowsHtml($rows).'</div>';

            $return .= $this->postboxHtml($boxModel, $className, 'h3', $body);
        }

        $return .= '</div>';
        $return .= '</div>';

        return $return;
    }

    /**
     * @return string
     */
    private function accordion(): string
    {
        $userId = $this->user->ID;
        $return = '<div class="acpt-admin-accordion-wrapper" style="max-width: 1400px;" id="'.$this->groupModel->getId().'">';

        foreach ($this->boxes() as [$index, $metaBoxModel, $isVisible, $rows]) {
            $activeClass = $this->isActiveTab($metaBoxModel->getId(), $index, $userId);
            $itemClass = 'acpt-metabox acpt-admin-accordion-item '.$activeClass.($isVisible ? '' : ' hidden');
            $return .= '<div data-id="acpt_user_'.$userId.'_active_tab" class="'.$itemClass.'" data-target="'.$metaBoxModel->getId().'" data-conditional-rules-box-id="'.esc_attr($metaBoxModel->getId()).'">';
            $return .= '<div class="acpt-admin-accordion-title">';
            $return .= $this->metaBoxHeading($metaBoxModel);
            $return .= '</div>';

            $return .= '<div id="'.$metaBoxModel->getId().'" class="acpt-admin-accordion-content">';
            $return .= '<div class="acpt-user-meta-box-wrapper" id="user-meta-box-'. $metaBoxModel->getId().'">';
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
    private function verticalTabs(): string
    {
        $userId = $this->user->ID;

        $return = '<div class="acpt-admin-vertical-tabs-btn-wrapper" style="max-width: 1400px;">';
        $return .= $this->metaBoxEditLinkButtonOrEmpty($this->groupModel->getBoxById($this->activeTabId($userId)) ?? ($this->groupModel->getBoxes()[0] ?? null));
        $return .= '</div>';
        $return .= '<div class="acpt-metabox acpt-admin-vertical-tabs-wrapper" id="'.$this->groupModel->getId().'" style="max-width: 1400px;">';
        $return .= '<div class="acpt-admin-vertical-tabs">';

        foreach ($this->boxes() as [$index, $metaBoxModel, $isVisible]) {
            $tabClass = 'acpt-admin-vertical-tab '.$this->isActiveTab($metaBoxModel->getId(), $index, $userId).($isVisible ? '' : ' hidden');
            $return .= $this->tabHtml('acpt_user_'.$userId.'_active_tab', $tabClass, $metaBoxModel);
        }

        $return .= '</div>';
        $return .= '<div class="acpt-admin-vertical-panels">';

        foreach ($this->boxes() as [$index, $metaBoxModel, $isVisible, $rows]) {
            $panelClass = 'acpt-admin-vertical-panel '.($index === 0 ? 'active' : '').($isVisible ? '' : ' hidden');
            $return .= '<div id="'.$metaBoxModel->getId().'" class="'.$panelClass.'" data-conditional-rules-box-id="'.esc_attr($metaBoxModel->getId()).'">';
            $return .= $this->fieldRowsHtml($rows, $this->isActiveTab($metaBoxModel->getId(), $index, $userId));
            $return .= '</div>';
        }

        $return .= '</div>';
        $return .= '</div>';

        return $return;
    }

    /**
     * @return string
     */
    private function horizontalTabs(): string
    {
        $userId = $this->user->ID;

        $return = '<div class="acpt-metabox acpt-admin-horizontal-tabs-wrapper" id="'.$this->groupModel->getId().'">';
        $return .= '<div class="acpt-admin-horizontal-tabs-btn-wrapper" style="max-width: 1400px;">';
        $return .= '<div class="acpt-admin-horizontal-tabs">';

        foreach ($this->boxes() as [$index, $metaBoxModel, $isVisible]) {
            $tabClass = 'acpt-admin-horizontal-tab '.$this->isActiveTab($metaBoxModel->getId(), $index, $userId).($isVisible ? '' : ' hidden');
            $return .= $this->tabHtml('acpt_user_'.$userId.'_active_tab', $tabClass, $metaBoxModel);
        }

        $return .= '</div>';
        $return .= $this->metaBoxEditLinkButtonOrEmpty($this->groupModel->getBoxById($this->activeTabId($userId)) ?? ($this->groupModel->getBoxes()[0] ?? null));
        $return .= '</div>';
        $return .= '<div class="acpt-admin-horizontal-panels" style="max-width: 1400px;">';

        foreach ($this->boxes() as [$index, $metaBoxModel, $isVisible, $rows]) {
            $panelClass = 'acpt-admin-horizontal-panel '.($index === 0 ? 'active' : '').($isVisible ? '' : ' hidden');
            $return .= '<div id="'.$metaBoxModel->getId().'" class="'.$panelClass.'" data-conditional-rules-box-id="'.esc_attr($metaBoxModel->getId()).'">';
            $return .= $this->fieldRowsHtml($rows, $this->isActiveTab($metaBoxModel->getId(), $index, $userId));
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
        return $this->boxesWithRows($this->groupModel, $this->user->ID, MetaTypes::USER, function (array $fields) {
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
            return (new UserMetaFieldGenerator($field, $this->user))->generate();
        });
    }

    /**
     * @param string $id
     * @param int $index
     * @param int|null $userId
     *
     * @return string
     */
    private function isActiveTab(string $id, int $index, ?int $userId = null): string
    {
        if (empty($userId)) {
            return ($index === 0 ? 'active' : '');
        }

        $activeTabId = $this->activeTabId($userId);

        if ($activeTabId !== null) {
            return ($activeTabId === $id) ? 'active' : '';
        }

        return ($index === 0 ? 'active' : '');
    }

    /**
     * @param int|null $userId
     * @return string|null
     */
    private function activeTabId(?int $userId = null): ?string
    {
        $activeTabId = 'acpt_user_'.$userId.'_active_tab';

        return Cookie::get($activeTabId);
    }
}
