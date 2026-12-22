(function ($) {
    'use strict';
    if (!$ || window.jambAjaxWidgets) return;
    window.jambAjaxWidgets = true;
    var settings = Object.create(null), replaced = Object.create(null), requestWidgets = [];
    var names = ['select2', 'datepicker', 'datetimepicker'];
    function remember(element, name, options) {
        if (!element.id) return;
        var key = element.id + ':' + name;
        if (options === undefined && settings[key]) return;
        // Keep callbacks, templates and raw date formats; never save selected values.
        settings[key] = { id: element.id, name: name, options: $.extend({}, options || {}) };
    }
    function wrapPlugins() {
        names.forEach(function (name) {
            var original = $.fn[name];
            if (!original || original.jambOptionsTracked) return;
            function tracked(options) {
                if (options === undefined || options && typeof options === 'object') {
                    this.each(function () { remember(this, name, options); });
                }
                return original.apply(this, arguments);
            }
            Object.keys(original).forEach(function (key) { tracked[key] = original[key]; });
            tracked.jambOptionsTracked = true;
            $.fn[name] = tracked;
        });
    }
    function inPanels(element, panels) {
        return panels.some(function (panel) { return panel === element || panel.contains(element); });
    }
    function datetimeOptions(instance) {
        var options = {};
        ['language', 'formatType', 'formatViewType', 'minuteStep', 'pickerPosition', 'showMeridian', 'autoclose', 'todayBtn', 'todayHighlight', 'minView', 'maxView', 'startDate', 'endDate', 'daysOfWeekDisabled', 'forceParse', 'keyboardNavigation', 'linkField', 'viewSelect', 'weekStart', 'wheelViewModeNavigation', 'wheelViewModeNavigationDelay', 'wheelViewModeNavigationInverseDirection'].forEach(function (key) {
            if (instance[key] !== undefined) options[key] = instance[key];
        });
        if (instance.startViewMode !== undefined) options.startView = instance.startViewMode;
        ['format', 'linkFormat'].forEach(function (key) {
            var format = instance[key];
            if (!format || !format.parts || !format.separators) return;
            options[key] = format.separators[0] || '';
            format.parts.forEach(function (part, index) { options[key] += part + (format.separators[index + 1] || ''); });
        });
        return options;
    }
    function beforeUpdate(sender, args) {
        var panels = Array.prototype.slice.call(args.get_panelsUpdating()).concat(Array.prototype.slice.call(args.get_panelsDeleting()));
        Object.keys(settings).forEach(function (key) {
            var config = settings[key], element = document.getElementById(config.id);
            if (!element || !inPanels(element, panels)) return;
            var instance = $(element).data(config.name);
            if (instance && config.name === 'datepicker' && instance._o) {
                config.options = $.extend({}, config.options, instance._o);
            }
            replaced[key] = config;
            if (!instance) return;
            try {
                // These controls are about to be replaced. Dispose only their own
                // popups and document handlers, leaving unrelated panels intact.
                $(element)[config.name](config.name === 'select2' ? 'destroy' : 'remove');
            } catch (error) {
                if (window.console) console.warn('Could not dispose ' + config.name + ' before partial rendering.', error);
            }
        });
        $('.modal.in').each(function () {
            if (!inPanels(this, panels)) return;
            var modal = $(this), instance = modal.data('bs.modal');
            if (!instance || !$.fn.modal) return;
            // Finish cleanup synchronously before the old modal node disappears.
            modal.removeClass('fade');
            if (instance.$backdrop) instance.$backdrop.removeClass('fade');
            modal.modal('hide');
        });
    }
    function recover() {
        wrapPlugins();
        Object.keys(replaced).forEach(function (key) {
            var config = replaced[key], element = document.getElementById(config.id);
            if (!element || !$.fn[config.name]) { delete replaced[key]; return; }
            // Page-specific initializers run first and keep ownership of their options.
            if (!$(element).data(config.name)) {
                try { $(element)[config.name]($.extend({}, config.options)); }
                catch (error) { if (window.console) console.warn('Could not restore ' + config.name + ' after partial rendering.', error); }
            }
            delete replaced[key];
        });
        // Adopt widgets initialized before this shared script was loaded.
        $('select[id],input[id],.date-picker[id],.form_datetime[id]').each(function () {
            var element = this;
            names.forEach(function (name) {
                var instance = $(element).data(name), key = element.id + ':' + name;
                if (!instance || settings[key]) return;
                var options = name === 'datepicker' ? instance._o : name === 'select2' ? instance.opts : datetimeOptions(instance);
                if (!options) return;
                options = $.extend({}, options);
                delete options.element;
                remember(element, name, options);
            });
        });
        if ($.fn.select2) $('select.select2').each(function () {
            if (!$(this).data('select2')) $(this).select2({ width: '100%' });
        });
    }
    wrapPlugins();
    if (window.Sys && Sys.WebForms) {
        var manager = Sys.WebForms.PageRequestManager.getInstance();
        manager.add_initializeRequest(function () {
            requestWidgets = [];
            Object.keys(settings).forEach(function (key) {
                var config = settings[key], element = document.getElementById(config.id);
                if (element && $(element).data(config.name)) requestWidgets.push({ key: key, element: element, config: config });
            });
        });
        manager.add_pageLoading(beforeUpdate);
        manager.add_endRequest(function () {
            // Some page-specific beginRequest handlers dispose a calendar early.
            // Restore it after errors too, when no panel replacement took place.
            requestWidgets.forEach(function (entry) {
                if (document.getElementById(entry.config.id) === entry.element && !$(entry.element).data(entry.config.name)) replaced[entry.key] = entry.config;
            });
            requestWidgets = [];
            recover();
        });
        Sys.Application.add_load(recover);
    }
    $(document).on('click.jambCalendar', '.date-picker button,.form_datetime button,.revenue-calendar-button', function () {
        if ($(this).is('.date-reset,.date-remove,.date-clear')) return;
        var group = $(this).closest('.date-picker,.form_datetime,.revenue-date-control,.input-group');
        var candidates = group.find('input').add(group);
        candidates.each(function () {
            var element = $(this), name = element.data('datetimepicker') ? 'datetimepicker' : element.data('datepicker') ? 'datepicker' : null;
            if (!name) return;
            var instance = element.data(name);
            if (!instance.picker || !instance.picker.is(':visible')) element[name]('show');
            return false;
        });
    });
    $(recover);
})(window.jQuery);
