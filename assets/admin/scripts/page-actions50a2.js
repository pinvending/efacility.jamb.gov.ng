(function () {
    'use strict';
    if (window.jambPageActions) return;
    window.jambPageActions = true;
    if (document.head && !document.getElementById('jamb-action-state-style')) {
        var stateStyle = document.createElement('style');
        stateStyle.id = 'jamb-action-state-style';
        stateStyle.textContent = '[data-action-locked]{opacity:.65;cursor:wait!important}a[data-action-locked]{pointer-events:none}';
        document.head.appendChild(stateStyle);
    }
    var pending = null, clicked = null, timer = null, positions = [], locks = [];
    function lock(control) {
        if (!control || locks.some(function (entry) { return entry.control === control; })) return;
        locks.push({ control: control, disabled: !!control.disabled, tab: control.getAttribute('tabindex') });
        control.setAttribute('data-action-locked', 'true');
        control.setAttribute('aria-disabled', 'true');
        if (control.tagName === 'A') control.setAttribute('tabindex', '-1');
        else control.disabled = true;
    }
    function unlock() {
        locks.forEach(function (entry) {
            var control = entry.control;
            control.removeAttribute('data-action-locked');
            control.removeAttribute('aria-disabled');
            if (control.tagName === 'A') {
                if (entry.tab === null) control.removeAttribute('tabindex');
                else control.setAttribute('tabindex', entry.tab);
            } else control.disabled = entry.disabled;
        });
        locks = [];
    }
    function action(element) {
        if (!element || !element.closest) return null;
        var control = element.closest('button,input[type="submit"],input[type="button"],a');
        if (!control || !control.id || !control.form && !control.closest('form')) return null;
        if (control.getAttribute('data-processing') === 'off') return null;
        if (control.tagName === 'A' && !/(__doPostBack|WebForm_DoPostBackWithOptions)/.test((control.getAttribute('href') || '') + (control.getAttribute('onclick') || ''))) return null;
        if (control.tagName === 'BUTTON' && control.type === 'button' && !/(__doPostBack|WebForm_DoPostBackWithOptions)/.test(control.getAttribute('onclick') || '')) return null;
        if (/(close|cancel|modalpopup|selectall|deselectall)/i.test(control.id)) return null;
        return control;
    }
    function restore() {
        if (timer) { clearInterval(timer); timer = null; }
        unlock();
        if (!pending) return;
        [pending.element, document.getElementById(pending.id)].forEach(function (control) {
            if (!control) return;
            // A replaced UpdatePanel may return a new server-selected label
            // (for example, Show Details becomes Update). Keep that new label.
            if (control === pending.element) {
                if (control.tagName === 'INPUT') control.value = pending.text;
                else control.innerHTML = pending.html;
                control.style.minWidth = pending.width;
            }
            control.removeAttribute('aria-busy');
            control.removeAttribute('aria-disabled');
        });
        pending = null;
    }
    function begin(control, async) {
        if (!control) return;
        lock(control);
        if (pending) return;
        // Page-specific progress handlers retain ownership of their controls.
        if (control.hasAttribute('aria-busy')) return;
        var text = control.value || control.textContent || '';
        var label = control.getAttribute('data-processing-text') ||
            (/print|slip|download|excel|export/i.test(text) ? 'Preparing document...' :
                /search|find|fetch|check|view|extract/i.test(text) ? 'Extracting data...' : 'Processing...');
        pending = { element: control, id: control.id, html: control.innerHTML, text: control.value, width: control.style.minWidth };
        control.style.minWidth = control.offsetWidth + 'px';
        control.setAttribute('aria-busy', 'true');
        control.setAttribute('aria-disabled', 'true');
        // The original request is serialized before changing visible input text.
        if (control.tagName === 'INPUT') {
            control.value = label;
        } else control.textContent = label;
    }
    function prepareFullPostback(form) {
        if (pending || !clicked) return;
        var control = clicked;
        var field = form.querySelector('input[name="jambActionToken"]');
        if (!field) { field = document.createElement('input'); field.type = 'hidden'; field.name = 'jambActionToken'; form.appendChild(field); }
        var token = Date.now().toString(36) + Math.random().toString(36).slice(2);
        field.value = token;
        // The form data must retain the original submit value and content.
        window.setTimeout(function () {
            begin(control, false);
            if (!pending && !locks.length) return;
            var cookie = 'jambAction_' + token;
            timer = window.setInterval(function () {
                if (document.cookie.split(';').some(function (value) { return value.trim().indexOf(cookie + '=') === 0; })) {
                    document.cookie = cookie + '=; max-age=0; path=/';
                    restore();
                }
            }, 400);
        }, 0);
    }
    document.addEventListener('click', function (event) {
        var control = action(event.target);
        if (!control) { clicked = null; return; }
        if (control.hasAttribute('data-action-locked') || pending && pending.id === control.id) { event.preventDefault(); event.stopImmediatePropagation(); return; }
        clicked = control;
    }, true);
    function install() {
        document.querySelectorAll('form').forEach(function (form) {
            if (form.getAttribute('data-action-feedback')) return;
            form.setAttribute('data-action-feedback', 'true');
            var submit = form.submit;
            form.submit = function () { prepareFullPostback(form); return submit.apply(form, arguments); };
            form.addEventListener('submit', function (event) {
                if (!event.defaultPrevented) { clicked = action(event.submitter) || clicked; prepareFullPostback(form); }
            });
        });
    }
    if (window.Sys && Sys.WebForms) {
        var manager = Sys.WebForms.PageRequestManager.getInstance();
        manager.add_initializeRequest(function (sender, args) {
            var control = args.get_postBackElement();
            if (control && (control.hasAttribute('data-action-locked') || pending && pending.id === control.id)) args.set_cancel(true);
        });
        manager.add_beginRequest(function (sender, args) {
            positions = Array.prototype.map.call(document.querySelectorAll('[data-async-scroll],.report-scroll,.user-table,.revenue-scroll,.outlets-scroll'), function (element) {
                return { id: element.id, element: element, top: element.scrollTop, left: element.scrollLeft };
            });
            begin(action(args.get_postBackElement()), true);
            clicked = null;
        });
        manager.add_endRequest(function () {
            restore();
            positions.forEach(function (position) {
                var element = position.id ? document.getElementById(position.id) : position.element;
                if (element && element.isConnected) { element.scrollTop = position.top; element.scrollLeft = position.left; }
            });
            positions = [];
        });
        Sys.Application.add_load(install);
    }
    install();
    window.addEventListener('pageshow', restore);
})();
