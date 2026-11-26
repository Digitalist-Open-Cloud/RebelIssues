/**
 * The "Report an issue" button of the top bar: a dialog that opens a pre-filled GitHub issue for
 * the plugin of the current page.
 */
(function (window) {
  'use strict';

  // GitHub refuses longer addresses.
  var MAX_BODY = 6000;
  var MAX_ERRORS = 10;
  var MAX_ERROR_LENGTH = 300;

  var errors = [];

  function pluginForPage(plugins, category, module) {
    var prefix = (category || '').split('_')[0];
    var i;
    for (i = 0; i < plugins.length; i++) {
      if (prefix && plugins[i].name === prefix) {
        return plugins[i];
      }
    }
    for (i = 0; i < plugins.length; i++) {
      if (plugins[i].name === module) {
        return plugins[i];
      }
    }
    return null;
  }

  // An error message as it may go into an issue: secrets in addresses blanked out, and short.
  function cleanError(text) {
    return String(text)
      .replace(/(token_auth|force_api_session|nonce)=[^&\s"']*/gi, '$1=…')
      .slice(0, MAX_ERROR_LENGTH);
  }

  function recordError(text, time) {
    errors.push(time + '  ' + cleanError(text));
    if (errors.length > MAX_ERRORS) {
      errors.shift();
    }
  }

  // kind: 'bug' or 'wish'. sections: [heading, text]; empty ones are left out. facts: [label, value].
  function buildIssueUrl(plugin, kind, title, sections, facts) {
    var parts = sections
      .filter(function (section) { return section[1].trim(); })
      .map(function (section) { return '### ' + section[0] + '\n' + section[1].trim(); });
    if (facts.length) {
      parts.push('---\n' + facts.map(function (fact) { return fact[0] + ': ' + fact[1]; }).join('\n'));
    }
    var params = new URLSearchParams({
      title: title.trim(),
      body: parts.join('\n\n').slice(0, MAX_BODY),
      labels: 'from-matomo,' + (kind === 'bug' ? 'bug' : 'enhancement'),
    });
    return plugin.issues + '/new?' + params.toString();
  }

  // Asks the browser for a picture of the tab and puts it on the clipboard as a PNG.
  function copyScreenshot() {
    return navigator.mediaDevices.getDisplayMedia({ video: true, audio: false, preferCurrentTab: true })
      .then(function (stream) {
        var video = document.createElement('video');
        video.srcObject = stream;
        video.muted = true;
        return video.play()
          .then(function () { return new Promise(function (resolve) { requestAnimationFrame(resolve); }); })
          .then(function () {
            var canvas = document.createElement('canvas');
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
            canvas.getContext('2d').drawImage(video, 0, 0);
            return canvas;
          })
          .finally(function () {
            stream.getTracks().forEach(function (track) { track.stop(); });
          });
      })
      .then(function (canvas) {
        return new Promise(function (resolve) { canvas.toBlob(resolve, 'image/png'); })
          .then(function (blob) {
            return navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]).then(function () {
              return canvas.toDataURL('image/png');
            });
          });
      });
  }

  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (key) {
      if (key === 'text') {
        node.textContent = attrs[key];
      } else {
        node.setAttribute(key, attrs[key]);
      }
    });
    (children || []).forEach(function (child) { node.appendChild(child); });
    return node;
  }

  function checkbox(id, label, checked) {
    var input = el('input', { type: 'checkbox', id: id });
    input.checked = checked;
    return el('label', { 'for': id, 'class': 'rebelIssuesCheck' }, [input, el('span', { text: label })]);
  }

  function radio(name, value, label, checked) {
    var input = el('input', { type: 'radio', name: name, value: value, id: name + '-' + value });
    input.checked = checked;
    return el('label', { 'for': name + '-' + value, 'class': 'rebelIssuesCheck' }, [input, el('span', { text: label })]);
  }

  function field(id, label, rows) {
    var textarea = el('textarea', { id: id, rows: String(rows) });
    return { label: label, input: textarea, node: el('div', { 'class': 'rebelIssuesField' }, [el('label', { 'for': id, text: label }), textarea]) };
  }

  // The visible text of a menu item, without what is there for screen readers only.
  function activeMenuText(selector) {
    var node = document.querySelector(selector);
    if (!node) {
      return '';
    }
    node = node.cloneNode(true);
    node.querySelectorAll('.hidden').forEach(function (hidden) { hidden.remove(); });
    return node.textContent.trim();
  }

  function currentPlugin(button) {
    var broadcast = window.broadcast;
    return pluginForPage(
      JSON.parse(button.getAttribute('data-plugins')),
      broadcast.getValueFromHash('category'),
      broadcast.getValueFromUrl('module')
    );
  }

  // The button only works on pages of the plugins it knows.
  function updateButtons() {
    document.querySelectorAll('.rebelIssuesButton').forEach(function (button) {
      var off = !currentPlugin(button);
      button.classList.toggle('rebelIssuesOff', off);
      button.setAttribute('aria-disabled', off ? 'true' : 'false');
      button.title = off ? window._pk_translate('RebelIssues_NotOurPlugin') : '';
    });
  }

  function openDialog(button, plugin) {
    var t = window._pk_translate;
    var matomoVersion = button.getAttribute('data-matomo-version');
    var broadcast = window.broadcast;
    var piwik = window.piwik || {};

    var category = activeMenuText('#secondNavBar .menuTab.active > .item');
    var subcategory = activeMenuText('#secondNavBar .menuTab.active li.active');
    var report = [category, subcategory].filter(Boolean).join(' › ');
    var segment = broadcast.getValueFromHash('segment') || broadcast.getValueFromUrl('segment');
    var pageErrors = errors.slice();

    var bugRadio = radio('rebelIssuesKind', 'bug', t('RebelIssues_KindBug'), true);
    var wishRadio = radio('rebelIssuesKind', 'wish', t('RebelIssues_KindWish'), false);
    var title = el('input', { type: 'text', id: 'rebelIssuesTitle' });
    title.value = report ? report + ': ' : '';
    var bugFields = [
      field('rebelIssuesSteps', t('RebelIssues_BugSteps'), 3),
      field('rebelIssuesActual', t('RebelIssues_BugActual'), 3),
      field('rebelIssuesExpected', t('RebelIssues_BugExpected'), 2),
    ];
    var wishFields = [
      field('rebelIssuesWish', t('RebelIssues_WishWhat'), 3),
      field('rebelIssuesWhy', t('RebelIssues_WishWhy'), 3),
    ];
    var status = el('p', { 'class': 'rebelIssuesStatus', role: 'status' });
    var preview = el('img', { 'class': 'rebelIssuesPreview', alt: '' });
    preview.hidden = true;
    var shotButton = el('button', { type: 'button', 'class': 'btn btn-flat', text: t('RebelIssues_CopyScreenshot') });
    var cancel = el('button', { type: 'button', 'class': 'btn btn-flat', text: t('RebelIssues_Cancel') });
    var submit = el('button', { type: 'submit', 'class': 'btn', text: t('RebelIssues_ContinueOnGitHub') });

    var checks = {
      plugin: checkbox('rebelIssuesAddPlugin', t('RebelIssues_PluginVersion'), true),
      matomo: checkbox('rebelIssuesAddMatomo', t('RebelIssues_MatomoVersion'), true),
      report: checkbox('rebelIssuesAddReport', t('RebelIssues_ReportAndPeriod'), true),
      browser: checkbox('rebelIssuesAddBrowser', t('RebelIssues_Browser'), true),
      errors: checkbox('rebelIssuesAddErrors', t('RebelIssues_JavaScriptErrors') + ' (' + pageErrors.length + ')', true),
      website: checkbox('rebelIssuesAddWebsite', t('RebelIssues_WebsiteName'), false),
      segment: checkbox('rebelIssuesAddSegment', t('RebelIssues_Segment'), false),
    };
    checks.segment.hidden = !segment;

    var heading = el('h2', { id: 'rebelIssuesHeading', text: t('RebelIssues_DialogTitle', [plugin.name]) });
    var form = el('form', { method: 'dialog' }, [
      heading,
      el('p', { 'class': 'rebelIssuesIntro', text: t('RebelIssues_DialogIntro') }),
      el('div', { 'class': 'rebelIssuesKind', role: 'radiogroup', 'aria-label': t('RebelIssues_Kind') }, [bugRadio, wishRadio]),
      el('label', { 'for': 'rebelIssuesTitle', text: t('RebelIssues_Title') }), title,
    ].concat(bugFields.map(function (f) { return f.node; }), wishFields.map(function (f) { return f.node; }), [
      el('fieldset', {}, [el('legend', { text: t('RebelIssues_AddToIssue') })].concat(Object.keys(checks).map(function (key) { return checks[key]; }))),
      el('div', { 'class': 'rebelIssuesShot' }, [
        el('strong', { text: t('RebelIssues_Screenshot') }),
        el('p', { text: t('RebelIssues_ScreenshotHelp') }),
        shotButton, preview, status,
      ]),
      el('p', { 'class': 'rebelIssuesWarning', text: t('RebelIssues_ClientDataWarning') }),
      el('div', { 'class': 'rebelIssuesActions' }, [cancel, submit]),
    ]));
    var dialog = el('dialog', { 'class': 'rebelIssuesDialog', 'aria-labelledby': 'rebelIssuesHeading' }, [form]);
    document.body.appendChild(dialog);

    function kind() {
      return bugRadio.querySelector('input').checked ? 'bug' : 'wish';
    }

    function showKind() {
      var bug = kind() === 'bug';
      bugFields.forEach(function (f) { f.node.hidden = !bug; });
      wishFields.forEach(function (f) { f.node.hidden = bug; });
      checks.errors.hidden = !bug || !pageErrors.length;
    }

    function ticked(key) {
      return !checks[key].hidden && checks[key].querySelector('input').checked;
    }

    bugRadio.querySelector('input').addEventListener('change', showKind);
    wishRadio.querySelector('input').addEventListener('change', showKind);
    showKind();

    cancel.addEventListener('click', function () { dialog.close(); });
    dialog.addEventListener('close', function () { dialog.remove(); });

    shotButton.addEventListener('click', function () {
      status.textContent = '';
      // The dialog would be in the picture, so it is hidden while the tab is captured.
      dialog.style.visibility = 'hidden';
      copyScreenshot()
        .then(function (dataUrl) {
          preview.src = dataUrl;
          preview.hidden = false;
          status.textContent = t('RebelIssues_ScreenshotCopied');
        })
        .catch(function () {
          status.textContent = t('RebelIssues_ScreenshotFailed');
        })
        .finally(function () {
          dialog.style.visibility = '';
        });
    });

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var sections = (kind() === 'bug' ? bugFields : wishFields).map(function (f) { return [f.label, f.input.value]; });
      if (ticked('errors')) {
        sections.push([t('RebelIssues_JavaScriptErrors'), '```\n' + pageErrors.join('\n') + '\n```']);
      }
      var facts = [];
      facts.push([t('RebelIssues_Plugin'), ticked('plugin') ? plugin.name + ' ' + plugin.version : plugin.name]);
      if (ticked('matomo')) {
        facts.push(['Matomo', matomoVersion]);
      }
      if (ticked('report')) {
        if (report) {
          facts.push([t('RebelIssues_Report'), report]);
        }
        var dates = piwik.startDateString === piwik.endDateString
          ? piwik.startDateString
          : piwik.startDateString + ' – ' + piwik.endDateString;
        facts.push([t('RebelIssues_Period'), piwik.period + ', ' + dates]);
      }
      if (ticked('browser')) {
        facts.push([t('RebelIssues_Browser'), navigator.userAgent]);
      }
      if (ticked('website')) {
        facts.push([t('RebelIssues_Website'), piwik.siteName]);
      }
      if (ticked('segment')) {
        facts.push([t('RebelIssues_Segment'), segment]);
      }
      window.open(buildIssueUrl(plugin, kind(), title.value, sections, facts), '_blank', 'noopener');
      dialog.close();
    });

    dialog.showModal();
    title.focus();
  }

  window.RebelIssues = {
    pluginForPage: pluginForPage,
    buildIssueUrl: buildIssueUrl,
    cleanError: cleanError,
    recordError: recordError,
    errors: errors,
  };

  if (window.addEventListener) {
    window.addEventListener('error', function (event) {
      var where = event.filename ? ' (' + event.filename + ':' + event.lineno + ':' + event.colno + ')' : '';
      recordError(event.message + where, new Date().toISOString());
    });
    window.addEventListener('unhandledrejection', function (event) {
      var reason = event.reason;
      recordError('Unhandled rejection: ' + (reason && reason.message ? reason.message : reason), new Date().toISOString());
    });
  }

  if (window.jQuery) {
    window.jQuery(updateButtons);
    window.addEventListener('hashchange', updateButtons);
    window.jQuery(document).on('click', '.rebelIssuesButton', function (event) {
      event.preventDefault();
      var plugin = currentPlugin(this);
      if (plugin) {
        openDialog(this, plugin);
      }
    });
  }
})(window);
