<?php

/**
 * Matomo - free/libre analytics platform
 *
 * @link    https://matomo.org
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

namespace Piwik\Plugins\RebelIssues\tests\Integration;

use Piwik\Menu\MenuTop;
use Piwik\Plugins\RebelIssues\IssuePlugins;
use Piwik\Plugins\RebelIssues\Menu;
use Piwik\Tests\Framework\Fixture;
use Piwik\Tests\Framework\Mock\FakeAccess;
use Piwik\Tests\Framework\TestCase\IntegrationTestCase;

/**
 * @group RebelIssues
 * @group Plugins
 */
class ReportIssueTest extends IntegrationTestCase
{
    public function setUp(): void
    {
        parent::setUp();

        Fixture::loadAllTranslations();
    }

    public function testOnlyActivePluginsWithAnIssuesPageOfOurOrganisationAreListed(): void
    {
        $plugins = array_column((new IssuePlugins())->getAll(), null, 'name');

        $this->assertSame(
            'https://github.com/Digitalist-Open-Cloud/RebelIssues/issues',
            $plugins['RebelIssues']['issues']
        );
        $this->assertNotEmpty($plugins['RebelIssues']['version']);
        $this->assertArrayNotHasKey('CoreHome', $plugins);
        foreach ($plugins as $plugin) {
            $this->assertSame(1, preg_match('~^https://github\.com/Digitalist-Open-Cloud/[^/]+/issues$~', $plugin['issues']));
        }
    }

    public function testALoggedInUserGetsTheButton(): void
    {
        $this->setUser('colleague');

        $html = $this->topMenu()['RebelIssues_ReportIssue']['_html'] ?? '';

        $this->assertStringContainsString('class="rebelIssuesButton"', $html);
        $this->assertStringContainsString('Report an issue', $html);
        $this->assertStringContainsString('Digitalist-Open-Cloud\/RebelIssues\/issues', html_entity_decode($html));
    }

    public function testAnAnonymousVisitorGetsNoButton(): void
    {
        $this->setUser('anonymous');

        $this->assertArrayNotHasKey('RebelIssues_ReportIssue', $this->topMenu());
    }

    private function setUser(string $login): void
    {
        FakeAccess::clearAccess(false, [], [1], $login);
    }

    private function topMenu(): array
    {
        $menu = new class extends MenuTop {
            public function __construct()
            {
            }

            public function items(): array
            {
                return $this->menu ?? [];
            }
        };
        (new Menu())->configureTopMenu($menu);

        return $menu->items();
    }

    public function provideContainerConfig()
    {
        return [
            'Piwik\Access' => new FakeAccess(),
        ];
    }
}
