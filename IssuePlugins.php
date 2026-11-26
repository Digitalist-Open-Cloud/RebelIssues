<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\RebelIssues;

use Piwik\Plugin\Manager;

/**
 * The active plugins whose issues are on GitHub under our organisation.
 */
class IssuePlugins
{
    private const ISSUES_URL = '~^https://github\.com/Digitalist-Open-Cloud/[A-Za-z0-9._-]+/issues$~';

    /**
     * @return list<array{name: string, version: string, issues: string}>
     */
    public function getAll(): array
    {
        $plugins = [];
        foreach (Manager::getInstance()->getPluginsLoadedAndActivated() as $plugin) {
            $info = $plugin->getInformation();
            $issues = $info['support']['issues'] ?? '';
            if (is_string($issues) && preg_match(self::ISSUES_URL, $issues)) {
                $plugins[] = [
                    'name' => $plugin->getPluginName(),
                    'version' => (string) $plugin->getVersion(),
                    'issues' => $issues,
                ];
            }
        }
        usort($plugins, fn($a, $b) => strcmp($a['name'], $b['name']));

        return $plugins;
    }
}
