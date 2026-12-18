(function() {
  // this script should only run once
  if (window.__CF_GISCUS) {
    return
  }

  window.__CF_GISCUS = true

  var installScheduled = false

  /**
   * Return the active Mintlify theme.
   *
   * Mintlify allows the user to easily toggle the color scheme, so it's not always going to be
   * the case that Giscus's built-in theme detection logic is going to work properly. So manually
   * tie the theme to the current scheme instead of relying on `preferred_color_scheme`.
   *
   * @returns {string}
   */
  function getActiveTheme() {
    return document.documentElement.classList.contains('dark') ? 'dark' : 'light'
  }

  /**
   * True when this pagination node already has our Giscus widget immediately before it.
   * Insert order is: .giscus div, then giscus script, then #pagination.
   *
   * @param {Element} paginationElem
   * @returns {boolean}
   */
  function hasGiscusForPagination(paginationElem) {
    var el = paginationElem.previousElementSibling
    while (el) {
      if (el.classList && el.classList.contains('giscus')) {
        return true
      }
      if (
        el.tagName === 'SCRIPT' &&
        typeof el.src === 'string' &&
        el.src.indexOf('giscus.app/client.js') !== -1
      ) {
        el = el.previousElementSibling
        continue
      }
      break
    }
    return false
  }

  /**
   * Install the Giscus elements on the page. This needs to be rerun on every navigation because
   * Mintlify uses client-side re-rendering to improve page load performance, and that blows out
   * the script tag that loads Giscus.
   *
   * Idempotent: skips when the current #pagination already has a sibling widget.
   */
  function installGiscus() {
    var paginationElem = document.getElementById('pagination')
    if (!paginationElem) {
      return
    }
    if (hasGiscusForPagination(paginationElem)) {
      return
    }

    var giscusElem = document.createElement('div')
    giscusElem.className = 'giscus pb-16'

    var giscusScriptElem = document.createElement('script')
    giscusScriptElem.src = 'https://giscus.app/client.js'
    giscusScriptElem.setAttribute('data-repo', 'canton-network/cf-docs')
    giscusScriptElem.setAttribute('data-repo-id', 'R_kgDOQqfG8w')
    giscusScriptElem.setAttribute('data-category', 'Giscus Comments')
    giscusScriptElem.setAttribute('data-category-id', 'DIC_kwDOQqfG884C_M8u')
    giscusScriptElem.setAttribute('data-mapping', 'pathname')
    giscusScriptElem.setAttribute('data-strict', '1')
    giscusScriptElem.setAttribute('data-reactions-enabled', '0')
    giscusScriptElem.setAttribute('data-emit-metadata', '0')
    giscusScriptElem.setAttribute('data-input-position', 'bottom')
    giscusScriptElem.setAttribute('data-lang', 'en')
    giscusScriptElem.setAttribute('data-theme', getActiveTheme())
    giscusScriptElem.crossOrigin = 'anonymous'
    giscusScriptElem.async = true

    paginationElem.before(giscusElem)
    paginationElem.before(giscusScriptElem)
  }

  /**
   * Coalesce install attempts. Mintlify may replace #pagination after the Navigation API
   * "navigate" event (often ~100–500ms later), so a single setTimeout(0) is not enough.
   * A MutationObserver re-schedules when the widget is wiped; this debounce avoids storms.
   */
  function scheduleInstall() {
    if (installScheduled) {
      return
    }
    installScheduled = true
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        installScheduled = false
        installGiscus()
      })
    })
  }

  if (typeof navigation !== 'undefined') {
    navigation.addEventListener('navigate', scheduleInstall)
  }

  // Reinstall whenever Mintlify's client render removes our widget or recreates #pagination.
  var domObserver = new MutationObserver(function () {
    var paginationElem = document.getElementById('pagination')
    if (paginationElem && !hasGiscusForPagination(paginationElem)) {
      scheduleInstall()
    }
  })
  if (document.body) {
    domObserver.observe(document.body, { childList: true, subtree: true })
  } else {
    document.addEventListener('DOMContentLoaded', function () {
      domObserver.observe(document.body, { childList: true, subtree: true })
      scheduleInstall()
    })
  }

  var themeObserver = new MutationObserver(function () {
    var iframe = document.querySelector('iframe.giscus-frame')
    if (iframe && iframe.contentWindow) {
      iframe.contentWindow.postMessage(
        { giscus: { setConfig: { theme: getActiveTheme() } } },
        'https://giscus.app'
      )
    }
  })
  themeObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['class'],
  })

  installGiscus()
})()
