<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\RebelIssues;

use Piwik\Plugin;

class RebelIssues extends Plugin
{
    public function registerEvents()
    {
        return [
            'AssetManager.getStylesheetFiles' => 'getStylesheetFiles',
            'AssetManager.getJavaScriptFiles' => 'getJavaScriptFiles',
            'Translate.getClientSideTranslationKeys' => 'getClientSideTranslationKeys',
        ];
    }

    public function getStylesheetFiles(&$stylesheets)
    {
        $stylesheets[] = 'plugins/RebelIssues/stylesheets/reportIssue.less';
    }

    public function getJavaScriptFiles(&$files)
    {
        $files[] = 'plugins/RebelIssues/javascripts/reportIssue.js';
    }

    public function getClientSideTranslationKeys(&$translationKeys)
    {
        foreach (
            [
                'DialogTitle', 'DialogIntro', 'Plugin', 'Title', 'AddToIssue', 'Kind', 'KindBug', 'KindWish',
                'BugSteps', 'BugActual', 'BugExpected', 'WishWhat', 'WishWhy', 'JavaScriptErrors', 'NotOurPlugin',
                'PluginVersion', 'MatomoVersion', 'ReportAndPeriod', 'Browser', 'WebsiteName', 'Segment',
                'Screenshot', 'CopyScreenshot', 'ScreenshotHelp', 'ScreenshotCopied', 'ScreenshotFailed',
                'ClientDataWarning', 'Cancel', 'ContinueOnGitHub', 'Period', 'Report', 'Website',
            ] as $key
        ) {
            $translationKeys[] = 'RebelIssues_' . $key;
        }
    }
}
