<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\RebelIssues;

use Piwik\Menu\MenuTop;
use Piwik\Piwik;
use Piwik\Version;
use Piwik\View;

class Menu extends \Piwik\Plugin\Menu
{
    public function configureTopMenu(MenuTop $menu)
    {
        if (Piwik::isUserIsAnonymous()) {
            return;
        }

        $plugins = (new IssuePlugins())->getAll();
        if (empty($plugins)) {
            return;
        }

        $view = new View('@RebelIssues/topBarButton');
        $view->plugins = $plugins;
        $view->matomoVersion = Version::VERSION;

        $menu->addHtml('RebelIssues_ReportIssue', $view->render(), true, 25, '');
    }
}
